// ===== Sinergia Countdown – lógica JS =====
let totalSeconds = 5 * 60; // por defecto 5 minutos
let remaining = totalSeconds;
let intervalId = null;
let characterIntervalId = null;

const timerDisplay = document.getElementById("timerDisplay");
const startBtn = document.getElementById("startBtn");
const screenWrapper = document.querySelector(".screen-wrapper");
const timerContainer = document.getElementById("timerContainer");
const endScreen = document.getElementById("endScreen");
const characterSlot = document.getElementById("characterSlot");
const characterImg = document.getElementById("characterImg");
const settingsBtn = document.getElementById("settingsBtn");
const logoWrapper = document.getElementById("logoWrapper");

const characterUrls = [
  "https://i.imgur.com/M5eQjN3.png",
  "https://i.imgur.com/4eKfIWA.png",
  "https://i.imgur.com/fO2KegW.png",
  "https://i.imgur.com/fVrqFVX.png",
  "https://i.imgur.com/lCJ9xBU.png",
  "https://i.imgur.com/vRq1ROx.png"
];

let characterQueue = [];
let showOnLeft = true; // alternar lados

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const mm = String(m);
  const ss = String(s).padStart(2, "0");
  return mm + ":" + ss;
}

function updateDisplay() {
  timerDisplay.textContent = formatTime(remaining);
}

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function refillQueue() {
  characterQueue = shuffleArray(characterUrls);
}

function updateSlotSide() {
  if (showOnLeft) {
    characterSlot.classList.add("left");
    characterSlot.classList.remove("right");
  } else {
    characterSlot.classList.add("right");
    characterSlot.classList.remove("left");
  }
  showOnLeft = !showOnLeft;
}

function showNextCharacter() {
  if (characterQueue.length === 0) {
    refillQueue();
  }

  const next = characterQueue.shift();
  characterImg.src = next;

  updateSlotSide();

  characterImg.classList.remove("peek-anim");
  void characterImg.offsetWidth; // reflow
  characterImg.classList.add("peek-anim");
}

function stopCharacters() {
  if (characterIntervalId !== null) {
    clearInterval(characterIntervalId);
    characterIntervalId = null;
  }
}

function startCharactersLoop() {
  stopCharacters();
  refillQueue();
  setTimeout(showNextCharacter, 1000);
  characterIntervalId = setInterval(showNextCharacter, 15000);
}

function showEndScreen() {
  timerContainer.classList.add("fade-out");
  startBtn.classList.add("fade-out");
  characterSlot.classList.add("fade-out");
  settingsBtn.classList.add("fade-out");
  logoWrapper.classList.add("fade-out");

  setTimeout(() => {
    timerContainer.style.display = "none";
    startBtn.style.display = "none";
    characterSlot.style.display = "none";
    settingsBtn.style.display = "none";
    logoWrapper.style.display = "none";

    endScreen.classList.add("show");
  }, 900);
}

function startCountdown() {
  if (intervalId !== null) return;

  startBtn.style.display = "none";

  const startTime = Date.now();
  const endTime = startTime + remaining * 1000;

  intervalId = setInterval(() => {
    const now = Date.now();
    const diff = Math.max(0, Math.round((endTime - now) / 1000));
    remaining = diff;
    updateDisplay();

    if (remaining <= 0) {
      clearInterval(intervalId);
      intervalId = null;
      screenWrapper.classList.add("finished");
      stopCharacters();
      showEndScreen();
    }
  }, 250);
}

function resetTimer(newMinutes) {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
  stopCharacters();
  screenWrapper.classList.remove("finished");

  timerContainer.style.display = "flex";
  startBtn.style.display = "block";
  characterSlot.style.display = "flex";
  settingsBtn.style.display = "flex";
  logoWrapper.style.display = "inline-flex";

  timerContainer.classList.remove("fade-out");
  startBtn.classList.remove("fade-out");
  characterSlot.classList.remove("fade-out");
  settingsBtn.classList.remove("fade-out");
  logoWrapper.classList.remove("fade-out");

  endScreen.classList.remove("show");

  totalSeconds = Math.max(1, Math.round(newMinutes * 60));
  remaining = totalSeconds;
  updateDisplay();

  startCharactersLoop();
}

startBtn.addEventListener("click", startCountdown);

settingsBtn.addEventListener("click", () => {
  const currentMinutes = Math.round(totalSeconds / 60);
  const input = prompt("Ingresa los minutos para el conteo regresivo:", String(currentMinutes));
  if (input === null) return;
  const minutes = Number(input.replace(",", "."));
  if (!isFinite(minutes) || minutes <= 0) {
    alert("Por favor ingresa un número de minutos válido.");
    return;
  }
  resetTimer(minutes);
});

// Inicialización
updateDisplay();
startCharactersLoop();

// Registro del service worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .catch((err) => {
        console.error("SW registration failed:", err);
      });
  });
}
