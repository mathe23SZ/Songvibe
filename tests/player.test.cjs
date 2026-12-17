const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const source = fs.readFileSync(path.join(root, "script.js"), "utf8");

// Simula apenas a API do DOM e do áudio utilizada pelo player.
class Element {
  constructor() {
    this.children = [];
    this.events = {};
    this.hidden = false;
    this.paused = true;
    this.duration = NaN;
    this.classList = { toggle() {}, add() {}, remove() {} };
  }
  querySelector() { return this; }
  setAttribute(name, value) { this[name] = value; }
  removeAttribute(name) { delete this[name]; }
  addEventListener(name, listener) { this.events[name] = listener; }
  append(...items) { this.children.push(...items); }
  appendChild(item) { this.children.push(item); }
  replaceChildren() { this.children = []; }
  load() { this.error = null; }
  play() {
    this.paused = false;
    this.events.play();
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
    this.events.pause();
  }
}

function createPlayer(code = source) {
  const elements = {};
  const layout = new Element();
  const document = {
    getElementById(id) { return elements[id] ??= new Element(); },
    querySelector() { return layout; },
    createElement() { return new Element(); },
  };
  const context = vm.createContext({ document, console });
  vm.runInContext(code, context);
  return { elements, run: (expression) => vm.runInContext(expression, context) };
}

function withPlaylist(entries) {
  return source.replace(/const playlist = \[[^\n]*\];/, `const playlist = [${entries}];`);
}

test("arquivos de áudio e capas correspondem à playlist", () => {
  const { run } = createPlayer();
  const tracks = JSON.parse(run("JSON.stringify(playlist)"));
  assert.ok(tracks.length > 0);
  for (const track of tracks) {
    for (const [folder, extension] of [["songs", "mp3"], ["images", "jpeg"]]) {
      assert.ok(fs.statSync(path.join(root, folder, `${track.File}.${extension}`)).size > 0);
    }
  }
});

test("avanço, retorno, seleção e término sincronizam a fila", () => {
  const { elements, run } = createPlayer();
  const count = run("playlist.length");
  assert.ok(count > 1);
  assert.equal(elements["queue-list"].children.length, count - 1);
  run("nextSong()");
  assert.equal(run("index"), 1);
  run("backSong()");
  assert.equal(run("index"), 0);
  elements["queue-list"].children[0].children[0].events.click();
  assert.equal(run("index"), 1);
  elements.audio.events.ended();
  assert.equal(run("index"), 2);
  assert.equal(elements["queue-current"].textContent, run("playlist[index].songName"));
});

test("repetição e shuffle respeitam a ordem exibida", () => {
  const { elements, run } = createPlayer();
  run("selectSong(playlist.length - 1)");
  elements.audio.events.ended();
  assert.equal(run("isPlaying"), false);
  run("cycleRepeat()");
  elements.audio.events.ended();
  assert.equal(run("index"), 0);
  run("cycleRepeat()");
  elements.audio.currentTime = 20;
  elements.audio.events.ended();
  assert.equal(elements.audio.currentTime, 0);
  run("cycleRepeat(); toggleShuffle()");
  const order = Array.from(run("playbackOrder"));
  assert.equal(new Set(order).size, run("playlist.length"));
  assert.equal(order[0], run("index"));
  for (const position of order.slice(1)) {
    run("nextSong()");
    assert.equal(run("index"), position);
  }
  run("toggleShuffle()");
  assert.equal(run("shuffleEnabled"), false);
});

test("fila vazia e faixa única são válidas", () => {
  const empty = createPlayer(withPlaylist(""));
  assert.equal(empty.elements.play.disabled, true);
  assert.equal(empty.elements["queue-empty"].textContent, "Nenhuma música disponível.");
  empty.run("nextSong(); backSong(); playSong()");
  const single = createPlayer(withPlaylist("theWayIAre"));
  assert.equal(single.elements["queue-list"].children.length, 0);
  single.run("cycleRepeat()");
  single.elements.audio.events.ended();
  assert.equal(single.run("index"), 0);
});

test("falhas de mídia e capa têm alternativas visíveis", () => {
  const { elements } = createPlayer();
  elements.cover.events.error();
  assert.equal(elements["cover-placeholder"].hidden, false);
  elements.cover.events.load();
  assert.equal(elements["cover-placeholder"].hidden, true);
  elements.audio.error = { code: 4 };
  elements.audio.events.error();
  assert.match(elements["player-message"].textContent, /carregar/);
});

test("painel e duração permanecem sincronizados", () => {
  const { elements, run } = createPlayer();
  elements["queue-toggle"].events.click();
  assert.equal(elements["playback-queue"].hidden, true);
  assert.equal(elements["queue-toggle"]["aria-expanded"], "false");
  elements["queue-toggle"].events.click();
  assert.equal(elements["playback-queue"].hidden, false);
  elements.audio.duration = 203;
  elements.audio.events.loadedmetadata();
  assert.equal(elements["queue-current-duration"].textContent, "3:23");
  run("nextSong(); backSong()");
  assert.equal(elements["queue-current-duration"].textContent, "3:23");
});
