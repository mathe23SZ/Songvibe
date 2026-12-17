const songName = document.getElementById("song-name");
const bandName = document.getElementById("band-name");
const song = document.getElementById("audio");
const cover = document.getElementById("cover");
const coverPlaceholder = document.getElementById("cover-placeholder");
const playerMessage = document.getElementById("player-message");
const play = document.getElementById("play");
const next = document.getElementById("next");
const back = document.getElementById("back");
const shuffleButton = document.getElementById("shuffle");
const repeatButton = document.getElementById("repeat");
const progressBar = document.getElementById("progress-bar");
const currentTimeDisplay = document.getElementById("current-time");
const totalTimeDisplay = document.getElementById("total-time");
const volumeIcon = document.getElementById("volume-icon");
const volumeBar = document.getElementById("volume-bar");
const queueCurrent = document.getElementById("queue-current");
const queueCurrentArtist = document.getElementById("queue-current-artist");
const queueCurrentCover = document.getElementById("queue-current-cover");
const queueCurrentPlaceholder = document.getElementById("queue-current-placeholder");
const queueCurrentDuration = document.getElementById("queue-current-duration");
const queueList = document.getElementById("queue-list");
const queueEmpty = document.getElementById("queue-empty");
const queueToggle = document.getElementById("queue-toggle");
const queuePanel = document.getElementById("playback-queue");
const playerLayout = document.querySelector(".player-layout");
const trackDurations = new Map();
const queueDurationElements = [];
let currentVolume = 1; // Memória para restaurar o volume ao desmutar

const theWayIAre = {
  songName: "The Way I Are",
  bandName: "Timbaland",
  File: "The Way I Are",
};

const becauseOfYou = {
  songName: "Because Of You",
  bandName: "Ne-Yo",
  File: "Because Of You",
};

const tokyoRevengers = {
  songName: "Tokyo Revengers",
  bandName: "MUPP",
  File: "Tokyo Revengers",
};

const scarTissue = {
  songName: "Scar Tissue",
  bandName: "Red Hot Chili Peppers",
  File: "Scar Tissue",
};

const backTogether = {
  songName: "Back Together",
  bandName: "Massane",
  File: "Back Together",
};

let isPlaying = false;
const playlist = [theWayIAre, becauseOfYou, tokyoRevengers, scarTissue, backTogether];
let index = 0;
let shuffleEnabled = false;
let repeatMode = "off"; // off, all ou one
let playbackOrder = playlist.map((_, position) => position);
let playRequest = 0;

function showPlayerMessage(message) {
  playerMessage.textContent = message;
}

function updateAvailability() {
  const unavailable = !playlist[index];
  [play, back, next, progressBar, shuffleButton, repeatButton].forEach((control) => {
    control.disabled = unavailable;
  });
}

function updatePlaybackModeButtons() {
  shuffleButton.setAttribute("aria-pressed", String(shuffleEnabled));
  shuffleButton.title = shuffleEnabled ? "Desativar ordem aleatória" : "Ativar ordem aleatória";

  const repeatIcon = repeatButton.querySelector("i");
  repeatIcon.classList.toggle("bi-repeat", repeatMode !== "one");
  repeatIcon.classList.toggle("bi-repeat-1", repeatMode === "one");
  repeatButton.setAttribute("aria-pressed", String(repeatMode !== "off"));
  repeatButton.setAttribute("aria-label", `Repetição: ${{
    off: "desativada",
    all: "playlist",
    one: "música atual",
  }[repeatMode]}`);
  repeatButton.title = {
    off: "Ativar repetição da playlist",
    all: "Repetir música atual",
    one: "Desativar repetição",
  }[repeatMode];
}

function toggleShuffle() {
  shuffleEnabled = !shuffleEnabled;
  playbackOrder = playlist.map((_, position) => position);
  if (shuffleEnabled && playlist[index]) {
    const remaining = playbackOrder.filter((position) => position !== index);
    for (let i = remaining.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
    }
    playbackOrder = [index, ...remaining];
  }
  updatePlaybackModeButtons();
  renderQueue();
}

function cycleRepeat() {
  repeatMode = { off: "all", all: "one", one: "off" }[repeatMode];
  updatePlaybackModeButtons();
  renderQueue();
}

function toggleQueue() {
  const willOpen = queuePanel.hidden;
  queuePanel.hidden = !willOpen;
  queueToggle.setAttribute("aria-expanded", String(willOpen));
  queueToggle.textContent = willOpen ? "Ocultar fila" : "Mostrar fila";
  playerLayout.classList.toggle("queue-closed", !willOpen);
}

function updatePlayButton() {
  const icon = play.querySelector(".bi");
  icon.classList.toggle("bi-play-circle-fill", !isPlaying);
  icon.classList.toggle("bi-pause-circle-fill", isPlaying);
  play.setAttribute("aria-label", isPlaying ? "Pausar" : "Reproduzir");
}

function playSong() {
  if (!playlist[index]) return;
  const request = ++playRequest;
  if (song.error) song.load();
  song.play().catch((error) => {
    if (request !== playRequest || error.name === "AbortError") return;
    isPlaying = false;
    updatePlayButton();
    showPlayerMessage(error.name === "NotAllowedError"
      ? "O navegador bloqueou a reprodução. Pressione Reproduzir para tentar novamente."
      : "Não foi possível reproduzir esta música. Tente novamente ou avance para outra.");
  });
}

function pauseSong() {
  playRequest++;
  song.pause();
}

function playPauseDecider() {
  if (isPlaying === true) {
    pauseSong();
  } else {
    playSong();
  }
}

function initializeSong() {
  playRequest++;
  updateAvailability();
  showPlayerMessage("");
  if (!playlist[index]) {
    cover.hidden = true;
    coverPlaceholder.hidden = true;
    cover.removeAttribute("src");
    song.removeAttribute("src");
    song.load();
    songName.textContent = "Nenhuma música disponível";
    bandName.textContent = "";
    progressBar.value = 0;
    currentTimeDisplay.textContent = "0:00";
    totalTimeDisplay.textContent = "0:00";
    renderQueue();
    return;
  }
  cover.hidden = false;
  coverPlaceholder.hidden = true;
  cover.src = `images/${playlist[index].File}.jpeg`;
  song.src = `songs/${playlist[index].File}.mp3`;
  songName.innerText = playlist[index].songName;
  bandName.innerText = playlist[index].bandName;
  progressBar.value = 0;
  currentTimeDisplay.innerText = "0:00";
  totalTimeDisplay.innerText = "0:00";
  renderQueue();
}

function selectSong(destination) {
  if (!Number.isInteger(destination) || !playlist[destination]) return;
  index = destination;
  initializeSong();
  playSong();
}

function backSong() {
  const position = playbackOrder.indexOf(index);
  if (position < 0) return;
  selectSong(playbackOrder[(position - 1 + playbackOrder.length) % playbackOrder.length]);
}

function nextSong() {
  const position = playbackOrder.indexOf(index);
  if (position < 0) return;
  selectSong(playbackOrder[(position + 1) % playbackOrder.length]);
}

function handleSongEnded() {
  if (repeatMode === "one") {
    song.currentTime = 0;
    playSong();
    return;
  }
  if (repeatMode === "off" && playbackOrder.indexOf(index) === playbackOrder.length - 1) {
    isPlaying = false;
    updatePlayButton();
    return;
  }
  nextSong();
}

function getUpcomingPositions() {
  const position = playbackOrder.indexOf(index);
  if (position < 0 || repeatMode === "one") return [];
  const upcoming = playbackOrder.slice(position + 1);
  if (repeatMode === "all") upcoming.push(...playbackOrder.slice(0, position));
  return upcoming;
}

function renderQueue() {
  const current = playlist[index];
  queueCurrentCover.hidden = !current;
  queueCurrentPlaceholder.hidden = true;
  if (current) {
    queueCurrentCover.src = `images/${current.File}.jpeg`;
  } else {
    queueCurrentCover.removeAttribute("src");
  }
  queueCurrent.textContent = current ? current.songName : "Nenhuma música selecionada.";
  queueCurrentArtist.textContent = current ? current.bandName : "";
  queueList.replaceChildren();
  queueDurationElements.length = 0;
  getUpcomingPositions().forEach((position) => {
    const track = playlist[position];
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    const image = document.createElement("img");
    image.alt = "";
    const placeholder = document.createElement("span");
    placeholder.className = "queue-cover-placeholder";
    placeholder.textContent = "♪";
    placeholder.setAttribute("aria-hidden", "true");
    placeholder.hidden = true;
    image.addEventListener("error", () => {
      image.hidden = true;
      placeholder.hidden = false;
    });
    image.src = `images/${track.File}.jpeg`;
    const info = document.createElement("span");
    info.className = "queue-track-info";
    const title = document.createElement("span");
    title.className = "queue-track-title";
    title.textContent = track.songName;
    const artist = document.createElement("span");
    artist.className = "queue-track-artist";
    artist.textContent = track.bandName;
    info.append(title, artist);
    const duration = document.createElement("span");
    duration.className = "queue-duration";
    queueDurationElements.push({ track, element: duration });
    button.append(image, placeholder, info, duration);
    button.addEventListener("click", () => selectSong(position));
    item.appendChild(button);
    queueList.appendChild(item);
  });
  queueEmpty.hidden = queueList.children.length > 0;
  queueEmpty.textContent = !current
    ? "Nenhuma música disponível."
    : repeatMode === "one"
      ? "A música atual será repetida."
      : repeatMode === "all"
        ? "A música atual será repetida."
        : "Fim da sequência.";
  updateQueueDurations();
}

function updateQueueDurations() {
  function showDuration(element, track) {
    const duration = trackDurations.get(track);
    element.hidden = duration === undefined;
    element.textContent = duration === undefined ? "" : formatTime(duration);
    if (duration !== undefined) {
      element.setAttribute("aria-label", `Duração: ${formatTime(duration)}`);
    } else {
      element.removeAttribute("aria-label");
    }
  }

  showDuration(queueCurrentDuration, playlist[index]);
  queueDurationElements.forEach(({ track, element }) => showDuration(element, track));
}

function formatTime(timeInSeconds) {
  if (!Number.isFinite(timeInSeconds) || timeInSeconds < 0) return "0:00";
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = Math.floor(timeInSeconds % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function updateProgress() {
  currentTimeDisplay.innerText = formatTime(song.currentTime);
  if (Number.isFinite(song.duration) && song.duration > 0) {
    progressBar.value = (song.currentTime / song.duration) * 100;
  }
}

function jumpTo() {
  if (Number.isFinite(song.duration) && song.duration > 0) {
    const jumpTime = (progressBar.value / 100) * song.duration;
    song.currentTime = jumpTime;
  }
}

// Atualiza o volume ao arrastar a barra
function updateVolume() {
  song.volume = volumeBar.value;
  currentVolume = song.volume; // Salva o volume atual
  updateVolumeIcon();
}

// Muta ou desmuta ao clicar no ícone
function toggleMute() {
  if (song.volume > 0) {
    // Se tem som, muta
    song.volume = 0;
    volumeBar.value = 0;
  } else {
    // Se está mutado, volta pro volume salvo
    song.volume = currentVolume > 0 ? currentVolume : 1;
    volumeBar.value = song.volume;
  }
  updateVolumeIcon();
}

// Troca o ícone (Alto, Baixo, Mudo) dinamicamente
function updateVolumeIcon() {
  const icon = volumeIcon.querySelector("i");
  // Limpa todos os ícones possíveis primeiro
  icon.classList.remove("bi-volume-up-fill", "bi-volume-down-fill", "bi-volume-mute-fill");
  
  if (song.volume === 0) {
    icon.classList.add("bi-volume-mute-fill");
  } else if (song.volume < 0.5) {
    icon.classList.add("bi-volume-down-fill");
  } else {
    icon.classList.add("bi-volume-up-fill");
  }
}

function updateDuration() {
  totalTimeDisplay.innerText = formatTime(song.duration);
  if (playlist[index] && Number.isFinite(song.duration) && song.duration > 0) {
    trackDurations.set(playlist[index], song.duration);
    updateQueueDurations();
  }
}

song.addEventListener("loadedmetadata", updateDuration);
song.addEventListener("durationchange", updateDuration);

cover.addEventListener("error", () => {
  cover.hidden = true;
  coverPlaceholder.hidden = !playlist[index];
});
cover.addEventListener("load", () => {
  cover.hidden = !playlist[index];
  coverPlaceholder.hidden = true;
});
queueCurrentCover.addEventListener("error", () => {
  queueCurrentCover.hidden = true;
  queueCurrentPlaceholder.hidden = !playlist[index];
});
queueCurrentCover.addEventListener("load", () => {
  queueCurrentCover.hidden = !playlist[index];
  queueCurrentPlaceholder.hidden = true;
});

song.addEventListener("play", () => {
  isPlaying = !song.paused;
  updatePlayButton();
});
song.addEventListener("pause", () => {
  isPlaying = !song.paused;
  updatePlayButton();
});
song.addEventListener("playing", () => {
  isPlaying = !song.paused;
  updatePlayButton();
  showPlayerMessage("");
});
song.addEventListener("error", () => {
  if (!song.error || !playlist[index]) return;
  isPlaying = false;
  updatePlayButton();
  showPlayerMessage("Não foi possível carregar esta música. Tente novamente ou avance para outra.");
});
song.addEventListener("ended", handleSongEnded);

song.addEventListener("timeupdate", updateProgress);
progressBar.addEventListener("input", jumpTo);

initializeSong();
updatePlayButton();
updatePlaybackModeButtons();

play.addEventListener("click", playPauseDecider);
back.addEventListener("click", backSong);
next.addEventListener("click", nextSong);
volumeBar.addEventListener("input", updateVolume);
volumeIcon.addEventListener("click", toggleMute);
queueToggle.addEventListener("click", toggleQueue);
shuffleButton.addEventListener("click", toggleShuffle);
repeatButton.addEventListener("click", cycleRepeat);
