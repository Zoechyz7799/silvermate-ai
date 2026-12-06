const KEY = "silvermate-ai-v1";

function hkToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Hong_Kong",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function fresh() {
  return {
    cards: [],
    done: [],
    today: { date: hkToday(), completed: [] },
  };
}

let memory = null;

function normalize(raw) {
  const base = fresh();
  if (!raw || typeof raw !== "object") return base;
  base.cards = Array.isArray(raw.cards) ? raw.cards.filter((n) => n >= 1 && n <= 4) : [];
  base.done = Array.isArray(raw.done) ? raw.done : [];
  const today = hkToday();
  if (raw.today && raw.today.date === today && Array.isArray(raw.today.completed)) {
    base.today = { date: today, completed: raw.today.completed };
  }
  return base;
}

export function loadState() {
  if (!memory) {
    try {
      const raw = localStorage.getItem(KEY);
      memory = normalize(raw ? JSON.parse(raw) : null);
    } catch {
      memory = fresh();
    }
  } else {
    const today = hkToday();
    if (memory.today.date !== today) {
      memory.today = { date: today, completed: [] };
      saveState(memory);
    }
  }
  return memory;
}

export function saveState(state) {
  memory = state;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* private mode: keep memory only */
  }
  return state;
}

export function markDone(exerciseId) {
  const state = loadState();
  if (!state.done.includes(exerciseId)) state.done.push(exerciseId);
  if (!state.today.completed.includes(exerciseId)) state.today.completed.push(exerciseId);
  const card = { circle: 1, curl: 2, raise: 3, breath: 4 }[exerciseId];
  if (exerciseId !== "breath" && card && !state.cards.includes(card)) {
    state.cards.push(card);
  }
  const all = ["circle", "curl", "raise", "breath"].every((id) => state.done.includes(id));
  if (all && !state.cards.includes(4)) state.cards.push(4);
  return saveState(state);
}

export function unlockAllDemo() {
  const state = loadState();
  state.cards = [1, 2, 3, 4];
  return saveState(state);
}

export function clearProgress() {
  memory = fresh();
  return saveState(memory);
}

const PROFILE_KEY = "silvermate-profile";
export const DEFAULT_NAME = "老友記";

export function cleanName(value) {
  const text = String(value ?? "")
    .replace(/[\u0000-\u001f\u007f<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 12);
  return text || DEFAULT_NAME;
}

export function loadProfile() {
  try {
    const raw = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
    const care = raw?.care === "30" || raw?.care === "45" ? raw.care : "off";
    return { name: cleanName(raw?.name), care };
  } catch {
    return { name: DEFAULT_NAME, care: "off" };
  }
}

export function saveProfile(profile) {
  const next = {
    name: cleanName(profile?.name),
    care: profile?.care === "30" || profile?.care === "45" ? profile.care : "off",
  };
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
  } catch {
    /* private mode: callers still receive the cleaned profile */
  }
  return next;
}

export function applyUrlProfile() {
  const params = new URLSearchParams(location.search);
  const current = loadProfile();
  let changed = false;
  if (params.has("name")) {
    current.name = cleanName(params.get("name"));
    changed = true;
  }
  if (params.has("care")) {
    const care = params.get("care");
    current.care = care === "30" || care === "45" ? care : "off";
    changed = true;
  }
  return changed ? saveProfile(current) : current;
}

export function named(text) {
  return String(text).replaceAll(DEFAULT_NAME, loadProfile().name);
}

export function familyUrl(name, care) {
  const url = new URL(location.href);
  url.hash = "";
  const params = new URLSearchParams();
  params.set("name", cleanName(name));
  if (care === "30" || care === "45") params.set("care", care);
  url.search = params.toString();
  return url.toString();
}
