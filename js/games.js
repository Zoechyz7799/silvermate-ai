import { chime } from "./chime.js";

const MJ_TILES = ["東", "南", "西", "北", "中", "發"];
function shuffle(items) {
  const list = items.slice();
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function createMahjong(grid, status, notify) {
  let deck = [];
  let revealed = [];
  let lock = false;
  let matched = 0;
  let timer = null;

  function render(focusIndex = null) {
    grid.innerHTML = deck.map((tile, i) => {
      const open = tile.done || revealed.includes(i);
      return `<button class="mj-tile${revealed.includes(i) ? " is-flipped" : ""}${tile.done ? " is-matched" : ""}" type="button" data-i="${i}" aria-pressed="${open}" aria-label="${tile.done ? `已配對 ${tile.text}` : open ? `第 ${i + 1} 張：${tile.text}` : `第 ${i + 1} 張，撳一下揭牌`}"${tile.done ? " disabled" : ""}><span>${open ? tile.text : "配"}</span></button>`;
    }).join("");
    if (focusIndex != null) grid.querySelector(`[data-i="${focusIndex}"]`)?.focus({ preventScroll: true });
    status.textContent = matched === MJ_TILES.length ? "六對都配好喇，呢局完成。" : `已配對 ${matched} / ${MJ_TILES.length} 對 · 唔使趕`;
  }

  function reset() {
    clearTimeout(timer);
    deck = shuffle([...MJ_TILES, ...MJ_TILES]).map((text) => ({ text, done: false }));
    revealed = [];
    lock = false;
    matched = 0;
    render();
  }

  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-i]");
    if (!button || lock) return;
    const i = Number(button.dataset.i);
    if (deck[i].done || revealed.includes(i)) return;
    revealed.push(i);
    render(i);
    if (revealed.length < 2) return;
    const [a, b] = revealed;
    lock = true;
    const match = deck[a].text === deck[b].text;
    status.textContent = match ? "呢兩張一樣，配成一對喇。" : "睇清楚兩張牌，記住位置，再慢慢試。";
    // Both cards stay visible long enough to read. A reset cancels this timer.
    timer = window.setTimeout(() => {
      if (match) {
        deck[a].done = true;
        deck[b].done = true;
        matched += 1;
        chime();
      }
      revealed = [];
      lock = false;
      const focusedTile = document.activeElement?.closest("[data-i]");
      const keepFocus = focusedTile && grid.contains(focusedTile) ? Number(focusedTile.dataset.i) : null;
      render(match && keepFocus != null ? deck.findIndex((tile) => !tile.done) : keepFocus);
      if (matched === MJ_TILES.length) notify("六對都配好喇，呢局完成。想再玩就再開一局，休息下都得。");
    }, 1200);
  });
  reset();
  return { reset };
}

const DIRS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
export function createSnake(canvas, status, startButton, notify) {
  const ctx = canvas.getContext("2d");
  const pauseButton = document.getElementById("snakePause");
  const size = 15;
  const cell = canvas.width / size;
  let snake = [{ x: 7, y: 7 }, { x: 6, y: 7 }, { x: 5, y: 7 }];
  let food = { x: 10, y: 7 };
  let dir = DIRS.right;
  let next = dir;
  let score = 0;
  let running = false;
  let paused = false;
  let timer = null;

  function placeFood() {
    const empty = [];
    for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
      if (!snake.some((part) => part.x === x && part.y === y)) empty.push({ x, y });
    }
    if (!empty.length) return false;
    food = empty[Math.floor(Math.random() * empty.length)];
    return true;
  }

  function rounded(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.fill();
  }

  function draw() {
    ctx.fillStyle = "#FAFCF4";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#E2E9DA";
    for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
      ctx.beginPath(); ctx.arc(x * cell + cell / 2, y * cell + cell / 2, 1, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#B75240";
    ctx.beginPath();
    ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, cell * .34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#56805C";
    ctx.beginPath();
    ctx.ellipse(food.x * cell + cell * .62, food.y * cell + cell * .18, cell * .15, cell * .065, -.5, 0, Math.PI * 2);
    ctx.fill();
    snake.forEach((part, i) => {
      ctx.fillStyle = i === 0 ? "#23634F" : "#6C9668";
      rounded(part.x * cell + 2, part.y * cell + 2, cell - 4, cell - 4, 7);
    });
    const head = snake[0];
    if (head) {
      const hx = head.x * cell + cell / 2;
      const hy = head.y * cell + cell / 2;
      ctx.fillStyle = "#FFFFFF";
      [-1, 1].forEach((sign) => {
        ctx.beginPath(); ctx.arc(hx + dir.x * 5 + (dir.y ? sign * 5 : 0), hy + dir.y * 5 + (dir.x ? sign * 5 : 0), 2.5, 0, Math.PI * 2); ctx.fill();
      });
    }
    if (paused) {
      ctx.fillStyle = "rgba(250,252,244,.78)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#23634F"; ctx.textAlign = "center"; ctx.font = "600 28px -apple-system, sans-serif";
      ctx.fillText("休息緊，唔使急", canvas.width / 2, canvas.height / 2);
    }
  }

  function stop() {
    running = false;
    paused = false;
    if (timer) window.clearInterval(timer);
    timer = null;
    startButton.textContent = "開始遊戲";
    pauseButton.disabled = true;
    pauseButton.textContent = "休息一陣";
    pauseButton.setAttribute("aria-pressed", "false");
    status.textContent = `今次 ${score} 分 · 想再玩，開新一局就得。`;
    draw();
  }

  function gameOver() {
    stop();
    status.textContent = `撞到喇，今次 ${score} 分。冇問題，休息下定再嚟都得。`;
    notify("撞到喇，冇問題。想再試就開新一局，唔使急。");
  }

  function step() {
    if (!running || paused) return;
    dir = next;
    const head = snake[0];
    const candidate = { x: head.x + dir.x, y: head.y + dir.y };
    const eats = candidate.x === food.x && candidate.y === food.y;
    const hitWall = candidate.x < 0 || candidate.y < 0 || candidate.x >= size || candidate.y >= size;
    const hitSelf = (eats ? snake : snake.slice(0, -1)).some((part) => part.x === candidate.x && part.y === candidate.y);
    if (hitWall || hitSelf) { gameOver(); return; }
    snake.unshift(candidate);
    if (eats) {
      score += 1;
      chime();
      if (!placeFood()) { stop(); status.textContent = `全部果實食晒，完成喇！共 ${score} 分。`; return; }
      status.textContent = `食到果實喇 · 而家 ${score} 分`;
    } else snake.pop();
    draw();
  }

  function start() {
    if (timer) window.clearInterval(timer);
    snake = [{ x: 7, y: 7 }, { x: 6, y: 7 }, { x: 5, y: 7 }];
    dir = DIRS.right;
    next = dir;
    score = 0;
    running = true;
    paused = false;
    placeFood();
    startButton.textContent = "重新開一局";
    pauseButton.disabled = false;
    pauseButton.textContent = "休息一陣";
    pauseButton.setAttribute("aria-pressed", "false");
    status.textContent = "開始喇 · 用大掣或者鍵盤方向鍵轉彎。";
    draw();
    timer = window.setInterval(step, 360);
  }

  function togglePause() {
    if (!running) return;
    paused = !paused;
    pauseButton.textContent = paused ? "繼續玩" : "休息一陣";
    pauseButton.setAttribute("aria-pressed", String(paused));
    status.textContent = paused ? `暫停緊 · 而家 ${score} 分，準備好先繼續。` : `繼續慢慢玩 · 而家 ${score} 分`;
    draw();
  }

  function turn(name) {
    if (!running || paused || !DIRS[name]) return;
    const wanted = DIRS[name];
    if (wanted.x === -dir.x && wanted.y === -dir.y) return;
    next = wanted;
  }

  startButton.addEventListener("click", start);
  document.querySelectorAll("[data-snake-dir]").forEach((button) => button.addEventListener("click", () => turn(button.dataset.snakeDir)));
  document.addEventListener("keydown", (event) => {
    if (!running || paused) return;
    const map = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
    const name = map[event.key];
    if (!name) return;
    event.preventDefault();
    turn(name);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && running && !paused) togglePause(); });
  draw();
  return { stop, start, togglePause };
}
