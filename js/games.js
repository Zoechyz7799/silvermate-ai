import { chime } from "./chime.js";

const LEVEL_KEY = "silvermate-mahjong-level";
const LEVELS = [
  { name: "文字", hint: "睇清楚個字，再搵返同一句。", pairs: ["飲茶", "開水", "坐穩", "慢慢"] },
  { name: "水果", hint: "記住隻水果，再搵返同一隻。", pairs: ["🍊 橙", "🍎 蘋果", "🍌 香蕉", "🍇 提子"] },
  { name: "地標", hint: "記住呢個香港地方，再搵返同一個。", pairs: ["維港", "獅子山", "天星", "中環"] },
  { name: "圖畫", hint: "記住幅圖，再搵返同一幅。", pairs: ["🍵 茶", "☀ 太陽", "🌸 花", "⛵ 船"] },
  { name: "日常", hint: "呢啲係日常字，配返一對就得。", pairs: ["暖水", "穩陣", "膊頭", "呼吸"] },
  { name: "水果", hint: "再記多幾隻生果。", pairs: ["🥭 芒果", "🍈 木瓜", "🍒 荔枝", "🥜 龍眼"] },
  { name: "地標", hint: "再記多幾個香港地方。", pairs: ["尖沙咀", "太平山", "赤柱", "淺水灣"] },
  { name: "圖畫", hint: "圖同字一齊記，會易啲。", pairs: ["🐼 熊貓", "⛴ 渡輪", "🥟 點心", "☂ 雨傘"] },
  { name: "文字", hint: "呢四句同今日有關，慢慢記。", pairs: ["好精神", "報平安", "休息", "飲水"] },
  { name: "綜合", hint: "字、水果、地標同圖畫夾埋，考吓記性。", pairs: ["維港", "🍊 橙", "飲茶", "🐼 港仔"] },
];

function shuffle(items) {
  const list = items.slice();
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function readLevel() {
  try {
    const saved = Number(localStorage.getItem(LEVEL_KEY));
    if (Number.isInteger(saved) && saved >= 0 && saved < LEVELS.length) return saved;
  } catch { /* Optional progress. */ }
  return 0;
}

export function createMahjong(grid, status, notify) {
  let level = readLevel();
  let deck = [];
  let revealed = [];
  let lock = false;
  let matched = 0;
  let timer = null;
  const badge = document.getElementById("mjBadge");
  const nextButton = document.getElementById("mjNext");

  function saveLevel() {
    try { localStorage.setItem(LEVEL_KEY, String(level)); } catch { /* Optional progress. */ }
  }

  function render(focusIndex = null) {
    const current = LEVELS[level];
    if (badge) badge.textContent = `第 ${level + 1} / ${LEVELS.length} 關 · ${current.name}`;
    grid.innerHTML = deck.map((tile, i) => {
      const open = tile.done || revealed.includes(i);
      const shown = open ? tile.label : "配";
      return `<button class="mj-tile${revealed.includes(i) ? " is-flipped" : ""}${tile.done ? " is-matched" : ""}" type="button" data-i="${i}" aria-pressed="${open}" aria-label="${tile.done ? `已配對 ${tile.label}` : open ? `第 ${i + 1} 張：${tile.label}` : `第 ${i + 1} 張，撳一下揭牌`}"${tile.done ? " disabled" : ""}><span>${shown}</span></button>`;
    }).join("");
    if (focusIndex != null) grid.querySelector(`[data-i="${focusIndex}"]`)?.focus({ preventScroll: true });
    const total = current.pairs.length;
    status.textContent = matched === total
      ? `第 ${level + 1} 關完成。${level === LEVELS.length - 1 ? "十關都記到喇。" : "撳「下一關」繼續。"}`
      : `第 ${level + 1} 關 · ${current.hint} 已配對 ${matched} / ${total} 對`;
    if (nextButton) nextButton.textContent = level === LEVELS.length - 1 && matched === total ? "再由第一關" : "下一關";
  }

  function reset() {
    clearTimeout(timer);
    const current = LEVELS[level];
    deck = shuffle([...current.pairs, ...current.pairs]).map((label) => ({ label, done: false }));
    revealed = [];
    lock = false;
    matched = 0;
    render();
  }

  function next() {
    const total = LEVELS[level].pairs.length;
    if (matched < total) {
      status.textContent = "先配完呢關，再去下一關。唔使趕。";
      return;
    }
    level = (level + 1) % LEVELS.length;
    saveLevel();
    reset();
    notify(`第 ${level + 1} 關，${LEVELS[level].name}。${LEVELS[level].hint}`);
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
    const match = deck[a].label === deck[b].label;
    status.textContent = match ? "呢兩張一樣，配成一對喇。" : "睇清楚兩張牌，記住位置，再慢慢試。";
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
      if (matched === LEVELS[level].pairs.length) {
        notify(level === LEVELS.length - 1
          ? "十關都配好喇，記性好好。想再練就返第一關，休息下都得。"
          : `第 ${level + 1} 關完成。準備好就去下一關。`);
      }
    }, 1200);
  });
  reset();
  return { reset, next };
}
