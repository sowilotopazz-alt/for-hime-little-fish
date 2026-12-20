const MESSAGES = [
  "Yo Yo Yo⁓⁓⁓",
  "HALO!!!",
  "Hehe",
  "Are you crying right now?",
  "Don't freak out just yet!",
  "I know I know",
  "I look a little different from how you remember me",
  "It's because your girlfriend can only draw fish this well for now",
  "LOL",
  "I know you must be sad that am leaving on a journey to somewhere far",
  "far away",
  "Well, that's just how being a fish goes, I guess",
  "There are still so many galaxies out there waiting for me to explore",
  "It's a little sad that I have to leave, but...",
  "The best thing that could have ever happened to a fish like me was meeting you",
  "You might think that everything you did for me was just something ordinary",
  "But to me, it was the most wonderful thing that could ever happen to a little fish like me",
  "There are millions and millions of fish and humans on this planet...",
  "Yet somehow, I got to meet you",
  "I got to spend my time with you and make so many precious memories together",
  "And I'll treasure every single one of those memories forever",
  "Even though I said I have to go on a journey now...",
  "The truth is, I'm still always with you",
  "You might not be able to see me with your eyes anymore",
  "But just try closing your eyes and thinking of me",
  "You'll find me there. I promise",
  "I'll always be right there, waiting for you",
  "As long as you remember me, I'll never really be gone",
  "I may be just a little fish, but I love you so, so much",
  "And hey, it's okay if you feel sad and miss me",
  "I mean, I was a pretty awesome fish, wasn't I?",
  "So I guess shedding a few tears over someone as cool as me is totally understandable",
  "HeHe",
  "Now, make sure you enjoy your life on this planet, okay?",
  "There are still so many wonderful things waiting for you to discover",
  "Oh! And there's something else...",
  "I actually have legs",
  "You might have spent all this time with me and never known...",
  "But your girlfriend knows! She's amazing for figuring out my little secret",
  "Well... I guess it's finally time for me to go",
  "I'll see you again, every time you think of me.",
  "Take care, my best friend",
  "I love you. Always",
  "Muhaha luv u<3"
];

let msgIndex = 0;
let finishedAll = false;

const fishStage = document.getElementById("fish-stage");
const fishBounce = document.getElementById("fish-bounce");
const speechBubble = document.getElementById("speech-bubble");
const bubbleLayer = document.getElementById("bubble-layer");
const foodLayer = document.getElementById("food-layer");

const bgm = document.getElementById("bgm");
const toggleBgmBtn = document.getElementById("toggle-bgm");
const volumeSlider = document.getElementById("volume-slider");

// Web Audio API สำหรับเสียงเด้ง ฟองแตก และเสียงกินอาหาร
let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function playBoingSound() {
  const ctx = getAudioCtx();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.exponentialRampToValueAtTime(560, now + 0.11);
  osc.frequency.exponentialRampToValueAtTime(320, now + 0.24);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.22 * Number(volumeSlider.value || 0.4), now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.27);
}

function playPopSound() {
  const ctx = getAudioCtx();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(760, now);
  osc.frequency.exponentialRampToValueAtTime(190, now + 0.08);

  gain.gain.setValueAtTime(0.18 * Number(volumeSlider.value || 0.4), now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

function playEatSound() {
  const ctx = getAudioCtx();
  const now = ctx.currentTime;
  const vol = Number(volumeSlider.value || 0.4);

  // เสียงน้ำกลืน/ปุ๋งนุ่ม ๆ สองจังหวะ
  [
    { delay: 0, startHz: 340, endHz: 690, dur: 0.085, peak: 0.14 },
    { delay: 0.095, startHz: 420, endHz: 820, dur: 0.075, peak: 0.11 }
  ].forEach(({ delay, startHz, endHz, dur, peak }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(startHz, now + delay);
    osc.frequency.exponentialRampToValueAtTime(endHz, now + delay + dur);

    gain.gain.setValueAtTime(0.0001, now + delay);
    gain.gain.exponentialRampToValueAtTime(peak * vol, now + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur + 0.02);

    osc.connect(gain).connect(ctx.destination);
    osc.start(now + delay);
    osc.stop(now + delay + dur + 0.03);
  });
}

// ควบคุมเพลงพื้นหลัง (พยายามเปิดเองตั้งแต่แรก + สำรองเล่นเมื่อแตะครั้งแรก)
bgm.volume = Number(volumeSlider.value);
let userPausedBgm = false;

function syncBgmButton() {
  toggleBgmBtn.textContent = bgm.paused ? "open" : "close";
}

async function tryAutoplayBgm() {
  if (userPausedBgm) return;
  try {
    await bgm.play();
  } catch {
    // โดนเบราว์เซอร์บล็อกไว้ รอการโต้ตอบครั้งแรกของผู้ใช้
  }
  syncBgmButton();
}

volumeSlider.addEventListener("input", () => {
  bgm.volume = Number(volumeSlider.value);
});

toggleBgmBtn.addEventListener("click", async (e) => {
  e.stopPropagation();
  if (bgm.paused) {
    userPausedBgm = false;
    try {
      await bgm.play();
    } catch {
      // เล่นไม่ได้
    }
  } else {
    userPausedBgm = true;
    bgm.pause();
  }
  syncBgmButton();
});

window.addEventListener("DOMContentLoaded", tryAutoplayBgm);
tryAutoplayBgm();

["pointerdown", "keydown"].forEach((ev) => {
  document.addEventListener(
    ev,
    () => {
      if (!userPausedBgm && bgm.paused) {
        tryAutoplayBgm();
      }
    },
    { once: true, capture: true }
  );
});

// จัดตำแหน่งกล่องข้อความให้อยู่เหนือขอบบนจริงของตัวปลาตอนเด้ง
let bubbleSyncRaf = null;

function syncBubbleAboveFish() {
  const stageRect = fishStage.getBoundingClientRect();
  const fishRect = fishBounce.getBoundingClientRect();
  const extraTop = Math.max(0, stageRect.top - fishRect.top);
  speechBubble.style.bottom = `${stageRect.height + extraTop + 16}px`;
}

function startBubbleSync(durationMs = 550) {
  cancelAnimationFrame(bubbleSyncRaf);
  const start = performance.now();

  function tick(now) {
    syncBubbleAboveFish();
    if (now - start < durationMs) {
      bubbleSyncRaf = requestAnimationFrame(tick);
    }
  }

  bubbleSyncRaf = requestAnimationFrame(tick);
}

window.addEventListener("resize", syncBubbleAboveFish);
requestAnimationFrame(syncBubbleAboveFish);

// ฟองสบู่แตก (ใช้ร่วมกันทั้งจิ้มเองและปลาชน)
function popBubbleElement(b) {
  if (!b || !b.isConnected || b.classList.contains("popping")) return;
  b.classList.add("popping");
  playPopSound();
  setTimeout(() => b.remove(), 190);
}

// ปลากินอาหาร (ไม่โชว์ข้อความทับกล่องพูดหลัก)
function eatFoodElement(p) {
  if (!p || !p.isConnected || p.dataset.eaten === "1") return;
  p.dataset.eaten = "1";
  p.classList.add("eaten");
  playEatSound();

  fishBounce.classList.remove("chomp");
  void fishBounce.offsetWidth;
  fishBounce.classList.add("chomp");

  setTimeout(() => p.remove(), 180);
}

function checkFishCollisions() {
  const fishRect = fishBounce.getBoundingClientRect();
  const pad = 12;
  const fLeft = fishRect.left - pad;
  const fRight = fishRect.right + pad;
  const fTop = fishRect.top - pad;
  const fBottom = fishRect.bottom + pad;

  bubbleLayer.querySelectorAll(".bubble:not(.popping)").forEach((b) => {
    const r = b.getBoundingClientRect();
    if (r.right >= fLeft && r.left <= fRight && r.bottom >= fTop && r.top <= fBottom) {
      popBubbleElement(b);
    }
  });

  foodLayer.querySelectorAll(".food-pellet:not(.eaten)").forEach((p) => {
    const r = p.getBoundingClientRect();
    if (r.right >= fLeft && r.left <= fRight && r.bottom >= fTop && r.top <= fBottom) {
      eatFoodElement(p);
    }
  });
}

// ดักจับกด/ลากปลาผ่าน document เพื่อไม่ให้เลเยอร์ฟอง/อาหารที่อยู่ด้านหน้าขวาง
let isPointerDown = false;
let isDragging = false;
let startX = 0;
let startY = 0;
let offsetX = 0;
let offsetY = 0;
let dragCollisionTimer = null;
let lastTriggerAt = 0;

function stopDragCollisionWatch() {
  if (dragCollisionTimer !== null) {
    clearInterval(dragCollisionTimer);
    dragCollisionTimer = null;
  }
}

function isPointInsideFishStage(clientX, clientY) {
  const rect = fishBounce.getBoundingClientRect();
  return (
    clientX >= rect.left &&
    clientX <= rect.right &&
    clientY >= rect.top &&
    clientY <= rect.bottom
  );
}

document.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 && e.pointerType === "mouse") return;
  if (e.target.closest(".bubble") || e.target.closest(".audio-controls")) return;
  if (!isPointInsideFishStage(e.clientX, e.clientY)) return;

  isPointerDown = true;
  isDragging = false;
  startX = e.clientX;
  startY = e.clientY;

  const rect = fishStage.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  offsetX = e.clientX - centerX;
  offsetY = e.clientY - centerY;

  fishStage.setPointerCapture(e.pointerId);
});

fishStage.addEventListener("pointermove", (e) => {
  if (!isPointerDown) return;
  const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
  if (dist > 6 && !isDragging) {
    isDragging = true;
    fishStage.classList.add("dragging");
    stopDragCollisionWatch();
    dragCollisionTimer = setInterval(checkFishCollisions, 80);
  }
  if (!isDragging) return;

  const pad = window.innerWidth <= 640 ? 44 : 60;
  const x = Math.min(window.innerWidth - pad, Math.max(pad, e.clientX - offsetX));
  const y = Math.min(window.innerHeight - pad, Math.max(pad, e.clientY - offsetY));
  fishStage.style.left = `${x}px`;
  fishStage.style.top = `${y}px`;
  syncBubbleAboveFish();
  checkFishCollisions();
});

function finishPointer(e) {
  if (!isPointerDown) return;
  const wasClick = !isDragging;
  isPointerDown = false;
  isDragging = false;
  fishStage.classList.remove("dragging");
  stopDragCollisionWatch();

  if (e && fishStage.hasPointerCapture(e.pointerId)) {
    fishStage.releasePointerCapture(e.pointerId);
  }

  if (wasClick) {
    triggerFishInteraction();
  }
}

fishStage.addEventListener("pointerup", finishPointer);
fishStage.addEventListener("pointercancel", finishPointer);

let bubbleHideTimer = null;
function triggerFishInteraction() {
  const now = performance.now();
  if (now - lastTriggerAt < 140) return;
  lastTriggerAt = now;

  fishBounce.classList.remove("boing", "chomp");
  void fishBounce.offsetWidth;
  fishBounce.classList.add("boing");
  startBubbleSync(550);
  setTimeout(checkFishCollisions, 110);

  playBoingSound();

  let textToShow;
  if (!finishedAll) {
    textToShow = MESSAGES[msgIndex];
    msgIndex += 1;
    if (msgIndex >= MESSAGES.length) {
      finishedAll = true;
    }
  } else {
    textToShow = MESSAGES[MESSAGES.length - 1];
  }

  speechBubble.textContent = textToShow;
  speechBubble.classList.add("show");
  syncBubbleAboveFish();

  clearTimeout(bubbleHideTimer);
  bubbleHideTimer = setTimeout(() => {
    speechBubble.classList.remove("show");
  }, 10000);
}

// ฟองอากาศลอยประปราย
function spawnBubble() {
  const b = document.createElement("div");
  b.className = "bubble";
  const size = 18 + Math.random() * 34;
  b.style.width = `${size}px`;
  b.style.height = `${size}px`;
  b.style.left = `${Math.random() * 96}%`;
  b.style.setProperty("--dur", `${6 + Math.random() * 6}s`);
  b.style.setProperty("--drift", `${(Math.random() - 0.5) * 90}px`);

  b.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    popBubbleElement(b);
  });

  b.addEventListener("animationend", () => b.remove());
  bubbleLayer.appendChild(b);
}

for (let i = 0; i < 6; i++) setTimeout(spawnBubble, i * 450);
setInterval(spawnBubble, 1200);

// อาหารปลาหล่นลงมาแบบประปราย
function spawnFood() {
  const p = document.createElement("div");
  p.className = "food-pellet";
  const size = 10 + Math.random() * 8;
  p.style.width = `${size}px`;
  p.style.height = `${size * 0.85}px`;
  p.style.left = `${6 + Math.random() * 88}%`;
  p.style.setProperty("--fall-dur", `${7 + Math.random() * 6}s`);
  p.style.setProperty("--sway", `${(Math.random() - 0.5) * 50}px`);

  p.addEventListener("animationend", () => p.remove());
  foodLayer.appendChild(p);
}

function scheduleNextFood() {
  const delay = 2200 + Math.random() * 3600;
  setTimeout(() => {
    spawnFood();
    scheduleNextFood();
  }, delay);
}

setTimeout(spawnFood, 900);
scheduleNextFood();