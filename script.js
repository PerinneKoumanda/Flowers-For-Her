const canvas = document.getElementById("bouquet");
const ctx = canvas.getContext("2d");

const intro = document.getElementById("intro");
const countdown = document.getElementById("countdown");
const message = document.getElementById("message");
const controls = document.getElementById("controls");

const startButton = document.getElementById("startButton");
const replayButton = document.getElementById("replayButton");
const musicButton = document.getElementById("musicButton");

let W, H, DPR;
let startedAt = 0;
let artwork = null;
let stars = [];

let audioContext = null;
let musicTimer = null;
let musicOn = false;

// ------------------------------------------------
// DRAW THE BOUQUET DIRECTLY WITH CANVAS
// No external images required.
// ------------------------------------------------

function createBouquet() {
  const art = document.createElement("canvas");
  art.width = 760;
  art.height = 900;

  const a = art.getContext("2d");

  // Helpers
  function ellipse(x, y, rx, ry, color, rotation = 0) {
    a.save();
    a.translate(x, y);
    a.rotate(rotation);
    a.fillStyle = color;
    a.beginPath();
    a.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    a.fill();
    a.restore();
  }

  function line(points, color, width = 4) {
    a.beginPath();
    a.moveTo(points[0][0], points[0][1]);

    for (let i = 1; i < points.length; i++) {
      a.lineTo(points[i][0], points[i][1]);
    }

    a.strokeStyle = color;
    a.lineWidth = width;
    a.lineCap = "round";
    a.lineJoin = "round";
    a.stroke();
  }

  function leaf(x, y, angle, length, width, color = "#477b4d") {
    a.save();
    a.translate(x, y);
    a.rotate(angle);

    a.fillStyle = color;
    a.beginPath();
    a.moveTo(0, 0);
    a.bezierCurveTo(
      length * .25, -width,
      length * .75, -width,
      length, 0
    );
    a.bezierCurveTo(
      length * .72, width,
      length * .25, width,
      0, 0
    );
    a.fill();

    a.strokeStyle = "#a2bd83";
    a.lineWidth = 1.5;
    a.beginPath();
    a.moveTo(0, 0);
    a.quadraticCurveTo(length * .5, 0, length, 0);
    a.stroke();

    a.restore();
  }

  // A curved stem with leaves.
  function stem(x1, y1, x2, y2, bend = 0) {
    a.beginPath();
    a.moveTo(x1, y1);
    a.quadraticCurveTo(
      (x1 + x2) / 2 + bend,
      (y1 + y2) / 2,
      x2,
      y2
    );
    a.strokeStyle = "#47794a";
    a.lineWidth = 5;
    a.lineCap = "round";
    a.stroke();
  }

  // ------------------------------------------------
  // GREENERY
  // ------------------------------------------------

  const branches = [
    [115, 310, 235, 755, -45],
    [645, 300, 520, 755, 45],
    [300, 245, 330, 760, -25],
    [490, 280, 425, 755, 20],
    [180, 390, 290, 745, -20],
    [580, 390, 465, 750, 20]
  ];

  branches.forEach(b => stem(...b));

  // Large eucalyptus-style leaves.
  [
    [160, 410, -.5, 105, 25],
    [185, 485, 2.5, 100, 24],
    [215, 555, -.5, 110, 25],
    [250, 630, 2.8, 100, 25],
    [600, 405, 3.5, 105, 25],
    [570, 490, .4, 110, 25],
    [535, 560, 3.7, 105, 24],
    [500, 635, .4, 100, 25],
    [315, 430, -.6, 95, 23],
    [455, 460, 3.7, 95, 23],
    [350, 560, 2.8, 100, 24],
    [410, 600, .4, 105, 24],
    [270, 350, 3.5, 75, 20],
    [490, 350, .4, 75, 20]
  ].forEach((v, i) => {
    leaf(...v, i % 2 ? "#648d59" : "#477b4d");
  });

  // Smaller pointed leaves.
  [
    [205, 370, -.8, 65, 13],
    [245, 455, 2.6, 65, 14],
    [555, 380, 3.8, 70, 14],
    [520, 470, .2, 65, 14],
    [330, 370, 2.7, 65, 13],
    [435, 390, .4, 70, 14],
    [300, 520, -.5, 65, 14],
    [455, 540, 3.5, 65, 14]
  ].forEach(v => leaf(...v, "#73985d"));

  // ------------------------------------------------
  // SMALL WHITE FILLER FLOWERS
  // ------------------------------------------------

  function tinyFlower(x, y, size = 8) {
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      ellipse(
        x + Math.cos(angle) * size * .8,
        y + Math.sin(angle) * size * .8,
        size * .55,
        size * .8,
        "#fff5e9",
        angle
      );
    }

    ellipse(x, y, size * .35, size * .35, "#e7bd65");
  }

  function fillerBranch(x, y, dx, dy) {
    line([[x, y], [x + dx * .5, y + dy * .5], [x + dx, y + dy]], "#72965d", 2.5);

    for (let i = 0; i < 4; i++) {
      const t = i / 4;
      const bx = x + dx * t;
      const by = y + dy * t;

      tinyFlower(bx - 13, by - 12, 6);
      tinyFlower(bx + 13, by + 5, 5);
    }

    tinyFlower(x + dx, y + dy, 7);
  }

  fillerBranch(130, 330, -40, -105);
  fillerBranch(615, 355, 55, -100);
  fillerBranch(290, 300, -70, -95);
  fillerBranch(470, 320, 75, -90);
  fillerBranch(180, 470, -65, -75);
  fillerBranch(570, 465, 70, -75);

  // ------------------------------------------------
  // SUNFLOWERS
  // ------------------------------------------------

  function sunflower(x, y, radius) {
    // Outer golden petals.
    for (let i = 0; i < 22; i++) {
      const angle = (Math.PI * 2 * i) / 22;

      a.save();
      a.translate(x, y);
      a.rotate(angle);

      a.fillStyle = i % 2 ? "#f7bd32" : "#ffd44c";
      a.beginPath();
      a.ellipse(
        0,
        -radius * .83,
        radius * .23,
        radius * .58,
        0,
        0,
        Math.PI * 2
      );
      a.fill();

      a.restore();
    }

    // Inner ring of petals.
    for (let i = 0; i < 18; i++) {
      const angle = (Math.PI * 2 * i) / 18;

      a.save();
      a.translate(x, y);
      a.rotate(angle);

      a.fillStyle = i % 2 ? "#f9d24b" : "#ffe078";
      a.beginPath();
      a.ellipse(
        0,
        -radius * .57,
        radius * .17,
        radius * .4,
        0,
        0,
        Math.PI * 2
      );
      a.fill();

      a.restore();
    }

    // Dark textured centre.
    ellipse(x, y, radius * .46, radius * .46, "#75421e");
    ellipse(x, y, radius * .38, radius * .38, "#4c2c19");

    // Seed details.
    for (let i = 0; i < 90; i++) {
      const angle = i * 2.399;
      const distance = Math.sqrt(i / 90) * radius * .34;

      ellipse(
        x + Math.cos(angle) * distance,
        y + Math.sin(angle) * distance,
        2,
        2,
        i % 2 ? "#d69a43" : "#241b15"
      );
    }
  }

  // ------------------------------------------------
  // PINK TULIPS
  // ------------------------------------------------

  function tulip(x, y, size, color, dark, light) {
    // Outer petals.
    a.fillStyle = dark;
    a.beginPath();
    a.moveTo(x - size * .55, y + size * .65);
    a.bezierCurveTo(
      x - size * .85, y + size * .05,
      x - size * .65, y - size * .55,
      x - size * .25, y - size * .2
    );
    a.bezierCurveTo(
      x - size * .05, y - size * .8,
      x + size * .2, y - size * .8,
      x + size * .25, y - size * .2
    );
    a.bezierCurveTo(
      x + size * .65, y - size * .55,
      x + size * .85, y + size * .05,
      x + size * .55, y + size * .65
    );
    a.quadraticCurveTo(
      x, y + size * .95,
      x - size * .55, y + size * .65
    );
    a.fill();

    // Main pink cup.
    a.fillStyle = color;
    a.beginPath();
    a.moveTo(x - size * .48, y + size * .55);
    a.bezierCurveTo(
      x - size * .62, y + size * .05,
      x - size * .42, y - size * .48,
      x - size * .12, y - size * .18
    );
    a.bezierCurveTo(
      x, y - size * .52,
      x + size * .18, y - size * .45,
      x + size * .18, y - size * .15
    );
    a.bezierCurveTo(
      x + size * .48, y - size * .45,
      x + size * .63, y + size * .05,
      x + size * .48, y + size * .55
    );
    a.quadraticCurveTo(
      x, y + size * .85,
      x - size * .48, y + size * .55
    );
    a.fill();

    // Central petal highlight.
    a.fillStyle = light;
    a.beginPath();
    a.moveTo(x - size * .1, y + size * .45);
    a.bezierCurveTo(
      x - size * .2, y,
      x - size * .12, y - size * .48,
      x + size * .02, y - size * .35
    );
    a.bezierCurveTo(
      x + size * .24, y - size * .1,
      x + size * .18, y + size * .3,
      x + size * .1, y + size * .55
    );
    a.fill();

    // Petal edges.
    a.strokeStyle = dark;
    a.lineWidth = 2;
    a.beginPath();
    a.moveTo(x - size * .48, y + size * .4);
    a.quadraticCurveTo(x - size * .65, y - size * .2, x - size * .12, y - size * .18);
    a.moveTo(x + size * .48, y + size * .4);
    a.quadraticCurveTo(x + size * .65, y - size * .2, x + size * .18, y - size * .15);
    a.stroke();
  }

  // Draw stems first so they appear behind the flowers.
  const tulips = [
    [350, 155, 68, "#f28eae", "#b83d70", "#ffd1df"],
    [455, 265, 65, "#ed78a0", "#a82e65", "#ffc1d6"],
    [160, 285, 58, "#f5a4bf", "#bd4978", "#ffe0e9"],
    [590, 335, 60, "#ec83a9", "#a93469", "#ffd0df"],
    [280, 320, 52, "#e97ca3", "#a93368", "#ffc4d8"]
  ];

  tulips.forEach(([x, y]) => {
    stem(x, y + 45, 380 + (x - 350) * .18, 760, (x - 350) * .1);
  });

  // Tulip leaves.
  [
    [320, 510, -1.1, 120, 20],
    [390, 570, 2.2, 115, 22],
    [235, 565, -.8, 110, 20],
    [485, 515, 3.8, 120, 20],
    [165, 610, -.6, 105, 20],
    [555, 605, 3.6, 110, 20]
  ].forEach(v => leaf(...v, "#4b814c"));

  tulips.forEach(t => tulip(...t));

  // ------------------------------------------------
  // SUNFLOWER STEMS AND FLOWERS
  // ------------------------------------------------

  stem(225, 205, 330, 755, 35);
  stem(545, 245, 445, 755, -35);

  leaf(265, 425, -.5, 100, 22);
  leaf(500, 440, 3.5, 105, 22);
  leaf(295, 560, 2.7, 100, 23);
  leaf(475, 570, .4, 100, 23);

  sunflower(225, 190, 72);
  sunflower(545, 230, 68);

  // ------------------------------------------------
  // BOUQUET WRAPPING PAPER
  // ------------------------------------------------

  a.fillStyle = "#e8d6c5";
  a.beginPath();
  a.moveTo(165, 560);
  a.quadraticCurveTo(380, 650, 595, 560);
  a.lineTo(495, 850);
  a.quadraticCurveTo(380, 890, 265, 850);
  a.closePath();
  a.fill();

  // Paper folds.
  line([[165, 560], [310, 825], [380, 870]], "#c7ac98", 4);
  line([[595, 560], [450, 825], [380, 870]], "#c7ac98", 4);
  line([[250, 620], [340, 845]], "#f9ebdd", 5);
  line([[510, 620], [420, 845]], "#f9ebdd", 5);

  // Paper top edge.
  a.strokeStyle = "#f7e9db";
  a.lineWidth = 7;
  a.beginPath();
  a.moveTo(165, 560);
  a.quadraticCurveTo(380, 650, 595, 560);
  a.stroke();

  // ------------------------------------------------
  // YELLOW RIBBON
  // ------------------------------------------------

  a.fillStyle = "#f3c644";

  // Left ribbon loop.
  a.beginPath();
  a.moveTo(375, 690);
  a.bezierCurveTo(295, 625, 235, 665, 295, 725);
  a.bezierCurveTo(330, 750, 355, 720, 375, 690);
  a.fill();

  // Right ribbon loop.
  a.beginPath();
  a.moveTo(385, 690);
  a.bezierCurveTo(465, 625, 525, 665, 465, 725);
  a.bezierCurveTo(430, 750, 405, 720, 385, 690);
  a.fill();

  // Ribbon tails.
  a.beginPath();
  a.moveTo(370, 710);
  a.lineTo(310, 795);
  a.lineTo(370, 770);
  a.closePath();
  a.fill();

  a.beginPath();
  a.moveTo(390, 710);
  a.lineTo(450, 795);
  a.lineTo(390, 770);
  a.closePath();
  a.fill();

  // Ribbon knot.
  ellipse(380, 700, 19, 17, "#d99d25");
  ellipse(380, 697, 11, 10, "#ffe27a");

  return convertToASCII(art);
}

// ------------------------------------------------
// CONVERT OUR OWN DRAWN CANVAS TO COLOURED ASCII
// ------------------------------------------------

function convertToASCII(source) {
  const width = source.width;
  const height = source.height;

  const pixels = source.getContext("2d", {
    willReadFrequently: true
  }).getImageData(0, 0, width, height).data;

  const result = document.createElement("canvas");
  result.width = width;
  result.height = height;

  const a = result.getContext("2d");

  const cellX = 7;
  const cellY = 9;

  a.font = "bold 10px monospace";
  a.textAlign = "center";
  a.textBaseline = "middle";

  const greenChars = ["/", "\\", "|", "+", "*", ";", ":"];
  const pinkChars = ["*", "+", "x", "%", ":", ";"];
  const yellowChars = ["*", "+", "x", "@", "%"];
  const whiteChars = [".", ":", "*", "+", "o"];
  const darkChars = ["@", "#", "%", ":", "."];

  for (let y = 2; y < height; y += cellY) {
    for (let x = 2; x < width; x += cellX) {
      const index = (y * width + x) * 4;

      const alpha = pixels[index + 3];
      if (alpha < 30) continue;

      const r = pixels[index];
      const g = pixels[index + 1];
      const b = pixels[index + 2];

      let characters = whiteChars;

      if (g > r * 1.12 && g > b * 1.08) {
        characters = greenChars;
      } else if (r > 190 && g > 115 && b < 125) {
        characters = yellowChars;
      } else if (r > 145 && b > 90 && r > g * 1.08) {
        characters = pinkChars;
      } else if (r < 115 && g < 100 && b < 100) {
        characters = darkChars;
      }

      const character = characters[
        Math.floor(Math.random() * characters.length)
      ];

      const variation = Math.random() * 18 - 9;

      const red = Math.max(0, Math.min(255, r + variation));
      const green = Math.max(0, Math.min(255, g + variation));
      const blue = Math.max(0, Math.min(255, b + variation));

      a.fillStyle = `rgba(${red},${green},${blue},${alpha / 255})`;
      a.fillText(character, x, y);
    }
  }

  return result;
}

// Create the bouquet immediately. No image loading needed.
artwork = createBouquet();
startButton.disabled = false;

// ------------------------------------------------
// RESIZE CANVAS
// ------------------------------------------------

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);

  W = window.innerWidth;
  H = window.innerHeight;

  canvas.width = W * DPR;
  canvas.height = H * DPR;

  canvas.style.width = W + "px";
  canvas.style.height = H + "px";

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  stars = Array.from({ length: 100 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    radius: Math.random() * 1.4 + .3,
    alpha: Math.random() * .6 + .15,
    phase: Math.random() * 6
  }));
}

// ------------------------------------------------
// STARS
// ------------------------------------------------

function drawStars(time) {
  for (const star of stars) {
    const flicker =
      .5 + .5 * Math.sin(time * .001 + star.phase);

    ctx.fillStyle =
      `rgba(255,235,245,${star.alpha * flicker})`;

    ctx.beginPath();
    ctx.arc(
      star.x,
      star.y,
      star.radius,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}

// ------------------------------------------------
// DISPLAY BOUQUET
// ------------------------------------------------

function animate(time) {
  ctx.clearRect(0, 0, W, H);
  drawStars(time);

  if (startedAt && artwork) {
    const elapsed = time - startedAt;

    const reveal = Math.min(1, elapsed / 1200);

    const scale = Math.min(
      W * .88 / artwork.width,
      H * .76 / artwork.height
    );

    const drawW = artwork.width * scale;
    const drawH = artwork.height * scale;

    // Gentle turning motion.
    const angle = Math.sin(time * .00045) * .035;

    // Very slight floating motion.
    const floatY = Math.sin(time * .0012) * 5;

    ctx.save();

    ctx.translate(W / 2, H * .48 + floatY);
    ctx.rotate(angle);

    ctx.beginPath();
    ctx.rect(
      -drawW / 2,
      -drawH / 2,
      drawW,
      drawH * reveal
    );
    ctx.clip();

    ctx.drawImage(
      artwork,
      -drawW / 2,
      -drawH / 2,
      drawW,
      drawH
    );

    ctx.restore();

    if (elapsed > 1700) {
      message.classList.add("show");
    }
  }

  requestAnimationFrame(animate);
}

// ------------------------------------------------
// COUNTDOWN
// ------------------------------------------------

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function showNumber(number) {
  countdown.textContent = number;
  countdown.classList.remove("pop");

  void countdown.offsetWidth;
  countdown.classList.add("pop");

  await wait(650);
}

async function startExperience() {
  if (!artwork) return;

  startButton.disabled = true;

  intro.classList.add("hide");
  message.classList.remove("show");
  controls.classList.add("show");
  canvas.classList.add("show");

  await wait(400);

  await showNumber("3");
  await showNumber("2");
  await showNumber("1");

  startedAt = performance.now();
  startButton.disabled = false;
}

startButton.addEventListener("click", startExperience);

// ------------------------------------------------
// REPLAY
// ------------------------------------------------

replayButton.addEventListener("click", () => {
  startedAt = 0;

  message.classList.remove("show");
  intro.classList.remove("hide");
  controls.classList.remove("show");
  canvas.classList.remove("show");

  countdown.textContent = "";
});

// ------------------------------------------------
// MUSIC
// ------------------------------------------------

function playNote(frequency) {
  if (!audioContext || !musicOn) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;

  gain.gain.setValueAtTime(.0001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    .035,
    audioContext.currentTime + .1
  );
  gain.gain.exponentialRampToValueAtTime(
    .0001,
    audioContext.currentTime + 1.5
  );

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + 1.6);
}

musicButton.addEventListener("click", async () => {
  if (!audioContext) {
    audioContext = new (
      window.AudioContext || window.webkitAudioContext
    )();
  }

  await audioContext.resume();

  musicOn = !musicOn;

  if (musicOn) {
    musicButton.textContent = "♫ Pause music";

    const notes = [
      523.25, 659.25, 783.99, 659.25,
      587.33, 698.46, 880, 783.99
    ];

    let index = 0;
    playNote(notes[index]);

    musicTimer = setInterval(() => {
      if (!musicOn) return;

      index = (index + 1) % notes.length;
      playNote(notes[index]);
    }, 650);
  } else {
    clearInterval(musicTimer);
    musicButton.textContent = "♫ Play music";
  }
});

// ------------------------------------------------
// START
// ------------------------------------------------

resize();
window.addEventListener("resize", resize);
requestAnimationFrame(animate);
