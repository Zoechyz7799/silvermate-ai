const drives = new Map();
let started = false;

function petals(prefix) {
  let shapes = "";
  for (let i = 0; i < 5; i += 1) {
    shapes += `<ellipse cx="0" cy="-12" rx="4.4" ry="8.2" transform="rotate(${i * 72})" fill="#F7F4EC" stroke="#1C1915" stroke-width="1.2"/>`;
  }
  return `<g class="flower" transform="translate(198,264)" aria-hidden="true">${shapes}<circle r="3.6" fill="#E15A4A" stroke="#1C1915" stroke-width="1"/></g>`;
}

function arm(prefix, side, x) {
  return `
    <g class="arm-${side}" transform="translate(${x},214)">
      <g class="upper">
        <path d="M-19 0 Q-23 30 -8 51 H8 Q23 30 19 0 Z" fill="url(#${prefix}-jg)" stroke="#1C1915" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M-21 34 Q0 42 21 34 L19 52 Q0 60 -19 52 Z" fill="#F3E2C0" stroke="#1C1915" stroke-width="2.2"/>
        <circle cx="0" cy="58" r="15" fill="#24242A" stroke="#1C1915" stroke-width="2.4"/>
        <g class="fore" transform="translate(0,58)">
          <rect x="-14" y="0" width="28" height="44" rx="13" fill="#2B8650" stroke="#1C1915" stroke-width="2.4"/>
          <rect x="-14" y="30" width="28" height="13" rx="6" fill="#F3E2C0" stroke="#1C1915" stroke-width="2"/>
          <ellipse cx="0" cy="49" rx="14" ry="12" fill="#24242A" stroke="#1C1915" stroke-width="2.2"/>
        </g>
      </g>
    </g>`;
}

export function pandaSvg(prefix) {
  return `
  <svg class="panda-svg" data-panda="${prefix}" viewBox="0 0 320 470" role="img" aria-label="港仔熊貓">
    <defs>
      <linearGradient id="${prefix}-jg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#4B9F73"/>
        <stop offset="100%" stop-color="#24714A"/>
      </linearGradient>
      <linearGradient id="${prefix}-face" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFFDF6"/>
        <stop offset="100%" stop-color="#F5EAD4"/>
      </linearGradient>
    </defs>
    <ellipse cx="160" cy="450" rx="76" ry="9" fill="#1C1915" opacity="0.12"/>
    <g class="bob">
      <rect x="116" y="330" width="38" height="70" rx="17" fill="#33343A" stroke="#1C1915" stroke-width="2.4"/>
      <rect x="166" y="330" width="38" height="70" rx="17" fill="#33343A" stroke="#1C1915" stroke-width="2.4"/>
      <rect x="120" y="384" width="30" height="13" rx="4" fill="#FFFDF6"/>
      <rect x="170" y="384" width="30" height="13" rx="4" fill="#FFFDF6"/>
      <ellipse cx="134" cy="414" rx="30" ry="15" fill="#202126" stroke="#1C1915" stroke-width="2.2"/>
      <ellipse cx="186" cy="414" rx="30" ry="15" fill="#202126" stroke="#1C1915" stroke-width="2.2"/>
      <rect x="108" y="415" width="50" height="7" rx="3" fill="#FAF8F2"/>
      <rect x="162" y="415" width="50" height="7" rx="3" fill="#FAF8F2"/>

      <path d="M120 210 Q160 232 200 210 C232 234 232 296 214 344 H106 C88 296 88 234 120 210 Z" fill="url(#${prefix}-jg)" stroke="#1C1915" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M120 210 Q160 242 200 210" fill="none" stroke="#F3E2C0" stroke-width="8" stroke-linecap="round"/>
      <path d="M130 214 Q160 244 190 214" fill="none" stroke="#146C43" stroke-width="3" stroke-linecap="round"/>
      <path d="M132 338 H188 L182 350 H138 Z" fill="#F3E2C0" stroke="#1C1915" stroke-width="2"/>
      <g fill="#F7F1E4" stroke="#1C1915" stroke-width="1.6">
        <circle cx="160" cy="242" r="6"/>
        <circle cx="160" cy="262" r="6"/>
        <circle cx="160" cy="282" r="6"/>
        <circle cx="160" cy="302" r="6"/>
      </g>
      <path d="M150 238 h20 M150 258 h20 M150 278 h20" stroke="#1C1915" stroke-width="2"/>
      ${petals(prefix)}
      <g class="sash">
        <rect x="96" y="306" width="128" height="9" fill="#D23B3B"/>
        <rect x="96" y="315" width="128" height="7" fill="#F7F4EE"/>
        <rect x="96" y="322" width="128" height="9" fill="#2C5FBF"/>
        <g transform="translate(210,316)">
          <ellipse cx="-12" cy="0" rx="13" ry="8" fill="#D23B3B" stroke="#1C1915" stroke-width="1.6"/>
          <ellipse cx="12" cy="0" rx="13" ry="8" fill="#2C5FBF" stroke="#1C1915" stroke-width="1.6"/>
          <circle r="5.5" fill="#F7F4EE" stroke="#1C1915" stroke-width="1.6"/>
          <path d="M-3 5 L-16 62 L-4 58 Z" fill="#D23B3B" stroke="#1C1915" stroke-width="1.4"/>
          <path d="M3 5 L8 68 L18 60 Z" fill="#2C5FBF" stroke="#1C1915" stroke-width="1.4"/>
          <path d="M-8 20 L-12 52" stroke="#F7F4EE" stroke-width="3"/>
          <path d="M8 22 L12 54" stroke="#F7F4EE" stroke-width="3"/>
        </g>
      </g>

      ${arm(prefix, "l", 116)}
      ${arm(prefix, "r", 204)}

      <ellipse cx="160" cy="200" rx="28" ry="15" fill="#F4EFE6" stroke="#1C1915" stroke-width="2.2"/>
      <ellipse cx="106" cy="78" rx="27" ry="25" fill="#1D1D20" stroke="#1C1915" stroke-width="2.4"/>
      <ellipse cx="214" cy="78" rx="27" ry="25" fill="#1D1D20" stroke="#1C1915" stroke-width="2.4"/>
      <ellipse cx="106" cy="80" rx="12" ry="12" fill="#3A3A3A"/>
      <ellipse cx="214" cy="80" rx="12" ry="12" fill="#3A3A3A"/>
      <ellipse cx="160" cy="126" rx="76" ry="68" fill="url(#${prefix}-face)" stroke="#1C1915" stroke-width="2.8"/>
      <g class="patches">
        <ellipse cx="126" cy="122" rx="24" ry="29" fill="#1D1D20" transform="rotate(-12 126 122)"/>
        <ellipse cx="194" cy="122" rx="24" ry="29" fill="#1D1D20" transform="rotate(12 194 122)"/>
      </g>
      <g class="eyes">
        <ellipse cx="124" cy="120" rx="11" ry="12" fill="#fff"/>
        <ellipse cx="196" cy="120" rx="11" ry="12" fill="#fff"/>
        <circle cx="127" cy="122" r="5.4" fill="#1B1B1B"/>
        <circle cx="193" cy="122" r="5.4" fill="#1B1B1B"/>
        <circle cx="129" cy="119" r="2.2" fill="#fff"/>
        <circle cx="195" cy="119" r="2.2" fill="#fff"/>
      </g>
      <ellipse cx="160" cy="146" rx="9" ry="6" fill="#1B1B1B"/>
      <path d="M141 158 Q160 177 179 158 Q160 171 141 158 Z" fill="#1B1B1B"/>
      <ellipse cx="160" cy="165" rx="8" ry="5" fill="#D96F6B"/>
      <ellipse cx="112" cy="150" rx="10" ry="6" fill="#F0B4A4" opacity="0.8"/>
      <ellipse cx="208" cy="150" rx="10" ry="6" fill="#F0B4A4" opacity="0.8"/>
    </g>
  </svg>`;
}

const avatars = new Map();

function poseToPoints(pose, W, H) {
  const shoulderY = H * 0.35;
  const spread = W * 0.15;
  const upper = W * 0.26;
  const fore = W * 0.26;
  const shoulders = [
    { x: W / 2 - spread, y: shoulderY },
    { x: W / 2 + spread, y: shoulderY },
  ];
  return shoulders.map((shoulder, index) => {
    const sign = index === 0 ? 1 : -1;
    const a1 = (sign * pose.raise * Math.PI) / 180;
    const a2 = (sign * (pose.raise + pose.bend) * Math.PI) / 180;
    const elbow = {
      x: shoulder.x - Math.sin(a1) * upper,
      y: shoulder.y + Math.cos(a1) * upper,
    };
    const wrist = {
      x: elbow.x - Math.sin(a2) * fore,
      y: elbow.y + Math.cos(a2) * fore,
    };
    return { shoulder, elbow, wrist };
  });
}

function landmarksToPoints(landmarks, W, H) {
  const at = (index) => {
    const p = landmarks?.[index];
    return p ? { x: p.x * W, y: p.y * H } : null;
  };
  return [
    { shoulder: at(11), elbow: at(13), wrist: at(15) },
    { shoulder: at(12), elbow: at(14), wrist: at(16) },
  ];
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.src = src;
  });
}

function paintAvatar(canvas, entry, pose, good) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  // Keep the complete arm sweep inside the stage, including the widest circle.
  ctx.save();
  ctx.translate(W * 0.12, H * 0.07);
  ctx.scale(0.76, 0.76);
  ctx.fillStyle = "rgba(28,25,21,0.10)";
  ctx.beginPath();
  ctx.ellipse(W / 2, H * 0.94, W * 0.25, H * 0.035, 0, 0, Math.PI * 2);
  ctx.fill();

  const shoulderY = H * 0.50;
  const spread = W * 0.28;
  const baseH = W * 0.46;
  const squash = 1 - Math.min(0.28, Math.max(0, pose.bend) / 500);
  const drawArm = (img, side) => {
    const h = baseH * squash;
    const w = h * (img.width / img.height);
    const pivotX = side === "l" ? w * 0.88 : w * 0.12;
    const pivotY = h * 0.06;
    const sign = side === "l" ? 1 : -1;
    const angle = (sign * (pose.raise * 0.72 + pose.bend * 0.12) * Math.PI) / 180;
    const sx = W / 2 + sign * -spread;
    ctx.save();
    ctx.translate(sx, shoulderY);
    ctx.rotate(angle);
    ctx.drawImage(img, -pivotX, -pivotY, w, h);
    ctx.restore();
  };
  const bw = W * 0.66;
  const bh = bw * (entry.image.height / entry.image.width);
  drawArm(entry.armL, "l");
  drawArm(entry.armR, "r");
  // The original shoulders cover the sprite joints, rather than exposing square cuts.
  ctx.drawImage(entry.image, W / 2 - bw / 2, H * 0.04, bw, bh);
  if (good) {
    ctx.strokeStyle = "rgba(231,184,74,0.85)";
    ctx.lineWidth = W * 0.018;
    ctx.beginPath();
    ctx.arc(W / 2, H * 0.46, W * 0.40, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function mountAvatar(canvas, prefix, src) {
  Promise.all([
    loadImage(src),
    loadImage("./public/panda-arm-l.png"),
    loadImage("./public/panda-arm-r.png"),
  ]).then(([image, armL, armR]) => {
    avatars.set(prefix, { canvas, image, armL, armR });
  });
  canvas.dataset.move = "idle";
  canvas.dataset.live = "0";
  ensureLoop();
}

function stickSvg(prefix) {
  return `
  <svg class="stick-svg" data-stick="${prefix}" viewBox="0 0 200 240" role="img" aria-label="動作火柴人">
    <ellipse cx="100" cy="228" rx="46" ry="7" fill="#1C1915" opacity="0.12"/>
    <g class="bob">
      <circle cx="100" cy="44" r="25" fill="#FFFDF6" stroke="#23634F" stroke-width="4"/>
      <line x1="100" y1="69" x2="100" y2="152" stroke="#0E5C38" stroke-width="9" stroke-linecap="round"/>
      <line x1="70" y1="84" x2="130" y2="84" stroke="#0E5C38" stroke-width="8" stroke-linecap="round"/>
      <line class="stick-upper-l" x1="70" y1="84" x2="70" y2="136" stroke="#0E5C38" stroke-width="9" stroke-linecap="round"/>
      <line class="stick-fore-l" x1="70" y1="136" x2="70" y2="188" stroke="#0E5C38" stroke-width="9" stroke-linecap="round"/>
      <line class="stick-upper-r" x1="130" y1="84" x2="130" y2="136" stroke="#0E5C38" stroke-width="9" stroke-linecap="round"/>
      <line class="stick-fore-r" x1="130" y1="136" x2="130" y2="188" stroke="#0E5C38" stroke-width="9" stroke-linecap="round"/>
      <circle class="stick-paw-l" cx="70" cy="188" r="8" fill="#E7B84A" stroke="#1C1915" stroke-width="2"/>
      <circle class="stick-paw-r" cx="130" cy="188" r="8" fill="#E7B84A" stroke="#1C1915" stroke-width="2"/>
      <circle cx="86" cy="152" r="4" fill="#E7B84A"/>
      <circle cx="114" cy="152" r="4" fill="#E7B84A"/>
    </g>
  </svg>`;
}

export function mountStick(el, prefix, move = "idle") {
  el.innerHTML = stickSvg(prefix);
  const svg = el.querySelector("svg");
  if (!svg) return;
  svg.dataset.move = move;
  svg.dataset.live = "0";
  ensureLoop();
}

function paintStick(svg, points) {
  const setLine = (name, a, b) => {
    const line = svg.querySelector(`.stick-${name}`);
    if (!line || !a || !b) return;
    line.setAttribute("x1", a.x.toFixed(1));
    line.setAttribute("y1", a.y.toFixed(1));
    line.setAttribute("x2", b.x.toFixed(1));
    line.setAttribute("y2", b.y.toFixed(1));
  };
  points.forEach((point, index) => {
    const side = index === 0 ? "l" : "r";
    setLine(`upper-${side}`, point.shoulder, point.elbow);
    setLine(`fore-${side}`, point.elbow, point.wrist);
    const paw = svg.querySelector(`.stick-paw-${side}`);
    if (paw && point.wrist) {
      paw.setAttribute("cx", point.wrist.x.toFixed(1));
      paw.setAttribute("cy", point.wrist.y.toFixed(1));
    }
  });
}

export function drawStickLive(prefix, landmarks) {
  const svg = document.querySelector(`[data-stick="${prefix}"]`);
  if (!svg || !landmarks) return;
  svg.dataset.live = "1";
  const fitSegment = (base, from, to) => {
    if (!from || !to) return base;
    const dx = -(to.x - from.x);
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy) || 1;
    return { x: base.x + dx / length * 52, y: base.y + dy / length * 52 };
  };
  const points = [[11, 13, 15], [12, 14, 16]].map(([s, e, w], index) => {
    const shoulder = { x: index === 0 ? 70 : 130, y: 84 };
    const elbow = fitSegment(shoulder, landmarks[s], landmarks[e]);
    const wrist = fitSegment(elbow, landmarks[e], landmarks[w]);
    return { shoulder, elbow, wrist };
  });
  paintStick(svg, points);
}

export function clearStickLive(prefix) {
  const svg = document.querySelector(`[data-stick="${prefix}"]`);
  if (svg) svg.dataset.live = "0";
}

function poseFromPhase(move, phase, t) {
  const k = Math.min(1, Math.max(0, t));
  if (move === "curl") {
    if (phase === "up") return { raise: 24, bend: 12 + k * 130 };
    if (phase === "down") return { raise: 24, bend: 142 - k * 128 };
    return { raise: 24, bend: 8 };
  }
  if (move === "raise") {
    if (phase === "up") return { raise: 24 + k * 136, bend: 8 };
    if (phase === "down") return { raise: 160 - k * 136, bend: 8 };
    return { raise: 24, bend: 6 };
  }
  if (move === "breath") {
    if (phase === "up") return { raise: 24 + k * 136, bend: 10 };
    if (phase === "out") return { raise: 160 - k * 64, bend: 14 };
    if (phase === "down") return { raise: 96 - k * 72, bend: 10 };
    return { raise: 24, bend: 6 };
  }
  if (phase === "up") return { raise: 24 + k * 134, bend: 14 };
  if (phase === "out") return { raise: 158 - k * 70, bend: 16 };
  if (phase === "down") return { raise: 88 - k * 64, bend: 10 };
  return { raise: 24, bend: 8 };
}

function poseFromLoop(move, p) {
  const s = Math.sin(p * Math.PI * 2);
  if (move === "idle") return { raise: 18 + s * 3, bend: 6 };
  return poseFromPhase(move, ["ready", "up", "out", "down"][Math.floor(p * 4) % 4] || "ready", (p * 4) % 1);
}

function applyPose(svg, pose) {
  for (const side of ["l", "r"]) {
    const sign = side === "l" ? 1 : -1;
    const upper = svg.querySelector(`.arm-${side} .upper`);
    const fore = svg.querySelector(`.arm-${side} .fore`);
    if (!upper || !fore) return;
    upper.setAttribute("transform", `rotate(${sign * pose.raise})`);
    fore.setAttribute("transform", `translate(0 46) rotate(${sign * pose.bend})`);
  }
  const bob = svg.querySelector(".bob");
  if (!bob) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const y = reduce ? 0 : Math.sin(performance.now() / 520) * 2.2;
  bob.setAttribute("transform", `translate(0 ${y.toFixed(2)})`);
}

function tick(now) {
  document.querySelectorAll("[data-panda]").forEach((svg) => {
    if (svg.closest(".panda-wrap")?.dataset.photo === "1") return;
    const prefix = svg.getAttribute("data-panda");
    const drive = drives.get(prefix);
    let pose;
    if (drive) {
      const t = Math.min(1, ((drive.pausedAt ?? now) - drive.start) / drive.ms);
      pose = poseFromPhase(drive.move, drive.phase, t);
    } else {
      const move = svg.dataset.move || "idle";
      const dur = move === "breath" ? 7000 : move === "idle" ? 3600 : 4200;
      pose = poseFromLoop(move, (now % dur) / dur);
    }
    applyPose(svg, pose);
  });
  document.querySelectorAll("[data-stick]").forEach((svg) => {
    if (svg.dataset.live === "1") return;
    const prefix = svg.getAttribute("data-stick");
    const drive = drives.get(prefix);
    let pose;
    if (drive) {
      const t = Math.min(1, ((drive.pausedAt ?? now) - drive.start) / drive.ms);
      pose = poseFromPhase(drive.move, drive.phase, t);
    } else {
      const move = svg.dataset.move || "idle";
      const dur = move === "breath" ? 7000 : move === "idle" ? 3600 : 4200;
      pose = poseFromLoop(move, (now % dur) / dur);
    }
    paintStick(svg, poseToPoints(pose, 200, 240));
  });
  avatars.forEach((entry, prefix) => {
    const canvas = entry.canvas;
    if (canvas.dataset.live === "1") return;
    const drive = drives.get(prefix);
    let pose;
    if (drive) {
      const t = Math.min(1, ((drive.pausedAt ?? now) - drive.start) / drive.ms);
      pose = poseFromPhase(drive.move, drive.phase, t);
    } else {
      const move = canvas.dataset.move || "idle";
      const dur = move === "breath" ? 7000 : move === "idle" ? 3600 : 4200;
      pose = poseFromLoop(move, (now % dur) / dur);
    }
    const good = Boolean(canvas.parentElement?.classList.contains("is-good"));
    paintAvatar(canvas, entry, pose, good);
  });
  requestAnimationFrame(tick);
}

function ensureLoop() {
  if (started) return;
  started = true;
  requestAnimationFrame(tick);
}

export function mountPanda(el, prefix, keepAnimation = false) {
  el.innerHTML = pandaSvg(prefix);
  el.dataset.photo = "0";
  ensureLoop();
  if (keepAnimation) return;
  const probe = new Image();
  probe.onload = () => {
    if (!probe.naturalWidth) return;
    el.dataset.photo = "1";
    el.innerHTML = `<img class="panda-photo" src="./public/panda-coach.png" alt="港仔熊貓穿綠色唐裝，笑住同大家打招呼">`;
  };
  probe.src = "./public/panda-coach.png";
}

export function startPhase(prefix, move, phase, ms) {
  drives.set(prefix, { move, phase, ms, start: performance.now() });
}

export function pausePanda(prefix, paused) {
  const drive = drives.get(prefix);
  if (!drive) return;
  if (paused && drive.pausedAt == null) drive.pausedAt = performance.now();
  if (!paused && drive.pausedAt != null) {
    drive.start += performance.now() - drive.pausedAt;
    delete drive.pausedAt;
  }
}

export function releasePanda(prefix) {
  drives.delete(prefix);
}
