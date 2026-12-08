const ROWS = 11;
const COLS = 11;
let MINES = 15;

const boardEl = document.getElementById("board");
const mineCountEl = document.getElementById("mine-count");
const timerEl = document.getElementById("timer");
const resetBtn = document.getElementById("reset-btn");
const statusEl = document.getElementById("status");
const hardmode = document.getElementById("hard-mode");

let board = [];
let firstClick = true;
let gameOver = false;
let flagsPlaced = 0;
let revealedCount = 0;
let seconds = 0;
let timerId = null;

function initGame() {
  clearInterval(timerId);
  timerId = null;
  seconds = 0;
  firstClick = true;
  gameOver = false;
  flagsPlaced = 0;
  revealedCount = 0;
  board = [];

  mineCountEl.textContent = MINES;
  timerEl.textContent = "0";
  resetBtn.textContent = "🙂";
  statusEl.textContent = "Left-click to reveal, right-click to flag, R to reset.";
  boardEl.innerHTML = "";

  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) {
      const btn = document.createElement("button");
      btn.className = "cell";
      btn.dataset.row = r;
      btn.dataset.col = c;

      btn.addEventListener("click", () => revealCell(r, c));
      btn.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        toggleFlag(r, c);
      });

      boardEl.appendChild(btn);
      row.push({
        row: r,
        col: c,
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        neighborMines: 0,
        el: btn,
      });
    }
    board.push(row);
  }
}

function getNeighbors(r, c) {
  const neighbors = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
        neighbors.push(board[nr][nc]);
      }
    }
  }
  return neighbors;
}

function placeMines(safeRow, safeCol) {
  let placed = 0;
  while (placed < MINES) {
    const r = Math.floor(Math.random() * ROWS);
    const c = Math.floor(Math.random() * COLS);
    const isinsafezone = Math.abs(r-safeRow) <= 1 && Math.abs(c-safeCol) <= 1;
    if (isinsafezone || board[r][c].isMine) continue;
    board[r][c].isMine = true;
    placed++;
  }

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!board[r][c].isMine) {
        board[r][c].neighborMines = getNeighbors(r, c).filter((n) => n.isMine).length;
      }
    }
  }
}

function startTimer() {
  timerId = setInterval(() => {
    seconds++;
    timerEl.textContent = seconds;
  }, 1000);
}

function revealCell(r, c) {
  const cell = board[r][c];
  if (gameOver || cell.isRevealed || cell.isFlagged) return;

  if (firstClick) {
    firstClick = false;
    placeMines(r, c);
    startTimer();
  }

  cell.isRevealed = true;
  cell.el.classList.add("revealed");

  if (cell.isMine) {
    cell.el.textContent = "💣";
    cell.el.classList.add("mine-hit");
    endGame(false);
    return;
  }

  revealedCount++;

  if (cell.neighborMines > 0) {
    cell.el.textContent = cell.neighborMines;
    cell.el.classList.add(`num-${cell.neighborMines}`);
  } else {
    for (const neighbor of getNeighbors(r, c)) {
      if (!neighbor.isRevealed && !neighbor.isFlagged) {
        revealCell(neighbor.row, neighbor.col);
      }
    }
  }

  if (revealedCount === ROWS * COLS - MINES) {
    endGame(true);
  }
}

function toggleFlag(r, c) {
  const cell = board[r][c];
  if (gameOver || cell.isRevealed) return;

  cell.isFlagged = !cell.isFlagged;
  cell.el.textContent = cell.isFlagged ? "🚩" : "";
  flagsPlaced += cell.isFlagged ? 1 : -1;
  mineCountEl.textContent = MINES - flagsPlaced;
}

function endGame(won) {
  gameOver = true;
  clearInterval(timerId);

  for (const row of board) {
    for (const cell of row) {
      if (cell.isMine) {
        if (won) {
          cell.el.textContent = "🚩";
        } else if (!cell.isRevealed) {
          cell.el.classList.add("revealed");
          cell.el.textContent = "💣";
        }
      }
    }
  }

  if (won) {
    resetBtn.textContent = "😎";
    mineCountEl.textContent = "0";
    statusEl.textContent = `You cleared the board in ${seconds}s!`;
  } else {
    resetBtn.textContent = "😵";
    statusEl.textContent = "Boom! Hit the face button to try again.";
  }
}

resetBtn.addEventListener("click", initGame);
initGame();

document.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "r" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        initGame()
    }
})

hardmode.addEventListener("change", () => {
    MINES = hardmode.checked ? 25 : 15;
    initGame()
})