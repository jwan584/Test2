const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("high-score");
const statusEl = document.getElementById("status");
const restartBtn = document.getElementById("restart");

const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;
const TICK_MS = 120;

const DIRECTIONS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};

let snake;
let direction;
let nextDirection;
let food;
let score;
let highScore = Number(localStorage.getItem("snakeHighScore")) || 0;
let loopId;
let paused = false;
let started = false;
let gameOver = false;

highScoreEl.textContent = highScore;

function initGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { ...direction };
  score = 0;
  paused = false;
  started = false;
  gameOver = false;
  scoreEl.textContent = score;
  statusEl.textContent = "Press any arrow key or WASD to start";
  restartBtn.hidden = true;
  placeFood();
  draw();
}

function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * TILE_COUNT),
      y: Math.floor(Math.random() * TILE_COUNT),
    };
  } while (snake.some((segment) => segment.x === food.x && segment.y === food.y));
}

function startLoop() {
  if (loopId) clearInterval(loopId);
  loopId = setInterval(tick, TICK_MS);
}

function stopLoop() {
  if (loopId) {
    clearInterval(loopId);
    loopId = null;
  }
}

function tick() {
  if (paused || gameOver) return;

  direction = nextDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  if (
    head.x < 0 ||
    head.x >= TILE_COUNT ||
    head.y < 0 ||
    head.y >= TILE_COUNT ||
    snake.some((segment) => segment.x === head.x && segment.y === head.y)
  ) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    if (score > highScore) {
      highScore = score;
      highScoreEl.textContent = highScore;
      localStorage.setItem("snakeHighScore", String(highScore));
    }
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function endGame() {
  gameOver = true;
  stopLoop();
  statusEl.textContent = `Game over! Final score: ${score}`;
  restartBtn.hidden = false;
  draw();
}

function drawCell(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * GRID_SIZE + 1, y * GRID_SIZE + 1, GRID_SIZE - 2, GRID_SIZE - 2);
}

function draw() {
  ctx.fillStyle = "#010409";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawCell(food.x, food.y, "#f85149");

  snake.forEach((segment, index) => {
    drawCell(segment.x, segment.y, index === 0 ? "#7ee787" : "#3fb950");
  });

  if (gameOver) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#f0f6fc";
    ctx.font = "bold 28px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Game Over", canvas.width / 2, canvas.height / 2);
  } else if (paused) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#f0f6fc";
    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Paused", canvas.width / 2, canvas.height / 2);
  }
}

function isOpposite(dirA, dirB) {
  return dirA.x + dirB.x === 0 && dirA.y + dirB.y === 0;
}

function handleDirectionInput(key) {
  const newDir = DIRECTIONS[key];
  if (!newDir) return;

  if (!started) {
    started = true;
    statusEl.textContent = "Go!";
    startLoop();
  }

  if (!isOpposite(newDir, direction)) {
    nextDirection = newDir;
  }
}

document.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

  if (key === " ") {
    event.preventDefault();
    if (!started || gameOver) return;
    paused = !paused;
    statusEl.textContent = paused ? "Paused — press Space to resume" : "Go!";
    draw();
    return;
  }

  if (DIRECTIONS[key]) {
    event.preventDefault();
    handleDirectionInput(key);
  }
});

restartBtn.addEventListener("click", () => {
  stopLoop();
  initGame();
});

initGame();
