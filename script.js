
* {
  box-sizing: border-box;
}

html, body {
  margin: 0;
  width: 100%;
  min-height: 100%;
  background: #030305;
  color: #fff;
  font-family: Georgia, "Times New Roman", serif;
  overflow: hidden;
}

.scene {
  position: relative;
  width: 100vw;
  height: 100svh;
  min-height: 600px;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 50% 48%, #17101b 0%, #09070d 38%, #030305 78%);
}

.intro {
  position: absolute;
  z-index: 5;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px;
  transition: opacity .5s ease, transform .5s ease;
}

.intro.hide {
  opacity: 0;
  transform: translateY(-18px);
  pointer-events: none;
}

.eyebrow {
  color: #d9a9bf;
  font: 10px/1.5 Arial, sans-serif;
  letter-spacing: 5px;
  margin-bottom: 20px;
}

.intro h1 {
  font-size: clamp(38px, 7vw, 72px);
  line-height: 1.08;
  font-weight: 400;
  margin: 0 0 34px;
}

button {
  cursor: pointer;
  border: 1px solid rgba(244, 195, 218, .55);
  background: rgba(255, 255, 255, .04);
  color: #f8dce9;
  border-radius: 40px;
  padding: 13px 23px;
  font: 13px Arial, sans-serif;
  letter-spacing: 1px;
  transition: background .2s, transform .2s;
}

button:hover {
  background: rgba(255, 255, 255, .12);
  transform: translateY(-2px);
}

button span {
  margin-left: 8px;
  color: #ff9fc7;
}

#bouquet {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  opacity: 0;
  transition: opacity .35s ease;
}

#bouquet.show {
  opacity: 1;
}

.countdown {
  position: absolute;
  z-index: 4;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: clamp(70px, 15vw, 150px);
  color: #f5c5d9;
  font-style: italic;
  opacity: 0;
  pointer-events: none;
}

.countdown.pop {
  animation: countPop .65s ease both;
}

@keyframes countPop {
  0% { opacity: 0; transform: scale(.65); }
  25% { opacity: 1; transform: scale(1.08); }
  75% { opacity: 1; transform: scale(1); }
  100% { opacity: 0; transform: scale(1.2); }
}

.message {
  position: absolute;
  z-index: 3;
  left: 20px;
  right: 20px;
  bottom: 8%;
  text-align: center;
  opacity: 0;
  transform: translateY(12px);
  transition: opacity 1s ease, transform 1s ease;
  pointer-events: none;
}

.message.show {
  opacity: 1;
  transform: translateY(0);
}

.message p {
  margin: 0 0 10px;
  color: #f5dce7;
  font-size: clamp(16px, 2.5vw, 23px);
  font-style: italic;
}

.message span {
  color: #dca5bc;
  font-size: 14px;
}

.controls {
  position: absolute;
  z-index: 6;
  right: 18px;
  top: 18px;
  display: flex;
  gap: 8px;
  opacity: 0;
  transition: opacity .5s ease;
}

.controls.show {
  opacity: 1;
}

.controls button {
  padding: 9px 13px;
  font-size: 11px;
  letter-spacing: .4px;
}

.signature {
  position: absolute;
  bottom: 17px;
  left: 0;
  right: 0;
  text-align: center;
  color: rgba(220, 185, 202, .35);
  font: 9px Arial, sans-serif;
  letter-spacing: 4px;
}

@media (max-width: 600px) {
  .scene {
    min-height: 500px;
  }

  .controls {
    top: 12px;
    right: 12px;
  }

  .message {
    bottom: 7%;
  }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
  }
}
