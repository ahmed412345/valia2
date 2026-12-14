const SECRET = "25/1/2005";

const $ = id => document.getElementById(id);

let audio;
let musicOn = false;
let musicTimer;
let noteIndex = 0;
let celebrationStarted = false;

const notes = [
  [523, .3], [523, .3], [587, .6],
  [523, .6], [698, .6], [659, .9],
  [523, .3], [523, .3], [587, .6],
  [523, .6], [784, .6], [698, .9],
  [523, .3], [523, .3], [1046, .6],
  [880, .6], [698, .6], [659, .6],
  [587, .9], [932, .3], [932, .3],
  [880, .6], [698, .6], [784, .6], [698, 1]
];

function startAudio() {
  if (!audio) {
    audio = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (audio.state === "suspended") {
    audio.resume();
  }
}

function tone(frequency, duration, volume = .1, type = "triangle") {
  if (!audio) return;

  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = type;
  oscillator.frequency.value = frequency;

  gain.gain.setValueAtTime(volume, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    .001,
    audio.currentTime + duration
  );

  oscillator.connect(gain);
  gain.connect(audio.destination);

  oscillator.start();
  oscillator.stop(audio.currentTime + duration);
}

// PASSWORD
function unlock() {
  const entered = $("password").value.trim().replace(/-/g, "/");

  if (entered !== SECRET) {
    $("error").textContent = "السر مش صحيح.. حاولي تاني 🤍";

    $("password").animate([
      {transform:"translateX(0)"},
      {transform:"translateX(-8px)"},
      {transform:"translateX(8px)"},
      {transform:"translateX(0)"}
    ], {duration:350});

    return;
  }

  startAudio();

  $("error").textContent = "";

  $("login").classList.remove("active");
  $("birthday").classList.add("active");

  window.scrollTo(0, 0);

  $("musicButton").style.display = "block";

  tone(660, .3, .1);
  setTimeout(() => tone(880, .5, .1), 200);

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

$("unlockBtn").addEventListener("click", unlock);

$("password").addEventListener("keydown", e => {
  if (e.key === "Enter") unlock();
});

// CAKE CLICK
$("cakeButton").addEventListener("click", () => {
  if (celebrationStarted) return;

  celebrationStarted = true;

  $("cakeHint").textContent = "LET THE CELEBRATION BEGIN! ✨";

  $("cakeButton").style.pointerEvents = "none";

  createExplosion();
  playExplosion();

  setTimeout(() => {
    $("surpriseMessage").classList.add("show");
    $("countdownSection").classList.add("show");

    $("surpriseMessage").scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }, 700);

  setTimeout(() => {
    startMusic();
  }, 1000);

  confetti();
});

// EXPLOSION SOUND
function playExplosion() {
  if (!audio) return;

  const length = audio.sampleRate * .9;
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) *
      Math.pow(1 - i / length, 2);
  }

  const source = audio.createBufferSource();
  const gain = audio.createGain();
  const filter = audio.createBiquadFilter();

  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.value = 1100;

  gain.gain.setValueAtTime(.5, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    .001, audio.currentTime + .9
  );

  source.connect(filter);
  filter.connect(gain);
  gain.connect(audio.destination);

  source.start();

  setTimeout(() => tone(880,.5,.12),150);
  setTimeout(() => tone(1174,.7,.1),300);
  setTimeout(() => tone(1568,.8,.08),450);
}

// VISUAL EXPLOSION
function createExplosion() {
  const symbols = ["✨","💥","⭐","💛","🎆","🎉"];

  for (let i = 0; i < 35; i++) {
    const element = document.createElement("div");

    element.className = "burst";
    element.textContent = symbols[
      Math.floor(Math.random() * symbols.length)
    ];

    element.style.left = Math.random() * 100 + "vw";
    element.style.top = Math.random() * 75 + "vh";
    element.style.fontSize = (20 + Math.random() * 25) + "px";

    document.body.appendChild(element);

    setTimeout(() => element.remove(), 1500);
  }
}

// CONFETTI
function confetti() {
  const symbols = ["⭐","✨","💖","🎊","🌸","💛","🦋","🎉"];

  let count = 0;

  const rain = setInterval(() => {
    for (let i = 0; i < 6; i++) {
      const item = document.createElement("div");

      item.className = "particle";
      item.textContent = symbols[
        Math.floor(Math.random() * symbols.length)
      ];

      item.style.left = Math.random() * 100 + "vw";
      item.style.top = "-30px";
      item.style.fontSize = (15 + Math.random() * 18) + "px";
      item.style.animationDuration = (3 + Math.random() * 4) + "s";
      item.style.setProperty("--drift", (Math.random() * 150 - 75) + "px");

      document.body.appendChild(item);

      setTimeout(() => item.remove(), 7500);
    }

    count++;

    if (count >= 15) clearInterval(rain);

  }, 250);
}

// BIRTHDAY MUSIC
function playNote() {
  if (!musicOn) return;

  const current = notes[noteIndex];

  tone(current[0], current[1] * .8, .11);

  noteIndex = (noteIndex + 1) % notes.length;

  musicTimer = setTimeout(
    playNote,
    current[1] * 1000
  );
}

function startMusic() {
  if (musicOn) return;

  startAudio();

  musicOn = true;
  noteIndex = 0;

  $("musicButton").textContent = "♫";
  playNote();
}

function stopMusic() {
  musicOn = false;
  clearTimeout(musicTimer);
  $("musicButton").textContent = "🔇";
}

$("musicButton").addEventListener("click", () => {
  if (musicOn) {
    stopMusic();
  } else {
    startMusic();
  }
});

// AGE AND COUNTDOWN
function updateCountdown() {
  const now = new Date();

  const birth = new Date(2005, 0, 25);

  let age = now.getFullYear() - 2005;

  const birthdayThisYear = new Date(
    now.getFullYear(), 0, 25
  );

  if (now < birthdayThisYear) age--;

  $("age").textContent = age;

  let next = new Date(now.getFullYear(), 0, 25);

  if (now >= next) {
    next = new Date(now.getFullYear() + 1, 0, 25);
  }

  const diff = Math.max(0, next - now);

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  $("days").textContent = String(days).padStart(2, "0");
  $("hours").textContent = String(hours).padStart(2, "0");
  $("minutes").textContent = String(minutes).padStart(2, "0");
  $("seconds").textContent = String(seconds).padStart(2, "0");
}