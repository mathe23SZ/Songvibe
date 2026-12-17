const songName = document.getElementById("song-name");
const bandName = document.getElementById("band-name");
const song = document.getElementById("audio");
const cover = document.getElementById("cover");
const play = document.getElementById("play");
const next = document.getElementById("next");
const back = document.getElementById("back");
const progressBar = document.getElementById("progress-bar");
const currentTimeDisplay = document.getElementById("current-time");
const totalTimeDisplay = document.getElementById("total-time");
const volumeIcon = document.getElementById("volume-icon");
const volumeBar = document.getElementById("volume-bar");
const queueCurrent = document.getElementById("queue-current");
const queueCurrentCover = document.getElementById("queue-current-cover");
const queueList = document.getElementById("queue-list");
const queueEmpty = document.getElementById("queue-empty");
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

let isPlaying = false;
const playlist = [theWayIAre, becauseOfYou, tokyoRevengers];
let index = 0;

function updatePlayButton() {
  const icon = play.querySelector(".bi");
  icon.classList.toggle("bi-play-circle-fill", !isPlaying);
  icon.classList.toggle("bi-pause-circle-fill", isPlaying);
  play.setAttribute("aria-label", isPlaying ? "Pausar" : "Reproduzir");
}

function playSong() {
  if (!playlist[index]) return;
  song.play().catch((error) => {
    console.warn("Não foi possível reproduzir o áudio.", error);
  });
}

function pauseSong() {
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
  if (!playlist[index]) return;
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
  if (!playlist.length) return;
  selectSong((index - 1 + playlist.length) % playlist.length);
}

function nextSong() {
  if (!playlist.length) return;
  selectSong((index + 1) % playlist.length);
}

function renderQueue() {
  const current = playlist[index];
  queueCurrentCover.hidden = !current;
  if (current) {
    queueCurrentCover.src = `images/${current.File}.jpeg`;
  } else {
    queueCurrentCover.removeAttribute("src");
  }
  queueCurrent.textContent = current
    ? `Música atual: ${current.songName} — ${current.bandName}`
    : "Nenhuma música selecionada.";
  queueList.replaceChildren();
  playlist.forEach((track, position) => {
    if (position <= index) return;
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    const image = document.createElement("img");
    image.src = `images/${track.File}.jpeg`;
    image.alt = "";
    const label = document.createElement("span");
    label.textContent = `${track.songName} — ${track.bandName}`;
    button.append(image, label);
    button.addEventListener("click", () => selectSong(position));
    item.appendChild(button);
    queueList.appendChild(item);
  });
  queueEmpty.hidden = queueList.children.length > 0;
}

function formatTime(timeInSeconds) {
  if (isNaN(timeInSeconds)) return "0:00";
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = Math.floor(timeInSeconds % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function updateProgress() {
  currentTimeDisplay.innerText = formatTime(song.currentTime);
  if (song.duration) {
    progressBar.value = (song.currentTime / song.duration) * 100;
  }
}

function jumpTo() {
  if (song.duration) {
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

song.addEventListener("loadedmetadata", () => {
  totalTimeDisplay.innerText = formatTime(song.duration);
});

song.addEventListener("play", () => {
  isPlaying = true;
  updatePlayButton();
});
song.addEventListener("pause", () => {
  isPlaying = false;
  updatePlayButton();
});
// Passa para a próxima música automaticamente quando a atual acaba
song.addEventListener("ended", nextSong);

song.addEventListener("timeupdate", updateProgress);
progressBar.addEventListener("input", jumpTo);

initializeSong();

play.addEventListener("click", playPauseDecider);
back.addEventListener("click", backSong);
next.addEventListener("click", nextSong);
volumeBar.addEventListener("input", updateVolume);
volumeIcon.addEventListener("click", toggleMute);
