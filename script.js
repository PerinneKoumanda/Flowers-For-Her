
const canvas = document.getElementById("bouquet");
const ctx = canvas.getContext("2d");

const intro = document.getElementById("intro");
const countdown = document.getElementById("countdown");
const message = document.getElementById("message");
const controls = document.getElementById("controls");

const startButton = document.getElementById("startButton");
const replayButton = document.getElementById("replayButton");
const musicButton = document.getElementById("musicButton");

const ART_W = 900;
const ART_H = 900;

let W = 0;
let H = 0;
let DPR = 1;
let startedAt = 0;
let artwork = null;
let stars = [];

let audioContext = null;
let musicTimer = null;
let musicOn = false;

// --------------------------------------------------
// 1. DRAW THE BOTANICAL BOUQUET
// --------------------------------------------------

function drawBotanicalBouquet() {
  const art = document.createElement("canvas");
  art.width = ART_W;
  art.height = ART_H;

  const c = art.getContext("2d");

  function branch(points, color = "#276c3d", width = 8) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    c.bezierCurveTo(
      points[2], points[3],
      points[4], points[5],
      points[6], points[7]
    );
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = "round";
    c.stroke();
  }

  // Main branching stems.
  branch([450, 760, 390, 570, 280, 360, 190, 175], "#277c45", 10);
  branch([450, 760, 460, 550, 465, 300, 460, 125], "#287e43", 11);
  branch([455, 760, 530, 560, 650, 380, 710, 225], "#216f3e", 10);
  branch([450, 760, 390, 610, 350, 480, 340, 325], "#2c8b4d", 7);
  branch([455, 760, 520, 620, 590, 510, 610, 385], "#287b43", 7);
  branch([450, 760, 345, 650, 220, 570, 135, 455], "#267943", 7);
  branch([455, 760, 560, 650, 680, 570, 785, 470], "#277b42", 7);

  // Leaf drawing with natural pointed ends and veins.
  function leaf(x, y, length, angle, color = "#278447") {
    c.save();
    c.translate(x, y);
    c.rotate(angle);

    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(
      length * .25, -length * .42,
      length * .75, -length * .52,
      length, 0
    );
    c.bezierCurveTo(
      length * .75, length * .42,
      length * .25, length * .30,
      0, 0
    );

    c.fillStyle = color;
    c.fill();

    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(length * .5, 0, length * .92, 0);
    c.strokeStyle = "rgba(174,215,139,.65)";
    c.lineWidth = 2;
    c.stroke();

    c.restore();
  }

  // Leaves attached to different branches.
  leaf(320, 515, 155, -2.5, "#287c43");
  leaf(390, 590, 170, -0.5, "#25834a");
  leaf(470, 495, 145, -1.0, "#348f4c");
  leaf(520, 570, 155, -0.35, "#267a40");
  leaf(270, 405, 120, -2.3, "#328d4c");
  leaf(590, 425, 135, -0.45, "#2c8747");
  leaf(340, 660, 105, -2.7, "#267440");
  leaf(555, 680, 125, -0.35, "#31874a");
  leaf(215, 555, 105, -2.7, "#287b42");
  leaf(675, 580, 115, -0.3, "#277a43");
  leaf(410, 350, 95, -2.1, "#328c4c");
  leaf(505, 320, 100, -0.8, "#278044");

  // Fine branches for filler flowers.
  branch([300, 620, 245, 535, 205, 450, 175, 370], "#438b51", 4);
  branch([550, 650, 620, 570, 690, 480, 750, 380], "#438b51", 4);
  branch([420, 650, 390, 550, 390, 470, 400, 420], "#438b51", 4);

  // Small natural leaves on filler branches.
  leaf(235, 505, 62, -2.3, "#469456");
  leaf(675, 500, 65, -.5, "#438c50");
  leaf(390, 535, 65, -2.1, "#3e8c50");

  // ------------------------------------------------
  // SUNFLOWERS
  // ------------------------------------------------

  function sunflower(cx, cy, size, rotation = 0) {
    c.save();
    c.translate(cx, cy);
    c.rotate(rotation);

    const petalColors = [
      "#ffda46", "#f5b72c", "#ffe36a",
      "#f9c536", "#f4a91e", "#ffdf59"
    ];

    // Three layers of overlapping petals.
    for (let layer = 0; layer < 3; layer++) {
      const count = 25;
      const offset = layer * Math.PI / 25;

      for (let i = 0; i < count; i++) {
        const angle = i * Math.PI * 2 / count + offset;

        c.save();
        c.rotate(angle);

        c.beginPath();
        c.ellipse(
          0,
          -size * (.66 + layer * .12),
          size * .17,
          size * (.47 + layer * .035),
          0,
          0,
          Math.PI * 2
        );

        c.fillStyle = petalColors[
          (i + layer * 2) % petalColors.length
        ];
        c.fill();

        c.restore();
      }
    }

    // Dark textured seed centre.
    c.beginPath();
    c.arc(0, 0, size * .47, 0, Math.PI * 2);
    c.fillStyle = "#57351f";
    c.fill();

    c.beginPath();
    c.arc(0, 0, size * .39, 0, Math.PI * 2);
    c.fillStyle = "#754622";
    c.fill();

    for (let i = 0; i < 85; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * size * .34;

      c.beginPath();
      c.arc(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        size * .018,
        0,
        Math.PI * 2
      );
      c.fillStyle = i % 2 ? "#bd8246" : "#302015";
      c.fill();
    }

    c.restore();
  }

  sunflower(190, 190, 78, -.12);
  sunflower(455, 135, 83, .08);
  sunflower(710, 245, 72, .2);

  // ------------------------------------------------
  // TULIPS
  // ------------------------------------------------

  function tulip(cx, cy, size, color, rotation = 0) {
    c.save();
    c.translate(cx, cy);
    c.rotate(rotation);

    // Outer cup petals.
    c.beginPath();
    c.moveTo(-size * .65, size * .45);
    c.bezierCurveTo(
      -size * .85, size * .05,
      -size * .76, -size * .72,
      -size * .30, -size * .62
    );
    c.bezierCurveTo(
      -size * .12, -size * .58,
      -size * .08, -size * .25,
      0, -size * .16
    );
    c.bezierCurveTo(
      size * .10, -size * .82,
      size * .67, -size * .72,
      size * .75, -size * .25
    );
    c.bezierCurveTo(
      size * .87, size * .12,
      size * .66, size * .42,
      size * .65, size * .48
    );
    c.bezierCurveTo(
      size * .25, size * .72,
      -size * .25, size * .72,
      -size * .65, size * .45
    );
    c.closePath();

    c.fillStyle = color;
    c.fill();

    // Central petal, giving the flower depth.
    c.beginPath();
    c.moveTo(-size * .28, size * .43);
    c.bezierCurveTo(
      -size * .18, size * .05,
      -size * .20, -size * .60,
      size * .04, -size * .66
    );
    c.bezierCurveTo(
      size * .30, -size * .55,
      size * .32, size * .15,
      size * .28, size * .45
    );
    c.closePath();

    c.fillStyle = "rgba(255,225,236,.48)";
    c.fill();

    // Soft darker edge.
    c.strokeStyle = "rgba(130,35,75,.25)";
    c.lineWidth = 2;
    c.stroke();

    c.restore();
  }

  tulip(110, 370, 77, "#e979a5", -.18);
  tulip(330, 325, 86, "#f3a5c2", .12);
  tulip(575, 390, 80, "#d94c80", .15);
  tulip(795, 405, 72, "#f2a1bd", -.15);
  tulip(255, 435, 62, "#e75e91", .20);
  tulip(690, 475, 66, "#ee8bac", -.12);

  // ------------------------------------------------
  // SMALL FILLER FLOWERS AND SPRIGS
  // ------------------------------------------------

  function tinyFlower(x, y, radius, color) {
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5;

      c.beginPath();
      c.ellipse(
        x + Math.cos(angle) * radius,
        y + Math.sin(angle) * radius,
        radius * .65,
        radius * .4,
        angle,
        0,
        Math.PI * 2
      );

      c.fillStyle = color;
      c.fill();
    }

    c.beginPath();
    c.arc(x, y, radius * .3, 0, Math.PI * 2);
    c.fillStyle = "#f6d56a";
    c.fill();
  }

  // Small filler flowers around the main heads.
  for (let i = 0; i < 24; i++) {
    const x = 145 + Math.random() * 610;
    const y = 320 + Math.random() * 210;

    if (Math.random() > .35) {
      tinyFlower(
        x,
        y,
        5 + Math.random() * 5,
        Math.random() > .5 ? "#f6d6e2" : "#fff0d0"
      );
    }
  }

  // Tiny branching sprays.
  function spray(x, y, direction) {
    c.strokeStyle = "#7eaa68";
    c.lineWidth = 2;

    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(
      x + direction * 25,
      y - 30,
      x + direction * 45,
      y - 75
    );
    c.stroke();

    for (let i = 0; i < 5; i++) {
      const px = x + direction * (12 + i * 7);
      const py = y - 18 - i * 12;

      tinyFlower(px, py, 5, "#f8d9e5");
    }
  }

  spray(240, 470, -1);
  spray(640, 490, 1);
  spray(390, 440, -1);

  // ------------------------------------------------
  // WRAPPER AND RIBBON
  // ------------------------------------------------

  c.beginPath();
  c.moveTo(160, 530);
  c.quadraticCurveTo(450, 600, 740, 530);
  c.lineTo(510, 855);
  c.quadraticCurveTo(450, 885, 390, 855);
  c.closePath();

  c.fillStyle = "#d88ca9";
  c.fill();

  // Folded front of wrapper.
  c.beginPath();
  c.moveTo(160, 530);
  c.quadraticCurveTo(450, 600, 740, 530);
  c.lineTo(450, 700);
  c.closePath();

  c.fillStyle = "#f0bfd0";
  c.fill();

  // Wrapper edge.
  c.strokeStyle = "#f6d4e0";
  c.lineWidth = 5;
  c.stroke();

  // Ribbon knot.
  c.beginPath();
  c.ellipse(450, 700, 30, 20, 0, 0, Math.PI * 2);
  c.fillStyle = "#f8dbe5";
  c.fill();

  c.beginPath();
  c.moveTo(430, 700);
  c.bezierCurveTo(370, 680, 325, 715, 340, 755);
  c.bezierCurveTo(380, 760, 420, 730, 450, 710);
  c.fillStyle = "#f3c2d3";
  c.fill();

  c.beginPath();
  c.moveTo(470, 700);
  c.bezierCurveTo(530, 680, 575, 715, 560, 755);
  c.bezierCurveTo(520, 760, 480, 730, 450, 710);
  c.fillStyle = "#f3c2d3";
  c.fill();

  return art;
}

// --------------------------------------------------
// 2. CONVERT THE REALISTIC BOUQUET TO ASCII ART
// --------------------------------------------------

function convertToCharacters(source) {
  const output = document.createElement("canvas");
  output.width = ART_W;
  output.height = ART_H;

  const c = output.getContext("2d", {
    willReadFrequently: true
  });

  const pixels = source.getContext("2d").getImageData(
    0, 0, ART_W, ART_H
  ).data;

  const glyphSets = {
    light: ".,:;+'",
    medium: "*+x=~",
    dense: "%#@&",
    green: "/\\|+*",
    dark: ".:;*+"
  };

  function pick(set) {
    return set[Math.floor(Math.random() * set.length)];
  }

  const cellX = 6;
  const cellY = 8;

  c.font = "bold 8px monospace";
  c.textAlign = "center";
  c.textBaseline = "middle";

  for (let y = 3; y < ART_H; y += cellY) {
    for (let x = 3; x < ART_W; x += cellX) {
      const i = (y * ART_W + x) * 4;

      const alpha = pixels[i + 3];
      if (alpha < 30) continue;

      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];

      let glyphSet = glyphSets.medium;

      if (g > r * 1.12 && g > b * 1.1) {
        glyphSet = glyphSets.green;
      } else if (r < 115 && g < 100) {
        glyphSet = glyphSets.dark;
      } else if (r > 220 && g > 190 && b > 180) {
        glyphSet = glyphSets.light;
      } else if (r > 180 || g > 150) {
        glyphSet = glyphSets.dense;
      }

      const glyph = pick(glyphSet);
      const variation = Math.random() * 20 - 10;

      c.fillStyle = `rgba(
        ${Math.max(0, Math.min(255, r + variation))},
        ${Math.max(0, Math.min(255, g + variation))},
        ${Math.max(0, Math.min(255, b + variation))},
        ${.9 + Math.random() * .1}
      )`;

      c.fillText(glyph, x, y);
    }
  }

  return output;
}

// --------------------------------------------------
// 3. STARS AND RESIZING
// --------------------------------------------------

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;

  canvas.width = W * DPR;
  canvas.height = H * DPR;

  canvas.style.width = W + "px";
  canvas.style.height = H + "px";

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  stars = Array.from({ length: 90 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    size: Math.random() * 1.5 + .3,
    alpha: Math.random() * .45 + .1,
    phase: Math.random() * 6
  }));
}

function drawStars(time) {
  for (const s of stars) {
    const flicker = .5 + .5 * Math.sin(time * .001 + s.phase);

    ctx.fillStyle = `rgba(255,225,240,${s.alpha * flicker})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --------------------------------------------------
// 4. ANIMATE THE COMPLETE CHARACTER BOUQUET
// --------------------------------------------------

function animate(time) {
  ctx.clearRect(0, 0, W, H);
  drawStars(time);

  if (startedAt && artwork) {
    const elapsed = time - startedAt;
    const reveal = Math.min(1, elapsed / 1000);

    const scale = Math.min(
      W * .96 / ART_W,
      H * .78 / ART_H
    );

    const drawW = ART_W * scale;
    const drawH = ART_H * scale;

    // Entire bouquet turns gently.
    const angle = Math.sin(time * .00035) * .09;

    ctx.save();
    ctx.translate(W / 2, H * .43);
    ctx.rotate(angle);

    ctx.beginPath();
    ctx.rect(
      -drawW / 2 - 5,
      -drawH / 2 - 5,
      drawW + 10,
      (drawH + 10) * reveal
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

    if (elapsed > 1800) {
      message.classList.add("show");
    }
  }

  requestAnimationFrame(animate);
}

// --------------------------------------------------
// 5. COUNTDOWN AND OPENING
// --------------------------------------------------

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

// --------------------------------------------------
// 6. REPLAY
// --------------------------------------------------

replayButton.addEventListener("click", () => {
  startedAt = 0;
  message.classList.remove("show");
  intro.classList.remove("hide");
  controls.classList.remove("show");
  canvas.classList.remove("show");
  countdown.textContent = "";
});

// --------------------------------------------------
// 7. ORIGINAL AMBIENT MUSIC
// --------------------------------------------------

function playNote(frequency) {
  if (!audioContext || !musicOn) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;

  gain.gain.setValueAtTime(.0001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    .04, audioContext.currentTime + .1
  );
  gain.gain.exponentialRampToValueAtTime(
    .0001, audioContext.currentTime + 1.5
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

    let i = 0;
    playNote(notes[i]);

    musicTimer = setInterval(() => {
      if (!musicOn) return;
      i = (i + 1) % notes.length;
      playNote(notes[i]);
    }, 650);
  } else {
    clearInterval(musicTimer);
    musicButton.textContent = "♫ Play music";
  }
});

// --------------------------------------------------
// 8. INITIALIZE
// --------------------------------------------------

resize();

const realisticBouquet = drawBotanicalBouquet();
artwork = convertToCharacters(realisticBouquet);

window.addEventListener("resize", resize);

requestAnimationFrame(animate);
