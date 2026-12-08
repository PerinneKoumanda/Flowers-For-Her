
const canvas = document.getElementById("bouquet");
const ctx = canvas.getContext("2d");

const intro = document.getElementById("intro");
const countdown = document.getElementById("countdown");
const message = document.getElementById("message");
const controls = document.getElementById("controls");

const startButton = document.getElementById("startButton");
const replayButton = document.getElementById("replayButton");
const musicButton = document.getElementById("musicButton");

let screenW = 0;
let screenH = 0;
let pixelRatio = 1;
let startTime = 0;
let audioContext = null;
let musicTimer = null;
let musicOn = false;

const art = document.createElement("canvas");
art.width = 760;
art.height = 760;

const artCtx = art.getContext("2d", {
  willReadFrequently: true
});

// --------------------------------------------------
// 1. BUILD THE BOUQUET SHAPES
// --------------------------------------------------

function makeBouquetMask() {
  const c = artCtx;

  c.clearRect(0, 0, 760, 760);

  function fillShape(color, draw) {
    c.fillStyle = color;
    c.beginPath();
    draw(c);
    c.fill();
  }

  // Stems behind the flowers.
  fillShape("#267b45", p => {
    p.moveTo(340, 590);
    p.quadraticCurveTo(270, 380, 190, 220);
    p.lineTo(204, 215);
    p.quadraticCurveTo(315, 420, 370, 590);
  });

  fillShape("#27844a", p => {
    p.moveTo(365, 590);
    p.quadraticCurveTo(365, 360, 375, 150);
    p.lineTo(389, 150);
    p.quadraticCurveTo(400, 390, 385, 590);
  });

  fillShape("#216f40", p => {
    p.moveTo(390, 590);
    p.quadraticCurveTo(475, 390, 565, 235);
    p.lineTo(580, 245);
    p.quadraticCurveTo(480, 455, 405, 600);
  });

  fillShape("#267b45", p => {
    p.moveTo(380, 580);
    p.quadraticCurveTo(480, 400, 475, 300);
    p.lineTo(488, 300);
    p.quadraticCurveTo(510, 455, 395, 610);
  });

  // Large leaves.
  function leaf(x, y, angle, length, color) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(
      length * .35, -length * .45,
      length * .9, -length * .35,
      length, 0
    );
    c.bezierCurveTo(
      length * .7, length * .35,
      length * .25, length * .25,
      0, 0
    );
    c.fill();

    c.strokeStyle = "#80b875";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(length * .85, 0);
    c.stroke();
    c.restore();
  }

  leaf(345, 490, -2.6, 175, "#23834b");
  leaf(380, 500, -.35, 190, "#1d7041");
  leaf(405, 420, -.65, 145, "#319754");
  leaf(325, 425, -2.0, 130, "#319754");
  leaf(380, 550, -.8, 105, "#267b45");

  // Individual petals create overlapping, natural flower heads.
  function flower(cx, cy, radius, petalLength, petalWidth, colors, centerColor) {
    const numberOfPetals = 28;

    for (let layer = 0; layer < 2; layer++) {
      for (let i = 0; i < numberOfPetals; i++) {
        const angle =
          (Math.PI * 2 * i / numberOfPetals) +
          (layer * .10);

        const distance = radius * .65 + layer * 5;

        c.save();
        c.translate(
          cx + Math.cos(angle) * distance,
          cy + Math.sin(angle) * distance
        );
        c.rotate(angle);

        c.fillStyle = colors[
          (i + layer * 3) % colors.length
        ];

        c.beginPath();
        c.ellipse(
          0,
          -petalLength * .42,
          petalWidth,
          petalLength * .68,
          0,
          0,
          Math.PI * 2
        );
        c.fill();
        c.restore();
      }
    }

    // Flower centre.
    c.fillStyle = centerColor;
    c.beginPath();
    c.arc(cx, cy, radius, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = "rgba(255,220,150,.25)";
    c.beginPath();
    c.arc(cx - radius * .2, cy - radius * .2, radius * .55, 0, Math.PI * 2);
    c.fill();
  }

  // Warm flowers on the left.
  flower(
    190, 195, 43, 68, 23,
    ["#ffcf35", "#f8b72a", "#ffe15b", "#f6a928"],
    "#68401f"
  );

  flower(
    300, 125, 38, 65, 22,
    ["#f6c1d3", "#f18eaf", "#ffdae5", "#e96c9b"],
    "#a94f72"
  );

  // Pink and red flowers in the middle and right.
  flower(
    405, 205, 42, 72, 24,
    ["#ed5b88", "#f58eae", "#ffb6cb", "#d94276"],
    "#803b50"
  );

  flower(
    555, 185, 43, 75, 24,
    ["#f6a5c2", "#e96d9d", "#ffcedd", "#e95b8d"],
    "#a24a68"
  );

  flower(
    475, 105, 34, 61, 20,
    ["#ffd14a", "#f8ae37", "#ffe16d", "#f0a22d"],
    "#66401e"
  );

  // Smaller flowers fill the gaps and connect the bouquet.
  flower(
    100, 285, 24, 45, 16,
    ["#e86c9c", "#ffb2cc", "#f48caf"],
    "#8d405f"
  );

  flower(
    640, 290, 26, 48, 16,
    ["#ffb7cd", "#e96895", "#f58caf"],
    "#8b405d"
  );

  flower(
    340, 300, 23, 43, 15,
    ["#f7b1c9", "#e96c9b", "#ffd2df"],
    "#8b405d"
  );

  // Tiny buds.
  fillShape("#e98caf", p => {
    p.arc(130, 130, 18, 0, Math.PI * 2);
  });

  fillShape("#f2a5bd", p => {
    p.arc(610, 105, 20, 0, Math.PI * 2);
  });

  // The bouquet wrapper: a tapered cone, not a flower pot.
  fillShape("#d987a9", p => {
    p.moveTo(150, 440);
    p.quadraticCurveTo(380, 490, 630, 440);
    p.lineTo(445, 735);
    p.quadraticCurveTo(390, 755, 335, 735);
    p.closePath();
  });

  fillShape("#f2c0d1", p => {
    p.moveTo(150, 440);
    p.quadraticCurveTo(380, 490, 630, 440);
    p.lineTo(400, 570);
    p.closePath();
  });

  // Ribbon.
  c.strokeStyle = "#f7d3df";
  c.lineWidth = 12;
  c.beginPath();
  c.moveTo(310, 555);
  c.quadraticCurveTo(390, 590, 470, 555);
  c.stroke();

  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(390, 565);
  c.bezierCurveTo(320, 600, 300, 650, 270, 630);
  c.bezierCurveTo(260, 600, 325, 575, 390, 565);
  c.stroke();

  c.beginPath();
  c.moveTo(390, 565);
  c.bezierCurveTo(465, 605, 490, 650, 520, 625);
  c.bezierCurveTo(525, 595, 450, 570, 390, 565);
  c.stroke();
}

// --------------------------------------------------
// 2. TURN THE SHAPES INTO DENSE CHARACTER ART
// --------------------------------------------------

function makeCharacterArt() {
  const c = artCtx;
  const pixels = c.getImageData(0, 0, 760, 760).data;

  const output = document.createElement("canvas");
  output.width = 760;
  output.height = 760;

  const out = output.getContext("2d");

  const characters = {
    yellow: "＊✳✻✼+*·",
    orange: "✺✻✳*+·",
    pink: "✿❀✽＊+·",
    red: "✿❀✾*+·",
    green: "❧♣⁕✣+·",
    darkgreen: "♣❧▪▫+·",
    brown: "▪▫•○·:*",
    white: "＊+·°｡"
  };

  function chooseGlyph(set) {
    return set[Math.floor(Math.random() * set.length)];
  }

  // Small spacing gives the dense, text-based appearance.
  const horizontalGap = 6;
  const verticalGap = 7;

  out.textAlign = "center";
  out.textBaseline = "middle";
  out.font = "7px monospace";

  for (let y = 3; y < 757; y += verticalGap) {
    for (let x = 3; x < 757; x += horizontalGap) {
      const index = (y * 760 + x) * 4;

      const r = pixels[index];
      const g = pixels[index + 1];
      const b = pixels[index + 2];
      const alpha = pixels[index + 3];

      if (alpha < 100) continue;

      let set = characters.green;

      if (r > 190 && g > 130 && b < 150) {
        set = characters.yellow;
      } else if (r > 180 && g < 130 && b < 180) {
        set = characters.red;
      } else if (r > 180 && g > 100 && b > 120) {
        set = characters.pink;
      } else if (r < 120 && g < 100) {
        set = characters.brown;
      } else if (r < 80 && g > 80) {
        set = characters.darkgreen;
      }

      const brightness = .82 + Math.random() * .18;

      out.fillStyle = `rgba(${r},${g},${b},${brightness})`;
      out.fillText(chooseGlyph(set), x, y);
    }
  }

  return output;
}

// --------------------------------------------------
// 3. SCREEN SIZE AND BACKGROUND STARS
// --------------------------------------------------

let characterArt;
let stars = [];

function resize() {
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  screenW = window.innerWidth;
  screenH = window.innerHeight;

  canvas.width = screenW * pixelRatio;
  canvas.height = screenH * pixelRatio;

  canvas.style.width = screenW + "px";
  canvas.style.height = screenH + "px";

  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  stars = Array.from({ length: 85 }, () => ({
    x: Math.random() * screenW,
    y: Math.random() * screenH,
    radius: Math.random() * 1.3 + .3,
    opacity: Math.random() * .5 + .15,
    phase: Math.random() * Math.PI * 2
  }));
}

function drawStars(time) {
  for (const star of stars) {
    const twinkle =
      .5 + .5 * Math.sin(time * .0015 + star.phase);

    ctx.fillStyle =
      `rgba(255,225,240,${star.opacity * twinkle})`;

    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --------------------------------------------------
// 4. DRAW THE WHOLE BOUQUET AS ONE OBJECT
// --------------------------------------------------

function animate(time) {
  ctx.clearRect(0, 0, screenW, screenH);

  drawStars(time);

  if (startTime && characterArt) {
    const elapsed = time - startTime;

    // Fast reveal: 1.2 seconds.
    const reveal = Math.min(1, elapsed / 1200);

    // Size adapts to phones and computers.
    const scale = Math.min(
      screenW * .94 / 760,
      screenH * .78 / 760
    );

    const drawWidth = 760 * scale;
    const drawHeight = 760 * scale;

    // Gentle whole-bouquet rotation.
    const angle = Math.sin(time * .00045) * .18;
    const squeeze = Math.cos(angle);

    ctx.save();

    ctx.translate(screenW / 2, screenH * .43);

    // Slight perspective effect as the bouquet turns.
    ctx.transform(
      squeeze,
      0,
      Math.sin(angle) * .10,
      1,
      0,
      0
    );

    // Reveal the bouquet from top to bottom.
    ctx.beginPath();
    ctx.rect(
      -drawWidth / 2 - 20,
      -drawHeight / 2 - 20,
      drawWidth + 40,
      (drawHeight + 40) * reveal
    );
    ctx.clip();

    ctx.globalAlpha = Math.min(1, reveal * 1.8);

    ctx.drawImage(
      characterArt,
      -drawWidth / 2,
      -drawHeight / 2,
      drawWidth,
      drawHeight
    );

    ctx.restore();

    if (elapsed > 2300) {
      message.classList.add("show");
    }
  }

  requestAnimationFrame(animate);
}

// --------------------------------------------------
// 5. OPENING AND COUNTDOWN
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

  await wait(500);

  await showNumber("3");
  await showNumber("2");
  await showNumber("1");

  startTime = performance.now();

  startButton.disabled = false;
}

startButton.addEventListener("click", startExperience);

// --------------------------------------------------
// 6. REPLAY
// --------------------------------------------------

replayButton.addEventListener("click", () => {
  startTime = 0;

  message.classList.remove("show");
  intro.classList.remove("hide");
  controls.classList.remove("show");
  canvas.classList.remove("show");

  countdown.textContent = "";
});

// --------------------------------------------------
// 7. ORIGINAL SOFT BACKGROUND MUSIC
// --------------------------------------------------

function playNote(frequency) {
  if (!audioContext || !musicOn) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;

  gain.gain.setValueAtTime(.0001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    .045,
    audioContext.currentTime + .12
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
      523.25, 659.25, 783.99,
      659.25, 587.33, 698.46,
      880, 783.99
    ];

    let noteIndex = 0;

    playNote(notes[noteIndex]);

    musicTimer = setInterval(() => {
      if (!musicOn) return;

      noteIndex = (noteIndex + 1) % notes.length;
      playNote(notes[noteIndex]);
    }, 650);
  } else {
    clearInterval(musicTimer);
    musicButton.textContent = "♫ Play music";
  }
});

// --------------------------------------------------
// 8. START THE PAGE
// --------------------------------------------------

makeBouquetMask();
characterArt = makeCharacterArt();

resize();

window.addEventListener("resize", resize);

requestAnimationFrame(animate);
