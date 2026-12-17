const audio = document.getElementById("audio");
const fileInput = document.getElementById("fileInput");
const playlistEl = document.getElementById("playlist");
const titleEl = document.getElementById("title");
const artistEl = document.getElementById("artist");
const coverEl = document.getElementById("cover");
const playBtn = document.getElementById("playBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const repeatBtn = document.getElementById("repeatBtn");
const seek = document.getElementById("seek");
const volume = document.getElementById("volume");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");
const trackCountEl = document.getElementById("trackCount");
const clearBtn = document.getElementById("clearBtn");
const dropZone = document.getElementById("dropZone");

const state = {
  tracks: [],
  index: -1,
  shuffle: false,
  repeat: false,
};

audio.volume = Number(volume.value);

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

function parseName(fileName) {
  const base = fileName.replace(/\.[^.]+$/, "");
  const parts = base.split(" - ");
  if (parts.length >= 2) {
    return { artist: parts[0].trim(), title: parts.slice(1).join(" - ").trim() };
  }
  return { artist: "Unknown artist", title: base };
}

function addFiles(fileList) {
  const files = [...fileList].filter((file) => file.type.startsWith("audio/"));
  files.forEach((file) => {
    state.tracks.push({
      id: crypto.randomUUID(),
      file,
      url: URL.createObjectURL(file),
      ...parseName(file.name),
    });
  });
  renderPlaylist();
  if (state.index === -1 && state.tracks.length) {
    playIndex(0);
  }
}

function renderPlaylist() {
  trackCountEl.textContent = `${state.tracks.length} track${state.tracks.length === 1 ? "" : "s"}`;
  playlistEl.innerHTML = "";
  state.tracks.forEach((track, i) => {
    const li = document.createElement("li");
    li.className = i === state.index ? "active" : "";
    li.innerHTML = `<span>${track.title}</span><small>${track.artist}</small>`;
    li.addEventListener("click", () => playIndex(i));
    playlistEl.appendChild(li);
  });
}

function playIndex(i) {
  if (!state.tracks[i]) return;
  state.index = i;
  const track = state.tracks[i];
  audio.src = track.url;
  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;
  coverEl.textContent = track.title.slice(0, 1).toUpperCase();
  audio.play();
  playBtn.textContent = "❚❚";
  renderPlaylist();
}

function togglePlay() {
  if (!state.tracks.length) {
    fileInput.click();
    return;
  }
  if (audio.paused) {
    audio.play();
    playBtn.textContent = "❚❚";
  } else {
    audio.pause();
    playBtn.textContent = "▶";
  }
}

function nextTrack() {
  if (!state.tracks.length) return;
  if (state.shuffle) {
    playIndex(Math.floor(Math.random() * state.tracks.length));
    return;
  }
  const next = (state.index + 1) % state.tracks.length;
  playIndex(next);
}

function prevTrack() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  const prev = (state.index - 1 + state.tracks.length) % state.tracks.length;
  playIndex(prev);
}

fileInput.addEventListener("change", (e) => addFiles(e.target.files));
playBtn.addEventListener("click", togglePlay);
nextBtn.addEventListener("click", nextTrack);
prevBtn.addEventListener("click", prevTrack);
shuffleBtn.addEventListener("click", () => {
  state.shuffle = !state.shuffle;
  shuffleBtn.classList.toggle("on", state.shuffle);
});
repeatBtn.addEventListener("click", () => {
  state.repeat = !state.repeat;
  repeatBtn.classList.toggle("on", state.repeat);
});
volume.addEventListener("input", () => {
  audio.volume = Number(volume.value);
});
seek.addEventListener("input", () => {
  if (!audio.duration) return;
  audio.currentTime = (Number(seek.value) / 1000) * audio.duration;
});
clearBtn.addEventListener("click", () => {
  state.tracks.forEach((t) => URL.revokeObjectURL(t.url));
  state.tracks = [];
  state.index = -1;
  audio.pause();
  audio.removeAttribute("src");
  playBtn.textContent = "▶";
  titleEl.textContent = "Drop audio files to start";
  artistEl.textContent = "MP3, WAV, OGG, M4A";
  coverEl.textContent = "♪";
  renderPlaylist();
});

audio.addEventListener("timeupdate", () => {
  currentTimeEl.textContent = formatTime(audio.currentTime);
  if (audio.duration) {
    seek.value = String((audio.currentTime / audio.duration) * 1000);
  }
});
audio.addEventListener("loadedmetadata", () => {
  durationEl.textContent = formatTime(audio.duration);
});
audio.addEventListener("ended", () => {
  if (state.repeat) {
    audio.currentTime = 0;
    audio.play();
    return;
  }
  nextTrack();
});
audio.addEventListener("play", () => {
  playBtn.textContent = "❚❚";
});
audio.addEventListener("pause", () => {
  playBtn.textContent = "▶";
});

["dragenter", "dragover"].forEach((evt) => {
  dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropZone.classList.add("dragover");
  });
});
["dragleave", "drop"].forEach((evt) => {
  dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
  });
});
dropZone.addEventListener("drop", (e) => {
  if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files);
});

document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && e.target === document.body) {
    e.preventDefault();
    togglePlay();
  }
  if (e.code === "ArrowRight") nextTrack();
  if (e.code === "ArrowLeft") previousTrack();
});
