import { CARE, EXERCISES, PHASES, PRAISES } from "./content.js";
import { createCompanion, getHomeGreeting } from "./companion.js";
import { CARDS, cardFaces } from "./cards.js";
import { chime } from "./chime.js";
import { createMahjong } from "./games.js";
import { clearStickLive, drawStickLive, mountAvatar, mountPanda, mountStick, pausePanda, releasePanda, startPhase } from "./panda.js";
import { UPPER_LINKS, LM, createRepTracker, createSmoother } from "./pose.js";
import { isSpeechEnabled, loadVoices, setSpeechEnabled, speak, stopSpeak, voiceLabel } from "./speech.js";
import { applyUrlProfile, clearProgress, familyUrl, loadProfile, loadState, markDone, named, saveProfile, unlockAllDemo } from "./storage.js";

const CARD_SRC = [
  "./public/cards/card1.png",
  "./public/cards/card2.png",
  "./public/cards/card3.png",
  "./public/cards/card4.png",
];

const VISION_SOURCES = [
  {
    bundle: "./vendor/tasks-vision/vision_bundle.mjs",
    wasm: "./vendor/tasks-vision/wasm",
    model: "./vendor/tasks-vision/pose_landmarker_lite.task",
  },
  {
    bundle: "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21",
    wasm: "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm",
    model: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
  },
];
const VISION_TIMEOUT_MS = 10000;
const VISION_LOADING = "鏡頭模型載入緊。載入唔到都可以直接唔開鏡頭跟住港仔做操。";
const VISION_FAILED = "鏡頭模型暫時連唔到，你可以直接唔開鏡頭跟住港仔做操。";

const $ = (id) => document.getElementById(id);

let currentView = "home";
let session = null;
let care = null;
let resetArmed = false;
let camGen = 0;
let mahjong = null;
let companion = null;
let careReturnFocus = null;

const ICONS = {
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  up: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
  down: '<path d="M12 5v14m-6-6 6 6 6-6"/>',
  sound: '<path d="m11 5-5 4H3v6h3l5 4V5Z"/><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  chat: '<path d="M21 11a8 8 0 0 1-8 8H7l-4 3v-7a8 8 0 0 1 8-12h2a8 8 0 0 1 8 8Z"/><path d="M8 10h8M8 14h5"/>',
  shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9S4 17 4 12V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',
  cards: '<rect x="7" y="3" width="14" height="18" rx="3"/><path d="M4 6H3v12a3 3 0 0 0 3 3m6-12h4m-4 4h4"/>',
  tile: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6v6H9zm3-3v12"/>',
  game: '<path d="M7 7h10a4 4 0 0 1 4 4v6a3 3 0 0 1-5 2l-2-2h-4l-2 2a3 3 0 0 1-5-2v-6a4 4 0 0 1 4-4Z"/><path d="M8 10v6m-3-3h6m5-2h.01m2 3h.01"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Zm-8 13h4"/>',
  water: '<path d="M12 3C9 8 5 11 5 15a7 7 0 0 0 14 0c0-4-4-7-7-12Z"/><path d="M8 15a4 4 0 0 0 4 4"/>',
  chair: '<path d="M6 13V3h12v10M4 13h16v5H4zm2 5v4m12-4v4"/>',
  heart: '<path d="M20 5a5 5 0 0 0-8 1 5 5 0 0 0-8-1c-4 4 0 9 8 15 8-6 12-11 8-15Z"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14-5L3 9m0-6v6h6m-5 4a8 8 0 0 0 14 5l3-3m0 6v-6h-6"/>',
};

function decorateIcons() {
  document.querySelectorAll("[data-icon]").forEach((node) => {
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[node.dataset.icon] || ICONS.heart}</svg>`;
  });
}

function renderPreferences() {
  const on = isSpeechEnabled();
  $("voiceToggle").setAttribute("aria-pressed", String(on));
  $("voiceLabel").textContent = on ? "語音開" : "語音關";
  $("voiceToggle").setAttribute("aria-label", on ? "關閉粵語朗讀" : "開啟粵語朗讀");
  $("voiceLine").textContent = voiceLabel();
  const large = document.body.classList.contains("large-text");
  $("fontToggle").setAttribute("aria-pressed", String(large));
  $("fontLabel").textContent = large ? "正常字" : "加大字";
}

const camera = {
  running: false,
  starting: false,
  stream: null,
  landmarker: null,
  showVideo: false,
  lastTime: -1,
  smoother: createSmoother(),
};

const HINTS = {
  unseen: "我睇唔太清雙手，麻煩你移到畫面中間，光少少就得。",
  good: "而家姿勢好正，繼續慢慢做。",
  slow: "請再慢少少，吸大啖氣先至放下。",
  move: "坐正，上半身入到畫面就得，雙腳被凳遮住都冇問題。",
};

function say(text) {
  const live = $("live");
  if (live) live.textContent = text;
  speak(text);
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    Promise.resolve(promise).then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

async function loadFromSource(source) {
  const vision = await import(source.bundle);
  const files = await vision.FilesetResolver.forVisionTasks(source.wasm);
  const options = (delegate) => ({
    baseOptions: { modelAssetPath: source.model, delegate },
    runningMode: "VIDEO",
    numPoses: 1,
    minPoseDetectionConfidence: 0.4,
    minPosePresenceConfidence: 0.4,
    minTrackingConfidence: 0.4,
  });
  try {
    return await vision.PoseLandmarker.createFromOptions(files, options("GPU"));
  } catch {
    return await vision.PoseLandmarker.createFromOptions(files, options("CPU"));
  }
}

async function loadPoseLandmarker() {
  let lastError = null;
  for (const source of VISION_SOURCES) {
    try {
      return await withTimeout(loadFromSource(source), VISION_TIMEOUT_MS);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("vision-unavailable");
}

function showView(name) {
  if (currentView === "exercise" && name !== "exercise") teardownExercise();
  if (currentView !== name) stopSpeak();
  currentView = name;
  document.querySelectorAll(".view").forEach((view) => {
    view.classList.toggle("is-active", view.dataset.view === name);
  });
  if (name === "home") renderHome();
  if (name === "cards") renderCards();
  if (name === "chat") companion?.enter();
  document.querySelectorAll(".top-nav [data-go]").forEach((button) => {
    const active = button.dataset.go === name || (button.dataset.go === "safety" && name === "exercise");
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  $("mainContent").focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "instant" });
}

function renderHome() {
  const state = loadState();
  const names = state.today.completed
    .map((id) => EXERCISES.find((item) => item.id === id)?.short)
    .filter(Boolean);
  $("todayLine").textContent = names.length
    ? `今日完成咗：${names.join("、")}`
    : "未開始都唔緊要，準備好先嚟。";
  $("homeCards").textContent = `已解鎖圖鑑 ${state.cards.length} / 4 張`;
  $("greetText").textContent = getHomeGreeting(names.length);
  const hour = new Date().getHours();
  $("timeGreeting").textContent = named(hour < 6 ? "夜喇，老友記，記得休息。" : hour < 12 ? "早晨呀，老友記。" : hour < 18 ? "午安呀，老友記。" : "晚上好呀，老友記。");
  const report = named("阿女／阿仔，老友記今日跟住港仔熊貓做完坐式操，飲咗水，身體好精神！🐼");
  $("btnWhatsapp").href = `https://wa.me/?text=${encodeURIComponent(report)}`;
  const picked = loadProfile().care;
  document.querySelectorAll("[data-care]").forEach((button) => {
    const on = (picked === "30" && button.dataset.care === "water") || (picked === "45" && button.dataset.care === "move");
    button.classList.toggle("is-on", on);
    button.setAttribute("aria-pressed", String(on));
  });
  renderPreferences();
}

function renderCelebrate() {
  const state = loadState();
  $("celebrateText").textContent = state.cards.includes(4)
    ? "今日四式做完，金邊大合照都收低咗。休息一陣，適量飲啖水。"
    : "今日練完喇，辛苦晒。坐舒服啲，先休息一陣。";
}

function startCare(type) {
  const item = CARE[type];
  if (!item) return;
  care = { type, endsAt: Date.now() + item.ms, fired: false };
  try {
    sessionStorage.setItem("silvermate-care", JSON.stringify(care));
  } catch {
    /* ignore */
  }
  renderCare();
  say(item.confirm);
}

function clearCare() {
  care = null;
  try {
    sessionStorage.removeItem("silvermate-care");
  } catch {
    /* ignore */
  }
  renderCare();
}

function renderCare() {
  const box = $("careStatus");
  if (!care) {
    box.hidden = true;
    return;
  }
  const item = CARE[care.type];
  const left = care.endsAt - Date.now();
  box.hidden = false;
  $("careName").textContent = item.title;
  $("careClock").textContent = formatRemain(left);
}

function formatRemain(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function tickCare() {
  if (!care) return;
  if (!care.fired && Date.now() >= care.endsAt) {
    care.fired = true;
    try {
      sessionStorage.setItem("silvermate-care", JSON.stringify(care));
    } catch {
      /* ignore */
    }
    openCare();
  }
  renderCare();
}

function openCare() {
  if (!care) return;
  const item = CARE[care.type];
  $("careTitle").textContent = item.title;
  $("careText").textContent = named(item.text);
  careReturnFocus = document.activeElement;
  $("careModal").hidden = false;
  $("mainContent").inert = true;
  document.querySelector(".site-header").inert = true;
  document.body.style.overflow = "hidden";
  say(named(item.text));
  $("careOk").focus();
}

function closeCare() {
  $("careModal").hidden = true;
  $("mainContent").inert = false;
  document.querySelector(".site-header").inert = false;
  document.body.style.overflow = "";
  stopSpeak();
  clearCare();
  careReturnFocus?.focus({ preventScroll: true });
}

function beginFromSafety() {
  showView("exercise");
  startExercise(0);
}

function startExercise(index) {
  const keepCamera = Boolean(session?.camera && camera.running);
  clearTimeout(session?.phaseTimer);
  clearTimeout(session?.nextTimer);
  const ex = EXERCISES[index];
  session = {
    index,
    ex,
    reps: 0,
    camera: keepCamera,
    phaseStopped: false,
    paused: false,
    concluded: false,
    lastRepAt: 0,
    tracker: createRepTracker(ex.id),
  };
  camera.smoother = createSmoother();
  $("coachPanda").classList.remove("is-good");
  const coachCanvas = $("coachAvatar");
  if (coachCanvas) coachCanvas.dataset.move = ex.move;
  [["followStick", "stickFollow"], ["cameraStick", "stickCam"]].forEach(([wrapId, prefix]) => {
    const wrap = $(wrapId);
    wrap?.classList.remove("is-good");
    const svg = wrap?.querySelector("svg");
    if (svg) svg.dataset.move = ex.move;
    clearStickLive(prefix);
  });
  updateExerciseUI();
  setFormHint(HINTS.move);
  $("pauseLabel").textContent = "休息一陣";
  $("btnPause").setAttribute("aria-pressed", "false");
  schedulePhase(0);
  window.setTimeout(() => {
    if (session && session.index === index && !session.concluded && !session.paused) say(ex.cue);
  }, 700);
}

function schedulePhase(index) {
  if (!session || session.phaseStopped) return;
  const phases = PHASES[session.ex.id];
  const phase = phases[index % phases.length];
  session.phase = phase;
  $("exPhase").textContent = phase.text;
  $("phaseBig").textContent = phase.text;
  startPhase("coach", session.ex.move, phase.key, phase.ms);
  startPhase("stickFollow", session.ex.move, phase.key, phase.ms);
  startPhase("stickCam", session.ex.move, phase.key, phase.ms);
  session.phaseIndex = index;
  session.phaseEndsAt = performance.now() + phase.ms;
  session.phaseTimer = window.setTimeout(finishPhase, phase.ms);
}

function finishPhase() {
  if (!session || session.phaseStopped || session.paused) return;
  const index = session.phaseIndex;
  if (session.phase.rep && !session.camera) addRep("auto");
  if (session && !session.phaseStopped && session.reps < 3) schedulePhase(index + 1);
}

function toggleExercisePause() {
  if (!session || session.phaseStopped) return;
  session.paused = !session.paused;
  const paused = session.paused;
  ["coach", "stickFollow", "stickCam"].forEach((prefix) => pausePanda(prefix, paused));
  $("btnPause").setAttribute("aria-pressed", String(paused));
  $("pauseLabel").textContent = paused ? "繼續慢慢做" : "休息一陣";
  $("btnRep").disabled = paused;
  if (paused) {
    session.remaining = Math.max(0, session.phaseEndsAt - performance.now());
    clearTimeout(session.phaseTimer);
    stopSpeak();
    $("exPhase").textContent = "休息緊，準備好先繼續。";
    $("phaseBig").textContent = "坐舒服啲，唔使急。";
  } else {
    session.phaseEndsAt = performance.now() + session.remaining;
    session.phaseTimer = window.setTimeout(finishPhase, session.remaining);
    $("exPhase").textContent = session.phase.text;
    $("phaseBig").textContent = session.phase.text;
    session.tracker = createRepTracker(session.ex.id);
  }
}

function addRep(source) {
  if (!session || session.phaseStopped || session.paused || session.reps >= 3) return;
  const now = performance.now();
  if (source !== "auto" && now - session.lastRepAt < 700) return;
  if (source === "auto" && now - session.lastRepAt < 700) return;
  session.lastRepAt = now;
  session.reps += 1;
  chime();
  updateRepUI();
  ["coachPanda", "followStick", "cameraStick"].forEach((id) => $(id)?.classList.add("is-good"));
  window.setTimeout(() => {
    ["coachPanda", "followStick", "cameraStick"].forEach((id) => $(id)?.classList.remove("is-good"));
  }, 700);
  say(source === "camera" ? PRAISES[(session.reps - 1) % PRAISES.length] : ["完成一次喇，照自己舒服嘅幅度就好。", "慢慢嚟，記得呼吸。", "呢式做完，辛苦晒。"][session.reps - 1]);
  if (session.reps >= 3) {
    session.phaseStopped = true;
    clearTimeout(session.phaseTimer);
    session.nextTimer = window.setTimeout(concludeExercise, 900);
  }
}

function concludeExercise() {
  if (!session || session.concluded) return;
  session.concluded = true;
  const index = session.index;
  markDone(session.ex.id);
  const last = index >= EXERCISES.length - 1;
  if (last) {
    say("四式都做完喇，辛苦晒。坐定休息一陣，適量飲啖水。");
    const state = loadState();
    $("celebrateText").textContent = state.cards.includes(4)
      ? "今日四式做完，金邊大合照都收低咗。休息一陣，適量飲啖水。"
      : "今日練完喇，辛苦晒。坐舒服啲，先休息一陣。";
    showView("celebrate");
    return;
  }
  say("呢式完成！下一式我哋慢慢嚟。");
  session.nextTimer = window.setTimeout(() => {
    if (currentView !== "exercise") return;
    startExercise(index + 1);
  }, 1600);
}

function updateExerciseUI() {
  if (!session) return;
  const { ex, index } = session;
  $("exTitle").textContent = ex.title;
  $("exCue").textContent = ex.cue;
  $("exStep").textContent = `第 ${index + 1} / 4 式`;
  document.querySelectorAll("#stepList li").forEach((item, i) => {
    item.classList.toggle("is-now", i === index);
    item.classList.toggle("is-done", i < index);
  });
  updateRepUI();
  updateCameraButtons();
}

function updateRepUI() {
  const reps = session?.reps || 0;
  $("repCount").textContent = `${session?.camera ? "偵測完成" : "跟做進度"} ${reps} / 3 次`;
  $("btnRep").disabled = Boolean(session?.paused || reps >= 3);
  $("repBar").style.width = `${(reps / 3) * 100}%`;
  document.querySelectorAll("#repDots span").forEach((dot, i) => {
    dot.classList.toggle("is-on", i < reps);
  });
  $("btnRep").textContent = reps >= 3 ? "呢式完成喇" : "我做完一次";
}

function updateCameraButtons() {
  const on = Boolean(session?.camera && camera.running);
  $("btnCamera").textContent = camera.starting ? "載入緊，請稍等" : on ? "關閉鏡頭" : "一鍵開啟本地鏡頭";
  $("btnCamera").disabled = camera.starting;
  $("btnFollow").classList.toggle("is-on", !on);
  $("btnCamera").classList.toggle("is-on", on);
  $("btnMirror").hidden = !on;
  $("btnMirror").textContent = camera.showVideo ? "只顯示骨架" : "顯示鏡像畫面";
  $("followBoard").hidden = on;
  $("cameraBoard").hidden = !on;
  $("btnRep").hidden = on;
  $("detectionMode").textContent = on ? "本機動作偵測" : "純跟做";
  updateRepUI();
}

function setFormHint(text) {
  $("formHint").textContent = text;
}

function teardownExercise() {
  clearTimeout(session?.phaseTimer);
  clearTimeout(session?.nextTimer);
  releasePanda("coach");
  releasePanda("stickFollow");
  releasePanda("stickCam");
  stopCamera();
  session = null;
}

async function startCamera() {
  if (!session || camera.starting) return;
  if (camera.running) {
    stopCamera();
    if (session) session.camera = false;
    updateCameraButtons();
    setFormHint(HINTS.move);
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    say("呢個瀏覽器未開到鏡頭。你可以繼續純跟做，一樣做得完。");
    return;
  }
  const gen = ++camGen;
  camera.starting = true;
  updateCameraButtons();
  setFormHint(VISION_LOADING);
  let modelReady = Boolean(camera.landmarker);
  try {
    if (!camera.landmarker) camera.landmarker = await loadPoseLandmarker();
    modelReady = true;
    if (gen !== camGen || currentView !== "exercise") return;
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
    });
    if (gen !== camGen || currentView !== "exercise") {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    camera.stream = stream;
    const video = $("cam");
    video.srcObject = stream;
    await video.play();
    camera.running = true;
    camera.lastTime = -1;
    if (session) session.camera = true;
    setFormHint(HINTS.move);
    requestAnimationFrame(loopCamera);
  } catch {
    if (session) session.camera = false;
    if (!modelReady) {
      camera.landmarker = null;
      say(VISION_FAILED);
      setFormHint(VISION_FAILED);
    } else {
      say("鏡頭未開到。你可以繼續純跟做，一樣做得完。");
      setFormHint("鏡頭未開到，而家用緊純跟做。");
    }
  } finally {
    camera.starting = false;
    updateCameraButtons();
  }
}

function stopCamera() {
  camGen += 1;
  camera.running = false;
  if (camera.stream) {
    camera.stream.getTracks().forEach((track) => track.stop());
    camera.stream = null;
  }
  const video = $("cam");
  if (video) video.srcObject = null;
  clearStickLive("stickCam");
  if (session) session.camera = false;
}

function loopCamera() {
  if (!camera.running || currentView !== "exercise") return;
  const video = $("cam");
  if (video.readyState >= 2 && video.currentTime !== camera.lastTime) {
    camera.lastTime = video.currentTime;
    let landmarks = null;
    try {
      const result = camera.landmarker.detectForVideo(video, performance.now());
      landmarks = result?.landmarks?.[0] || null;
    } catch {
      landmarks = null;
    }
    const smooth = camera.smoother(landmarks);
    if (session?.camera && session.tracker && !session.paused) {
      const judged = session.tracker.update(smooth, performance.now());
      if (judged.justCompleted) addRep("camera");
      $("coachPanda").classList.toggle("is-good", Boolean(judged.goodForm));
      $("followStick").classList.toggle("is-good", Boolean(judged.goodForm));
      $("cameraStick").classList.toggle("is-good", Boolean(judged.goodForm));
      setFormHint(HINTS[judged.hint] || HINTS.move);
      drawPose(smooth, judged.goodForm);
      if (smooth) drawStickLive("stickCam", smooth);
      else clearStickLive("stickCam");
    } else {
      drawPose(smooth, false);
      if (smooth) drawStickLive("stickCam", smooth);
      else clearStickLive("stickCam");
    }
  }
  requestAnimationFrame(loopCamera);
}

function drawPose(landmarks, good) {
  const canvas = $("poseCanvas");
  const ctx = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(1, rect.width);
  const h = Math.max(1, rect.height);
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#F3F5EE";
  ctx.fillRect(0, 0, w, h);
  if (camera.showVideo && $("cam").readyState >= 2) {
    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage($("cam"), 0, 0, w, h);
    ctx.restore();
  }
  if (!landmarks) return;
  const pt = (name) => {
    const point = landmarks[LM[name]];
    if (!point) return null;
    return { x: (1 - point.x) * w, y: point.y * h };
  };
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = good ? "#E0A72E" : "#0E5C38";
  ctx.fillStyle = good ? "#FFF6D8" : "#FFF9F1";
  ctx.lineWidth = good ? 12 : 8;
  ctx.shadowColor = good ? "rgba(224, 167, 46, 0.95)" : "transparent";
  ctx.shadowBlur = good ? 18 : 0;
  for (const [a, b] of UPPER_LINKS) {
    const pa = pt(a);
    const pb = pt(b);
    if (!pa || !pb) continue;
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y);
    ctx.lineTo(pb.x, pb.y);
    ctx.stroke();
  }
  const nose = pt("nose");
  const leftEar = pt("lear");
  const rightEar = pt("rear");
  if (nose && leftEar && rightEar) {
    const radius = Math.max(16, Math.hypot(leftEar.x - rightEar.x, leftEar.y - rightEar.y) * 0.55);
    ctx.beginPath();
    ctx.arc(nose.x, nose.y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const name of ["nose", "ls", "rs", "le", "re", "lw", "rw"]) {
    const point = pt(name);
    if (!point) continue;
    ctx.beginPath();
    ctx.arc(point.x, point.y, name === "lw" || name === "rw" ? 11 : 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function renderCards() {
  const state = loadState();
  $("cardCount").textContent = `已解鎖 ${state.cards.length} / 4 張`;
  const grid = $("cardGrid");
  grid.innerHTML = CARDS.map((card) => {
    const open = state.cards.includes(card.id);
    const art = cardFaces(card).art;
    return `
      <button class="flip-card${card.id === 4 ? " is-gold" : ""}${open ? "" : " is-locked"}" type="button" data-card="${card.id}" aria-pressed="false" aria-label="${open ? `${card.title}，撳一下翻轉睇貼士` : `${card.title}，未解鎖，做完${card.need}就有`}">
        <span class="flip-inner">
          <span class="face front">
            <span class="art" data-art="${card.id}">
              <svg viewBox="0 0 320 180" aria-hidden="true">${art}</svg>
            </span>
            <span class="card-copy">
              <span class="card-title">${card.title}</span>
              <span class="card-state">${open ? "已解鎖・撳一下翻轉" : `未解鎖・做完「${card.need}」就有`}</span>
            </span>
          </span>
          <span class="face back" aria-hidden="true">
            <span class="back-kicker">港仔貼士</span>
            <span class="card-title">${card.title}</span>
            <span class="tip">${card.tip}</span>
          </span>
        </span>
      </button>`;
  }).join("");

  CARDS.forEach((card, index) => {
    const slot = grid.querySelector(`[data-art="${card.id}"]`);
    const probe = new Image();
    probe.onload = () => {
      if (!probe.naturalWidth || !slot.isConnected) return;
      slot.innerHTML = `<img src="${CARD_SRC[index]}" alt="${card.title}">`;
    };
    probe.src = CARD_SRC[index];
  });
}

function onCardClick(event) {
  const button = event.target.closest("[data-card]");
  if (!button) return;
  const id = Number(button.dataset.card);
  const card = CARDS.find((item) => item.id === id);
  const state = loadState();
  if (!state.cards.includes(id)) {
    say(`做完${card.need}，就可以解鎖呢張卡呀。`);
    return;
  }
  const flipped = button.classList.toggle("is-flipped");
  button.setAttribute("aria-pressed", String(flipped));
  const back = button.querySelector(".face.back");
  if (back) back.setAttribute("aria-hidden", String(!flipped));
  button.setAttribute("aria-label", flipped ? `${card.title}。${card.tip}` : `${card.title}，撳一下翻轉睇貼士`);
  if (flipped) say(card.tip);
}

function restoreCare() {
  try {
    const saved = JSON.parse(sessionStorage.getItem("silvermate-care") || "null");
    if (!saved || !saved.type || !CARE[saved.type]) return;
    care = saved;
    if (Date.now() >= care.endsAt) {
      care.fired = true;
      openCare();
    }
  } catch {
    care = null;
  }
  renderCare();
}

function draftFamilyUrl() {
  const care = document.querySelector("#linkForm input[name='care']:checked")?.value || "off";
  return familyUrl($("elderName").value, care);
}

function refreshFamilyDraft() {
  const url = draftFamilyUrl();
  $("linkOutput").value = url;
  const share = `開呢條連結，港仔就會叫你個名：\n${url}`;
  $("linkShare").href = `https://wa.me/?text=${encodeURIComponent(share)}`;
}

function openFamilyLink() {
  const profile = loadProfile();
  $("elderName").value = profile.name;
  const picked = profile.care === "30" || profile.care === "45" ? profile.care : "off";
  const radio = document.querySelector(`#linkForm input[name='care'][value='${picked}']`);
  if (radio) radio.checked = true;
  refreshFamilyDraft();
  $("linkStatus").textContent = "填好稱呼同提醒，條連結會即時更新。";
  $("linkModal").hidden = false;
  $("mainContent").inert = true;
  document.querySelector(".site-header").inert = true;
  document.querySelector(".site-footer").inert = true;
  document.body.style.overflow = "hidden";
  $("elderName").focus();
}

function closeFamilyLink() {
  $("linkModal").hidden = true;
  $("mainContent").inert = false;
  document.querySelector(".site-header").inert = false;
  document.querySelector(".site-footer").inert = false;
  document.body.style.overflow = "";
  $("btnFamilyLink").focus();
}

function applyFamilyDraft() {
  const care = document.querySelector("#linkForm input[name='care']:checked")?.value || "off";
  saveProfile({ name: $("elderName").value, care });
  refreshFamilyDraft();
  renderHome();
}

function init() {
  applyUrlProfile();
  decorateIcons();
  try { document.body.classList.toggle("large-text", localStorage.getItem("silvermate-large-text") === "on"); } catch { /* Optional preference. */ }
  loadVoices();
  renderPreferences();
  $("fontToggle").addEventListener("click", () => {
    const large = document.body.classList.toggle("large-text");
    try { localStorage.setItem("silvermate-large-text", large ? "on" : "off"); } catch { /* Optional preference. */ }
    renderPreferences();
  });
  $("voiceToggle").addEventListener("click", () => {
    setSpeechEnabled(!isSpeechEnabled());
    renderPreferences();
    if (isSpeechEnabled()) say("好呀，語音開咗。你想聽邊句，撳一下就得。");
  });
  window.addEventListener("silvermate-speech", (event) => {
    if (event.detail.state === "unavailable") {
      chime();
      renderPreferences();
      $("chatPresence").textContent = "呢部機未裝廣東話語音包，已自動切換為大字字幕＋柔和提示音模式";
      return;
    }
    $("chatPresence").textContent = event.detail.state === "speaking" ? "港仔講緊，文字都喺下面" : "唔使急住答，慢慢嚟";
  });
  window.addEventListener("silvermate-voices", renderPreferences);
  document.addEventListener("pointerdown", () => {
    loadVoices();
    renderPreferences();
  }, { once: true });
  mountPanda($("homePanda"), "home");
  mountAvatar($("coachAvatar"), "coach", "./public/panda-avatar-body.png");
  mountPanda($("cheerPanda"), "cheer");
  mountStick($("followStick"), "stickFollow");
  mountStick($("cameraStick"), "stickCam");
  mahjong = createMahjong($("mahjongGrid"), $("mahjongStatus"), say);
  $("mjReset").addEventListener("click", () => {
    mahjong.reset();
    say("呢關再嚟一次，慢慢記。");
  });
  $("mjNext").addEventListener("click", () => mahjong.next());
  companion = createCompanion({
    thread: $("chatThread"), choices: $("chatChoices"), prompt: $("chatPrompt"),
    form: $("chatForm"), input: $("chatInput"), replay: $("chatReplay"),
    notify: speak, navigate: showView, getProgress: () => loadState().today.completed.length,
  });

  document.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.dataset.go;
      if (target === "home") stopSpeak();
      showView(target);
    });
  });

  $("greetBtn").addEventListener("click", () => say($("greetText").textContent));
  document.querySelectorAll("[data-care]").forEach((button) => {
    button.addEventListener("click", () => startCare(button.dataset.care));
  });
  $("careCancel").addEventListener("click", () => {
    clearCare();
    say("好，我取消咗呢個提醒。");
  });
  $("careOk").addEventListener("click", closeCare);
  $("careHear").addEventListener("click", () => {
    if (care) say(named(CARE[care.type].text));
  });

  $("btnBegin").addEventListener("click", beginFromSafety);
  $("btnPause").addEventListener("click", toggleExercisePause);
  $("btnRep").addEventListener("click", () => addRep("manual"));
  $("btnReplay").addEventListener("click", () => {
    if (session) say(session.ex.cue);
  });
  $("btnCamera").addEventListener("click", () => {
    if (camera.running) {
      stopCamera();
      if (session) session.camera = false;
      updateCameraButtons();
      setFormHint(HINTS.move);
      return;
    }
    startCamera();
  });
  $("btnFollow").addEventListener("click", () => {
    stopCamera();
    if (session) session.camera = false;
    updateCameraButtons();
    setFormHint("而家係純跟做。跟住港仔節奏做，或者撳「我做完一次」。");
  });
  $("btnMirror").addEventListener("click", () => {
    camera.showVideo = !camera.showVideo;
    updateCameraButtons();
  });
  $("btnBackExercise").addEventListener("click", () => {
    stopSpeak();
    showView("home");
  });

  $("cardGrid").addEventListener("click", onCardClick);
  $("btnFamilyLink").addEventListener("click", openFamilyLink);
  $("linkForm").addEventListener("input", applyFamilyDraft);
  $("linkForm").addEventListener("submit", (event) => event.preventDefault());
  $("linkCopy").addEventListener("click", async () => {
    const url = draftFamilyUrl();
    applyFamilyDraft();
    try {
      await navigator.clipboard.writeText(url);
      $("linkStatus").textContent = "連結複製咗，可以傳俾屋企人。";
    } catch {
      $("linkOutput").focus();
      $("linkOutput").select();
      $("linkStatus").textContent = "呢部機未複製到，長撳上面條連結就可以複製。";
    }
  });
  $("linkClose").addEventListener("click", closeFamilyLink);
  $("linkModal").addEventListener("click", (event) => {
    if (event.target === $("linkModal")) closeFamilyLink();
  });

  $("btnDemoUnlock").addEventListener("click", () => {
    unlockAllDemo();
    renderCards();
    say("四張卡都解鎖咗，撳一下可以翻轉睇貼士。");
  });
  $("btnReset").addEventListener("click", () => {
    if (!resetArmed) {
      resetArmed = true;
      $("btnReset").textContent = "再撳一次，確認清空圖鑑";
      window.setTimeout(() => {
        resetArmed = false;
        $("btnReset").textContent = "清空圖鑑紀錄";
      }, 4000);
      return;
    }
    resetArmed = false;
    $("btnReset").textContent = "清空圖鑑紀錄";
    clearProgress();
    renderCards();
    renderHome();
    say("圖鑑已經清空，可以重新收集。");
  });

  window.speechSynthesis?.addEventListener("voiceschanged", renderHome);
  window.setInterval(tickCare, 250);
  document.addEventListener("visibilitychange", tickCare);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !$("linkModal").hidden) closeFamilyLink();
    else if (event.key === "Escape" && !$("careModal").hidden) closeCare();
    if (event.key === "Tab" && !$("linkModal").hidden) {
      const first = $("elderName");
      const last = $("linkClose");
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    if (event.key === "Tab" && !$("careModal").hidden) {
      const first = $("careHear");
      const last = $("careOk");
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  restoreCare();
  renderHome();
  showView("home");
}

init();
