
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
// LOAD THE REAL BOUQUET PHOTO
// ------------------------------------------------

const sourceImage = new Image();

sourceImage.onload = () => {
  console.log("Bouquet image loaded successfully!");

  artwork = createASCII(sourceImage);
  startButton.disabled = false;
};

sourceImage.onerror = () => {
  console.error("Could not load bouquet-cutout.png");
};

sourceImage.src = "./bouquet-cutout.png";


// ------------------------------------------------
// CONVERT PHOTO INTO COLOURED ASCII CHARACTERS
// ------------------------------------------------

function createASCII(image) {
  const artWidth = 760;
  const artHeight = Math.round(
    artWidth * image.height / image.width
  );

  const source = document.createElement("canvas");
  source.width = artWidth;
  source.height = artHeight;

  const sourceCtx = source.getContext("2d", {
    willReadFrequently: true
  });

  sourceCtx.drawImage(image, 0, 0, artWidth, artHeight);

  const pixels = sourceCtx.getImageData(
    0, 0, artWidth, artHeight
  ).data;

  const result = document.createElement("canvas");
  result.width = artWidth;
  result.height = artHeight;

  const a = result.getContext("2d");

  const cellX = 8;
  const cellY = 10;

  a.font = "bold 10px monospace";
  a.textAlign = "center";
  a.textBaseline = "middle";

  const flowerChars = [".", ":", "+", "*", "x", "%", "#", "@"];
  const leafChars = ["/", "\\", "|", "+", "*", ":", ";"];
  const paleChars = [".", ":", "*", "+", "o"];

  for (let y = 2; y < artHeight; y += cellY) {
    for (let x = 2; x < artWidth; x += cellX) {
      const index = (y * artWidth + x) * 4;

      const alpha = pixels[index + 3];
      if (alpha < 35) continue;

      const r = pixels[index];
      const g = pixels[index + 1];
      const b = pixels[index + 2];

      let characters = flowerChars;

      // Green leaves and stems.
      if (g > r * 1.12 && g > b * 1.08) {
        characters = leafChars;
      }

      // White daisies and pale pink petals.
      else if (r > 205 && g > 175 && b > 175) {
        characters = paleChars;
      }

      // Dark sunflower centres and deep shadows.
      else if (r < 100 && g < 95 && b < 90) {
        characters = ["@", "#", "%", ":", "."];
      }

      // Yellow and orange sunflower petals.
      else if (r > 175 && g > 100 && b < 110) {
        characters = ["*", "+", "x", "%", "#"];
      }

      // Pink and red tulip petals.
      else if (r > 150 && b > 100 && r > g * 1.05) {
        characters = ["*", "+", ":", ";", "x", "%"];
      }

      const character = characters[
        Math.floor(Math.random() * characters.length)
      ];

      // Keep original colours, with a little variation.
      const variation = Math.random() * 16 - 8;

      const red = Math.max(0, Math.min(255, r + variation));
      const green = Math.max(0, Math.min(255, g + variation));
      const blue = Math.max(0, Math.min(255, b + variation));

      a.fillStyle = `rgba(${red},${green},${blue},${alpha / 255})`;
      a.fillText(character, x, y);
    }
  }

  return result;
}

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

    // Reveal in just over one second.
    const reveal = Math.min(1, elapsed / 1200);

    const scale = Math.min(
      W * .88 / artwork.width,
      H * .76 / artwork.height
    );

    const drawW = artwork.width * scale;
    const drawH = artwork.height * scale;

    // Gentle movement of the entire bouquet.
    const angle = Math.sin(time * .0003) * .025;

    ctx.save();

    ctx.translate(W / 2, H * .44);
    ctx.rotate(angle);

    // Reveal the ASCII artwork from top to bottom.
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
  if (!artwork) {
    console.error("The bouquet image has not loaded yet.");
    return;
  }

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
