
const canvas = document.getElementById("bouquet");
const ctx = canvas.getContext("2d");

const W = 900, H = 720;
const particles = [];

let started = performance.now();
let revealStart = null;
let musicOn = false;
let audioContext = null;
let musicNodes = [];
let scenePhase = "intro";

const glyphs = ["*", "+", ".", ":", "·", "✦", "×", "o", "•", "✧"];

function addParticle(x, y, z, color, size = 4) {
  particles.push({
    x, y, z, color, size,
    glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
    phase: Math.random() * Math.PI * 2
  });
}

// Fill an elliptical petal with particles
function makePetal(cx, cy, angle, length, width, color, z = 0) {
  const count = Math.round(length * width * 0.12);

  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random());

    const px = Math.cos(a) * width * r;
    const py = Math.sin(a) * length * r;

    const x = cx + px * Math.cos(angle) - py * Math.sin(angle);
    const y = cy + px * Math.sin(angle) + py * Math.cos(angle);

    addParticle(x, y, z + (Math.random() - .5) * 12,
      color, 2.5 + Math.random() * 3);
  }
}

function sunflower(cx, cy, radius) {
  // Golden outer petals
  for (let i = 0; i < 22; i++) {
    const a = i * Math.PI * 2 / 22;
    makePetal(
      cx + Math.cos(a) * radius * .8,
      cy + Math.sin(a) * radius * .8,
      a - Math.PI / 2,
      radius * .8,
      radius * .23,
      i % 2 ? "#ffc52f" : "#ffe16b",
      8
    );
  }

  // Dark brown seed centre
  for (let i = 0; i < 850; i++) {
    const a = i * 2.399;
    const r = Math.sqrt(i / 850) * radius * .47;

    addParticle(
      cx + Math.cos(a) * r,
      cy + Math.sin(a) * r,
      12,
      i % 3 === 0 ? "#c58a42" : "#59321d",
      2 + Math.random() * 2
    );
  }
}

function tulip(cx, cy, radius, colors) {
  // Three-dimensional looking layered petals
  makePetal(cx - radius * .27, cy, -.23, radius * .8,
    radius * .32, colors[0], 8);

  makePetal(cx + radius * .27, cy, .23, radius * .8,
    radius * .32, colors[1], 9);

  makePetal(cx, cy - radius * .1, 0, radius,
    radius * .31, colors[2], 15);
}

function stem(x1, y1, x2, y2, color = "#3d9458") {
  const distance = Math.hypot(x2 - x1, y2 - y1);
  const count = Math.floor(distance * 1.5);

  for (let i = 0; i < count; i++) {
    const t = i / count;
    addParticle(
      x1 + (x2 - x1) * t + (Math.random() - .5) * 3,
      y1 + (y2 - y1) * t,
      -5,
      color,
      3 + Math.random() * 2
    );
  }
}

function leaf(x, y, length, angle) {
  for (let i = 0; i < 180; i++) {
    const t = Math.random();
    const spread = Math.sin(t * Math.PI) * 17;
    const side = Math.random() * 2 - 1;

    const px = x + Math.cos(angle) * length * t
      - Math.sin(angle) * spread * side;
    const py = y + Math.sin(angle) * length * t
      + Math.cos(angle) * spread * side;

    addParticle(px, py, -3,
      i % 3 ? "#347b4c" : "#77b777", 3);
  }
}

function buildBouquet() {
  // Sunflower stems
  stem(280, 220, 405, 610);
  stem(610, 230, 480, 610);
  stem(445, 165, 445, 610);

  // Tulip stems
  stem(360, 330, 420, 620);
  stem(520, 320, 470, 620);
  stem(450, 370, 450, 620);

  // Leaves
  leaf(330, 400, 115, 2.8);
  leaf(490, 430, 120, .5);
  leaf(395, 475, 100, 2.9);
  leaf(520, 490, 90, .4);
  leaf(350, 510, 85, 2.7);
  leaf(450, 520, 100, .7);

  // Flowers at the back
  sunflower(280, 210, 73);
  sunflower(610, 220, 75);
  sunflower(445, 130, 72);

  // Tulips at the front
  tulip(365, 320, 63, ["#d94678", "#ef82ad", "#ffb9d0"]);
  tulip(515, 315, 67, ["#f7a3c3", "#d83c70", "#f66e9c"]);
  tulip(440, 370, 65, ["#ec75a3", "#ffb6d0", "#d93e76"]);
  tulip(300, 350, 57, ["#e24b79", "#f8a2bf", "#ffccdc"]);
  tulip(590, 365, 57, ["#d83c70", "#f5a0bf", "#f8c4d6"]);

  // Bouquet wrapping
  for (let i = 0; i < 1000; i++) {
    const t = Math.random();
    const y = 475 + t * 160;
    const spread = 35 + t * 85;
    const x = 450 + (Math.random() * 2 - 1) * spread;

    addParticle(x, y, 5, "#e8b7cb", 2.5);
  }
}

buildBouquet();

// Background stars
const stars = Array.from({length: 130}, () => ({
  x: Math.random() * W,
  y: Math.random() * H,
  size: Math.random() * 2 + 1,
  phase: Math.random() * 6
}));

function project(p, angle, progress) {
  // Rotate the whole bouquet around its vertical axis
  const x = p.x - 450;
  const y = p.y - 350;

  const c = Math.cos(angle);
  const s = Math.sin(angle);

  const rx = x * c - p.z * s;
  const rz = x * s + p.z * c;

  const perspective = 650 / (650 + rz);

  return {
    x: 450 + rx * perspective,
    y: 350 + y * perspective,
    scale: perspective,
    rz
  };
}

function draw(now) {
  const elapsed = (now - started) / 1000;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#080710";
  ctx.fillRect(0, 0, W, H);

  // Stars
  stars.forEach(star => {
    ctx.globalAlpha = .3 + .5 *
      Math.sin(now / 500 + star.phase);

    ctx.fillStyle = "#ffd6ed";
    ctx.fillRect(star.x, star.y, star.size, star.size);
  });
  ctx.globalAlpha = 1;

  // Intro and countdown
  const countdown = document.getElementById("countdown");
  const intro = document.getElementById("intro");

  if (elapsed < 3.5) {
    intro.style.display = "block";
    countdown.style.opacity = 0;
  } else if (elapsed < 6.5) {
    intro.style.display = "none";
    countdown.style.opacity = 1;
    countdown.textContent =
      elapsed < 4.5 ? "3" :
      elapsed < 5.5 ? "2" : "1";
  } else {
    countdown.style.opacity = 0;
    canvas.style.opacity = 1;

    if (!revealStart) revealStart = now;
    scenePhase = "revealed";
  }

  if (revealStart) {
    const progress = Math.min(1, (now - revealStart) / 3500);
    const angle = (now - revealStart) / 6500;

    // Draw farthest particles first
    const sorted = [...particles].sort((a, b) => {
      const pa = project(a, angle, progress);
      const pb = project(b, angle, progress);
      return pa.rz - pb.rz;
    });

    sorted.forEach((p, i) => {
      const reveal = Math.max(0,
        Math.min(1, progress * 1.5 - (i % 100) / 600));

      if (reveal <= 0) return;

      const pos = project(p, angle, progress);

      const float = Math.sin(now / 400 + p.phase) * .7;

      ctx.globalAlpha = reveal;
      ctx.fillStyle = p.color;
      ctx.font = `${Math.max(2, p.size * pos.scale)}px monospace`;
      ctx.fillText(p.glyph, pos.x, pos.y + float);
    });

    ctx.globalAlpha = 1;

    if (progress > .8) {
      document.getElementById("ending").classList.add("show");
    }
  }

  requestAnimationFrame(draw);
}

function restart() {
  started = performance.now();
  revealStart = null;
  scenePhase = "intro";
  canvas.style.opacity = 0;
  document.getElementById("intro").style.display = "block";
  document.getElementById("ending").classList.remove("show");
  document.getElementById("countdown").style.opacity = 0;
}

// Gentle original ambient music made with browser audio
function playMusic() {
  if (musicOn) {
    musicNodes.forEach(node => {
      try { node.stop(); } catch(e) {}
    });
    musicNodes = [];
    audioContext.close();
    audioContext = null;
    musicOn = false;
    document.getElementById("musicBtn").textContent = "♫ Play music";
    return;
  }

  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;

  audioContext = new Audio();
  audioContext.resume();

  const notes = [261.63, 329.63, 392, 493.88, 392, 329.63];
  const master = audioContext.createGain();
  master.gain.value = 0.035;
  master.connect(audioContext.destination);

  function chime() {
    if (!musicOn || !audioContext) return;

    const frequency = notes[Math.floor(Math.random() * notes.length)];
    const oscillator = audioContext.createOscillator();
    const volume = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    volume.gain.setValueAtTime(.0001, audioContext.currentTime);
    volume.gain.exponentialRampToValueAtTime(.35, audioContext.currentTime + .15);
    volume.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + 2.5);

    oscillator.connect(volume);
    volume.connect(master);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 2.6);
    musicNodes.push(oscillator);
  }

  musicOn = true;
  document.getElementById("musicBtn").textContent = "♫ Music on";

  chime();
  const interval = setInterval(() => {
    if (!musicOn) {
      clearInterval(interval);
      return;
    }
    chime();
  }, 800);
}

document.getElementById("musicBtn").addEventListener("click", playMusic);
document.getElementById("replayBtn").addEventListener("click", restart);

requestAnimationFrame(draw);
