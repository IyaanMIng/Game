const player = document.getElementById("player");
const game = document.getElementById("game");
const scoreEl = document.getElementById("score");
const gameOverScreen = document.getElementById("gameOverScreen");
const resetButton = document.getElementById("resetButton");

let playerY = 300;
let velocityY = 0;
const gravity = 0.1;
const jumpPower = -4;

let pipes = [];
const pipeWidth = 60;
const pipeGap = 200;
let pipeSpeed = 1.5;
let spawnInterval = 2500; // ms

let score = 0;
let gameOver = false;

// Jump
document.addEventListener("keydown", e => {
  if (e.code === "Space") jump();
});
document.addEventListener("mousedown", jump);
document.addEventListener("mousedown", e => {
  if (!isTouch) jump();
});


function jump() {
  velocityY = jumpPower;
}

// Spawn pipes
function spawnPipe() {
  const pipeTopHeight = Math.random() * 300 + 50;
  const pipeBottomHeight = 600 - pipeTopHeight - pipeGap;

  const topPipe = document.createElement("div");
  topPipe.className = "pipe";
  topPipe.style.height = pipeTopHeight + "px";
  topPipe.style.top = "0px";
  topPipe.style.left = "400px";
  game.appendChild(topPipe);

  const bottomPipe = document.createElement("div");
  bottomPipe.className = "pipe";
  bottomPipe.style.height = pipeBottomHeight + "px";
  bottomPipe.style.bottom = "0px";
  bottomPipe.style.left = "400px";
  game.appendChild(bottomPipe);

  pipes.push({ top: topPipe, bottom: bottomPipe, passed: false });
}

// Reset game
function resetGame() {
  pipes.forEach(p => { p.top.remove(); p.bottom.remove(); });
  pipes = [];
  playerY = 300;
  velocityY = 0;
  score = 0;
  scoreEl.textContent = "Score: 0";
  gameOverScreen.style.display = "none";
  gameOver = false;
  lastPipeTime = Date.now();
  requestAnimationFrame(gameLoop);
}

// Collision
function checkCollision(pipe) {
  const playerRect = player.getBoundingClientRect();
  const topRect = pipe.top.getBoundingClientRect();
  const bottomRect = pipe.bottom.getBoundingClientRect();

  if (!(playerRect.right < topRect.left || playerRect.left > topRect.right || playerRect.bottom < topRect.top || playerRect.top > topRect.bottom) ||
      !(playerRect.right < bottomRect.left || playerRect.left > bottomRect.right || playerRect.bottom < bottomRect.top || playerRect.top > bottomRect.bottom)) {
    return true;
  }
  return false;
}

let lastPipeTime = Date.now();

function gameLoop() {
  if (gameOver) return;

  // Gravity
  velocityY += gravity;
  playerY += velocityY;
  if (playerY < 0) playerY = 0;
  if (playerY > 568) { // 600 - 32
    playerY = 568;
    gameOver = true;
  }

  player.style.top = playerY + "px";

  // Pipes
  const now = Date.now();
  if (now - lastPipeTime > spawnInterval) {
    spawnPipe();
    lastPipeTime = now;
  }

  pipes.forEach((pipe, index) => {
    const left = parseFloat(pipe.top.style.left);
    const newLeft = left - pipeSpeed;
    pipe.top.style.left = newLeft + "px";
    pipe.bottom.style.left = newLeft + "px";

    // Check collision
    if (checkCollision(pipe)) gameOver = true;

    // Score
    if (!pipe.passed && newLeft + pipeWidth < 100) {
      score++;
      scoreEl.textContent = "Score: " + score;
      pipe.passed = true;
    }

    // Remove offscreen
    if (newLeft < -pipeWidth) {
      pipe.top.remove();
      pipe.bottom.remove();
      pipes.splice(index, 1);
    }
  });

  if (gameOver) {
    gameOverScreen.style.display = "flex";
    return;
  }

  requestAnimationFrame(gameLoop);
}

resetButton.addEventListener("click", resetGame);
requestAnimationFrame(gameLoop);
