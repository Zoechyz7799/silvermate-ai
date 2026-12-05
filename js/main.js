import { CARE, CHATS, EXERCISES, GREETING, PHASES, PRAISES } from "./content.js";
import { CARDS, cardFaces } from "./cards.js";
import { chime } from "./chime.js";
import { mountPanda, releasePanda, startPhase } from "./panda.js";
import { UPPER_LINKS, LM, createRepTracker, createSmoother } from "./pose.js";
import { loadVoices, speak, stopSpeak, voiceLabel } from "./speech.js";
import { clearProgress, loadState, markDone, unlockAllDemo } from "./storage.js";

const CARD_SRC = [
  "./public/cards/card1.png",
  "./public/cards/card2.png",
  "./public/cards/card3.png",
  "./public/cards/card4.png",
];

const MP_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21";
const WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

const $ = (id) => document.getElementById(id);

let currentView = "home";
let session = null;
let care = null;
let resetArmed = false;
let camGen = 0;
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

function showView(name) {
  if (currentView === "exercise" && name !== "exercise") teardownExercise();
  currentView = name;
  document.querySelectorAll(".view").forEach((view) => {
    view.classList.toggle("is-active", view.dataset.view === name);
  });
  if (name === "home") renderHome();
  if (name === "cards") renderCards();
  window.scrollTo(0, 0);
}

function renderHome() {
  const state = loadState();
  const names = state.today.completed
    .map((id) => EXERCISES.find((item) => item.id === id)?.short)
    .filter(Boolean);
  $("todayLine").textContent = names.length
    ? `今日完成咗：${names.join("、")}`
    : "今日未開始，撳下面一齊做啦。";
  $("homeCards").textContent = `已解鎖圖鑑 ${state.cards.length} / 4 張`;
  $("voiceLine").textContent = voiceLabel();
}

function renderCelebrate() {
  const state = loadState();
  $("celebrateText").textContent = state.cards.includes(4)
    ? "四式都做完喇！金邊大合照解鎖咗。記得飲返杯暖水。"
    : "今日練完喇，你真係好叻！記得飲返杯暖水。";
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
  $("careText").textContent = item.text;
  $("careModal").hidden = false;
  say(item.text);
  $("careOk").focus();
}

function closeCare() {
  $("careModal").hidden = true;
  clearCare();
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
    concluded: false,
    lastRepAt: 0,
    tracker: createRepTracker(ex.id),
  };
  camera.smoother = createSmoother();
  $("coachPanda").classList.remove("is-good");
  updateExerciseUI();
  setFormHint(HINTS.move);
  schedulePhase(0);
  window.setTimeout(() => {
    if (session && session.index === index && !session.concluded) say(ex.cue);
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
  session.phaseTimer = window.setTimeout(() => {
    if (!session || session.phaseStopped) return;
    if (phase.rep && !session.camera) addRep("auto");
    if (session && !session.phaseStopped && session.reps < 3) schedulePhase(index + 1);
  }, phase.ms);
}

function addRep(source) {
  if (!session || session.phaseStopped || session.reps >= 3) return;
  const now = performance.now();
  if (source !== "auto" && now - session.lastRepAt < 700) return;
  if (source === "auto" && now - session.lastRepAt < 700) return;
  session.lastRepAt = now;
  session.reps += 1;
  chime();
  updateRepUI();
  $("coachPanda").classList.add("is-good");
  window.setTimeout(() => $("coachPanda")?.classList.remove("is-good"), 700);
  say(PRAISES[(session.reps - 1) % PRAISES.length]);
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
    say("四式都做完喇，你真係好叻！記得飲返杯暖水。");
    const state = loadState();
    $("celebrateText").textContent = state.cards.includes(4)
      ? "四式都做完喇！金邊大合照解鎖咗。記得飲返杯暖水。"
      : "今日練完喇，你真係好叻！記得飲返杯暖水。";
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
  $("repCount").textContent = `完成 ${reps} / 3 次`;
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
}

function setFormHint(text) {
  $("formHint").textContent = text;
}

function teardownExercise() {
  clearTimeout(session?.phaseTimer);
  clearTimeout(session?.nextTimer);
  releasePanda("coach");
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
  setFormHint("載入緊動作偵測，請稍等一陣。畫面唔會離開呢部機。");
  try {
    if (!camera.landmarker) {
      const vision = await import(MP_URL);
      const files = await vision.FilesetResolver.forVisionTasks(WASM_URL);
      const options = (delegate) => ({
        baseOptions: { modelAssetPath: MODEL_URL, delegate },
        runningMode: "VIDEO",
        numPoses: 1,
        minPoseDetectionConfidence: 0.4,
        minPosePresenceConfidence: 0.4,
        minTrackingConfidence: 0.4,
      });
      try {
        camera.landmarker = await vision.PoseLandmarker.createFromOptions(files, options("GPU"));
      } catch {
        camera.landmarker = await vision.PoseLandmarker.createFromOptions(files, options("CPU"));
      }
    }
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
    say("鏡頭未開到。你可以繼續純跟做，一樣做得完。");
    setFormHint("鏡頭未開到，而家用緊純跟做。");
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
    if (session?.camera && session.tracker) {
      const judged = session.tracker.update(smooth, performance.now());
      if (judged.justCompleted) addRep("camera");
      $("coachPanda").classList.toggle("is-good", Boolean(judged.goodForm));
      setFormHint(HINTS[judged.hint] || HINTS.move);
      drawPose(smooth, judged.goodForm);
    } else {
      drawPose(smooth, false);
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
  ctx.fillStyle = "#EFE2CF";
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

function init() {
  loadVoices();
  mountPanda($("homePanda"), "home");
  mountPanda($("coachPanda"), "coach");
  mountPanda($("cheerPanda"), "cheer");
  $("greetText").textContent = GREETING;

  document.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.dataset.go;
      if (target === "home") stopSpeak();
      showView(target);
    });
  });

  $("greetBtn").addEventListener("click", () => say(GREETING));
  document.querySelectorAll("[data-chat]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = CHATS[Number(button.dataset.chat)];
      $("chatReply").textContent = item.reply;
      say(item.reply);
    });
  });
  document.querySelectorAll("[data-care]").forEach((button) => {
    button.addEventListener("click", () => startCare(button.dataset.care));
  });
  $("careCancel").addEventListener("click", () => {
    clearCare();
    say("好，我取消咗呢個提醒。");
  });
  $("careOk").addEventListener("click", closeCare);
  $("careHear").addEventListener("click", () => {
    if (care) say(CARE[care.type].text);
  });

  $("btnBegin").addEventListener("click", beginFromSafety);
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
    if (event.key === "Escape" && !$("careModal").hidden) closeCare();
  });

  restoreCare();
  renderHome();
  showView("home");
}

init();
