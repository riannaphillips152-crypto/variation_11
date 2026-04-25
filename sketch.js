let mic;
let fft;
let isStarted = false;
let time = 0;

// THE PALETTE: Electric Lime, Ultraviolet, and Black for the Void
const COLORS = [
  '#32CD32', // 0: Electric Lime (Horizontal Weft)
  '#BF00FF', // 1: Ultraviolet (Vertical Warp)
  '#000000'  // 2: Black (Seamless Void Glitch)
];

function setup() {
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.id('chromaWeave-canvas');
  
  colorMode(HSB, 360, 100, 100, 1);
  rectMode(CENTER); 
  noFill(); 
  
  mic = new p5.AudioIn();
  fft = new p5.FFT(0.8, 64); 
  fft.setInput(mic);
}

function draw() {
  background(0); 

  drawNavigation();

  if (!isStarted) {
    drawSyncPrompt(); 
    return;
  }

  fft.analyze();
  let vol = mic.getLevel();
  let bass = fft.getEnergy("bass");
  let treble = fft.getEnergy("treble"); 

  let cols = 20; 
  let rows = 20;
  let w = width / cols;
  let h = height / rows;

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      push();
      translate(i * w + w / 2, j * h + h / 2);
      
      let noiseVal = noise(i * 0.08, j * 0.08, time);
      let isWarp = (i + j) % 2 === 0;
      
      let baseRotation = isWarp ? HALF_PI : 0; 
      let angleOffset = map(noiseVal, 0, 1, -PI/16, PI/16);
      rotate(baseRotation + angleOffset);

      // Shared dimensions for both threads cells and glitches
      let cellSize = map(bass, 0, 255, w * 8, w * 15);
      let morph = map(treble, 0, 255, w * 0.6, w * 1.2);
      let currentWeight = max(3.0, vol * 20);
      
      // --- RHYTHMIC FLICKER LOGIC ---
      let glitchStep = floor(time * 8); 
      let glitchVal = noise(i * 50, j * 50, glitchStep); 
      let isGlitch = glitchVal > 0.88; 
      
      if (isGlitch) {
        // GLITCH MATCHING CELL SIZE
        // Using fill(0) to create a void, but keeping the shape identical
        noStroke();
        fill(COLORS[2]); 
        rect(0, 0, cellSize, morph, 30); 
      } else {
        // Main Threads
        noFill();
        let strokeCol = isWarp ? color(COLORS[1]) : color(COLORS[0]);
        strokeCol.setAlpha(0.5); 
        stroke(strokeCol);
        strokeWeight(currentWeight);
        
        if (currentWeight > 0) {
          rect(0, 0, cellSize, morph, 30); 
        }
      }
      pop();
    }
  }
  
  time += 0.004; 
}

// --- STANDARD SYNC PROMPT ---
function drawSyncPrompt() {
  push();
  stroke(255, 0.6); 
  strokeWeight(1);
  noFill();
  translate(width/2, height/2);
  circle(0, 0, 80 + sin(frameCount * 0.1) * 15);
  
  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(11);
  textStyle(BOLD);
  textFont('Inter');
  text("TOUCH TO START WEAVE", 0, 0);
  pop();
}

// --- STANDARD NAVIGATION ---
function drawNavigation() {
  push();
  textFont('Inter');
  noStroke();
  textAlign(RIGHT, TOP);
  let isOverHome = (mouseX > width - 100 && mouseX < width - 40 && mouseY > 30 && mouseY < 55);
  textSize(14);
  textStyle(BOLD);
  fill(255, isOverHome ? 255 : 180); 
  text("HOME", width - 40, 40);
  textSize(11);
  textStyle(NORMAL);
  fill(255, 100); 
  text("VARIATION 11", width - 40, 62);
  if (isOverHome) cursor(HAND); 
  pop();
}

function mousePressed() {
  if (mouseX > width - 100 && mouseX < width - 40 && mouseY > 30 && mouseY < 55) {
    window.location.href = 'https://riannaphillips152-crypto.github.io/CHROMAWEAVE/';
    return;
  }
  if (!isStarted) initAudio();
}

function touchStarted() {
  if (mouseX > width - 100 && mouseX < width - 40 && mouseY > 30 && mouseY < 55) {
    window.location.href = 'https://riannaphillips152-crypto.github.io/CHROMAWEAVE/';
    return false;
  }
  if (!isStarted) initAudio();
  return false; 
}

function initAudio() {
  userStartAudio().then(() => {
    mic.start(); 
    isStarted = true;
  });
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}