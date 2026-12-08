
const canvas = document.getElementById("bouquet");
const ctx = canvas.getContext("2d", { alpha: true });

const intro = document.getElementById("intro");
const countdown = document.getElementById("countdown");
const message = document.getElementById("message");
const controls = document.getElementById("controls");
const startButton = document.getElementById("startButton");
const replayButton = document.getElementById("replayButton");
const musicButton = document.getElementById("musicButton");

let W = 0;
let H = 0;
let particles = [];
let stars = [];
let startedAt = 0;
let animationFrame = 0;
let musicOn = false;
let audioContext = null;
let musicTimer = null;

const glyphs = {
  pink: "＊✿❀✾✽+·*",
  red: "✿❀✽＊+·*",
  yellow: "✳✺✻✼*+·",
  orange: "✺✻✳✼*·",
  brown: "▪▫•·:*",
  green: "♣❧❋⁕+·",
  darkgreen: "❧♣▪·+",
  wrap: "░▒▓·:*+"
};

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  createStars();
  if (particles.length) buildBouquet();
}

window.addEventListener("resize", resize);

function createStars() {
  stars = Array.from({ length: 95 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    size: Math.random() * 1.5 + .3,
    alpha: Math.random() * .5 + .12,
    phase: Math.random() * Math.PI * 2
  }));
}

function addShape(buffer, color, drawShape) {
  const bctx = buffer.getContext("2d", { willReadFrequently: true });
  bctx.fillStyle = color;
  bctx.beginPath();
  drawShape(bctx);
  bctx.fill();
}

function buildBouquet() {
  const scale = Math.min(W / 900, H / 1000) * .94;
const step = 3;
  const bw = Math.max(500, Math.min(900, W / scale));
  const bh = Math.max(650, Math.min(1000, H / scale));

  const buffer = document.createElement("canvas");
  buffer.width = 900;
  buffer.height = 1000;
  const bctx = buffer.getContext("2d", { willReadFrequently: true });

  // Colour-coded flower and foliage silhouettes.
  const regions = [];

  function region(color, draw) {
    bctx.fillStyle = color;
    bctx.beginPath();
    draw(bctx);
    bctx.fill();
  }

  // Stems: thick enough to remain visible in the character texture.
  region("#176d3c", c => {
    c.moveTo(445, 875);
    c.quadraticCurveTo(420, 650, 245, 270);
    c.lineTo(258, 266);
    c.quadraticCurveTo(435, 640, 455, 875);
  });
  region("#1b7c43", c => {
    c.moveTo(450, 880);
    c.quadraticCurveTo(475, 625, 470, 245);
    c.lineTo(485, 245);
    c.quadraticCurveTo(490, 650, 465, 880);
  });
  region("#176d3c", c => {
    c.moveTo(455, 875);
    c.quadraticCurveTo(570, 610, 665, 340);
    c.lineTo(678, 345);
    c.quadraticCurveTo(585, 660, 465, 880);
  });

  // Large leaves.
  region("#238a4b", c => {
    c.moveTo(420, 730);
    c.bezierCurveTo(285, 650, 240, 555, 270, 490);
    c.bezierCurveTo(375, 520, 430, 625, 420, 730);
  });
  region("#176b3b", c => {
    c.moveTo(455, 770);
    c.bezierCurveTo(550, 640, 670, 610, 720, 655);
    c.bezierCurveTo(665, 760, 545, 795, 455, 770);
  });
  region("#25894b", c => {
    c.moveTo(475, 640);
    c.bezierCurveTo(520, 525, 620, 475, 680, 505);
    c.bezierCurveTo(640, 600, 555, 650, 475, 640);
  });
  region("#1d7542", c => {
    c.moveTo(400, 620);
    c.bezierCurveTo(330, 500, 335, 420, 375, 390);
    c.bezierCurveTo(445, 470, 445, 555, 400, 620);
  });

  // Sunflower petals: layered, overlapping petals around large dark centres.
  function sunflower(cx, cy, radius, petalLength, petalWidth) {
    for (let layer = 0; layer < 2; layer++) {
      const count = 26;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i / count) + (layer * .12);
        const inner = radius * (layer === 0 ? .72 : .58);
        const outer = radius + petalLength + (layer === 0 ? 0 : 5);
        const mid = (inner + outer) / 2;
        const x = cx + Math.cos(angle) * mid;
        const y = cy + Math.sin(angle) * mid;

        bctx.save();
        bctx.translate(x, y);
        bctx.rotate(angle);
        bctx.fillStyle = layer === 0 ? "#ffd43b" : "#f4a91f";
        bctx.beginPath();
        bctx.ellipse(0, 0, petalLength * .68, petalWidth, 0, 0, Math.PI * 2);
        bctx.fill();
        bctx.restore();
      }
    }

    bctx.fillStyle = "#603719";
    bctx.beginPath();
    bctx.arc(cx, cy, radius, 0, Math.PI * 2);
    bctx.fill();

    bctx.fillStyle = "#392013";
    bctx.beginPath();
    bctx.arc(cx, cy, radius * .78, 0, Math.PI * 2);
    bctx.fill();
  }

  sunflower(250, 235, 63, 65, 25);
  sunflower(470, 190, 68, 70, 27);
  sunflower(675, 305, 57, 62, 23);

  // Tulips with rounded, full cup-shaped heads.
  function tulip(cx, cy, size, color) {
    bctx.fillStyle = color;
    bctx.beginPath();
    bctx.moveTo(cx - size * .62, cy + size * .48);
    bctx.bezierCurveTo(cx - size * .82, cy + size * .02, cx - size * .72, cy - size * .65, cx - size * .28, cy - size * .58);
    bctx.bezierCurveTo(cx - size * .08, cy - size * .55, cx - size * .04, cy - size * .18, cx, cy - size * .12);
    bctx.bezierCurveTo(cx + size * .10, cy - size * .75, cx + size * .58, cy - size * .70, cx + size * .70, cy - size * .30);
    bctx.bezierCurveTo(cx + size * .86, cy + size * .18, cx + size * .58, cy + size * .42, cx + size * .62, cy + size * .48);
    bctx.bezierCurveTo(cx + size * .30, cy + size * .68, cx - size * .28, cy + size * .68, cx - size * .62, cy + size * .48);
    bctx.closePath();
    bctx.fill();

    // Inner petal highlight.
    bctx.fillStyle = "rgba(255,220,235,.48)";
    bctx.beginPath();
    bctx.ellipse(cx - size * .12, cy + size * .05, size * .19, size * .38, -.12, 0, Math.PI * 2);
    bctx.fill();
  }

  tulip(150, 410, 92, "#ed719e");
  tulip(350, 390, 98, "#f4a0bd");
  tulip(565, 420, 96, "#d93d70");
  tulip(770, 470, 86, "#f18aaa");

  // Extra petal layers make the bouquet feel full, not like isolated icons.
  tulip(275, 485, 66, "#f28caf");
  tulip(650, 525, 70, "#e85c8d");

  // Wrap around the stems.
  region("#d7a2b6", c => {
    c.moveTo(315, 700);
    c.quadraticCurveTo(450, 755, 585, 700);
    c.lineTo(530, 925);
    c.quadraticCurveTo(450, 970, 370, 925);
    c.closePath();
  });
  region("#f0c2d1", c => {
    c.moveTo(315, 700);
    c.quadraticCurveTo(450, 755, 585, 700);
    c.lineTo(450, 840);
    c.closePath();
  });

  // Read the silhouette pixels and turn every filled area into dense glyphs.
  const pixels = bctx.getImageData(0, 0, 900, 1000).data;
  const palette = {
    "237,113,158": "pink",
    "244,160,189": "pink",
    "217,61,112": "red",
    "241,138,170": "pink",
    "242,140,175": "pink",
    "232,92,141": "red",
    "255,212,59": "yellow",
    "244,169,31": "orange",
    "96,55,25": "brown",
    "57,32,19": "brown",
    "23,109,60": "green",
    "27,124,67": "green",
    "35,138,75": "green",
    "23,107,59": "darkgreen",
    "37,137,75": "green",
    "29,117,66": "darkgreen",
    "215,162,182": "pink",
    "240,194,209": "pink"
  };

  const next = [];
  const gridSpacing = 3;

  for (let y = 0; y < 1000; y += gridSpacing) {
  for (let x = 0; x < 900; x += gridSpacing) {
      const index = (y * 900 + x) * 4;
      const r = pixels[index];
      const g = pixels[index + 1];
      const b = pixels[index + 2];
      const a = pixels[index + 3];

      if (a < 100) continue;

      let type = "green";
      if (r > 200 && g > 150 && b < 150) type = "yellow";
      else if (r > 190 && g < 130 && b < 180) type = "red";
      else if (r > 180 && g > 100 && b > 120) type = "pink";
      else if (r < 130 && g < 100) type = "brown";
      else if (r < 60 && g > 70) type = "darkgreen";

      const chars = glyphs[type] || glyphs.green;
      const ch = chars[Math.floor(Math.random() * chars.length)];

      next.push({
        x: x - 450,
        y: y - 500,
        z: (Math.random() - .5) * 65,
        ch,
        color: `rgba(${r},${g},${b},${.78 + Math.random() * .22})`,
        size: 9 + Math.random() * 3.5,
        delay: Math.random() * 850,
        drift: Math.random() * 8 - 4
      });
    }
  }

  particles = next;
}

function drawBackground(time) {
  ctx.clearRect(0, 0, W, H);

  for (const star of stars) {
    const twinkle = .5 + Math.sin(time * .0015 + star.phase) * .5;
    ctx.fillStyle = `rgba(255,220,238,${star.alpha * twinkle})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function draw(time) {
  drawBackground(time);

  if (!startedAt) {
    animationFrame = requestAnimationFrame(draw);
    return;
  }

  const elapsed = time - startedAt;
  const revealDuration = 1500;
  const reveal = Math.min(1, elapsed / revealDuration);

  // Fill most of the available screen.
  const scale = Math.min(W / 780, H / 850) * .94;
  const centerX = W / 2;
  const centerY = H * .43;

  // Rotate the entire bouquet as one object.
  const rotation = Math.sin(time * .00042) * .52;
  const cosine = Math.cos(rotation);
  const sine = Math.sin(rotation);

  for (const p of particles) {
    const delay = p.delay;
    const progress = Math.max(0, Math.min(1, (elapsed - delay) / 700));
    if (progress <= 0) continue;

    const floatIn = 1 - progress;
    const x3 = p.x * cosine + p.z * sine;
    const z3 = -p.x * sine + p.z * cosine;

    const perspective = 1 / (1 + z3 / 1700);
    const x = centerX + x3 * scale * perspective;
    const y = centerY + (p.y + floatIn * 110) * scale * perspective
      + Math.sin(time * .0012 + p.x * .02) * .8;
    const size = p.size * scale * perspective;

    ctx.globalAlpha = Math.min(1, progress * 1.5);
    ctx.fillStyle = p.color;
    ctx.font = `${size}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(p.ch, x, y);
  }

  ctx.globalAlpha = 1;

  if (elapsed > 2300) {
    message.classList.add("show");
  }

  animationFrame = requestAnimationFrame(draw);
}

function showCountdown(number) {
  return new Promise(resolve => {
    countdown.textContent = number;
    countdown.classList.remove("pop");
    void countdown.offsetWidth;
    countdown.classList.add("pop");
    setTimeout(resolve, 650);
  });
}

async function startExperience() {
  cancelAnimationFrame(animationFrame);
  intro.classList.add("hide");
  message.classList.remove("show");
  controls.classList.add("show");
  canvas.classList.add("show");

  await new Promise(resolve => setTimeout(resolve, 450));

  await showCountdown("3");
  await showCountdown("2");
  await showCountdown("1");

  startedAt = performance.now();
  requestAnimationFrame(draw);
}

startButton.addEventListener("click", startExperience);

replayButton.addEventListener("click", () => {
  startedAt = 0;
  message.classList.remove("show");
  intro.classList.remove("hide");
  controls.classList.remove("show");
  canvas.classList.remove("show");
  ctx.clearRect(0, 0, W, H);
});

function playChime() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880];
  let index = 0;

  if (musicTimer) clearInterval(musicTimer);

  function note() {
    if (!musicOn) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = notes[index % notes.length];

    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.055, audioContext.currentTime + .08);
    gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + 1.2);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 1.25);

    index++;
  }

  note();
  musicTimer = setInterval(note, 650);
}

musicButton.addEventListener("click", async () => {
  musicOn = !musicOn;

  if (musicOn) {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    await audioContext.resume();
    musicButton.textContent = "♫ Pause music";
    playChime();
  } else {
    clearInterval(musicTimer);
    musicButton.textContent = "♫ Play music";
  }
});

resize();
buildBouquet();
requestAnimationFrame(draw);
