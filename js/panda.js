const drives = new Map();
let started = false;

function petals(prefix) {
  let shapes = "";
  for (let i = 0; i < 5; i += 1) {
    shapes += `<ellipse cx="0" cy="-12" rx="4.4" ry="8.2" transform="rotate(${i * 72})" fill="#F7F4EC" stroke="#1C1915" stroke-width="1.2"/>`;
  }
  return `<g class="flower" transform="translate(126,268)" aria-hidden="true">${shapes}<circle r="3.6" fill="#E15A4A" stroke="#1C1915" stroke-width="1"/></g>`;
}

function arm(prefix, side, x) {
  return `
    <g class="arm-${side}" transform="translate(${x},208)">
      <g class="upper">
        <rect x="-17" y="4" width="34" height="44" rx="15" fill="url(#${prefix}-jg)" stroke="#1C1915" stroke-width="2.4"/>
        <circle cx="0" cy="46" r="13" fill="#267846" stroke="#1C1915" stroke-width="2.4"/>
        <g class="fore" transform="translate(0,46)">
          <rect x="-15" y="0" width="30" height="46" rx="14" fill="#2B8650" stroke="#1C1915" stroke-width="2.4"/>
          <rect x="-15" y="28" width="30" height="15" rx="7" fill="#F4E3C4" stroke="#1C1915" stroke-width="2"/>
          <ellipse cx="0" cy="50" rx="15" ry="13" fill="#1B1B1B" stroke="#1C1915" stroke-width="2.2"/>
        </g>
      </g>
    </g>`;
}

export function pandaSvg(prefix) {
  return `
  <svg class="panda-svg" data-panda="${prefix}" viewBox="0 0 320 470" role="img" aria-label="港仔熊貓">
    <defs>
      <linearGradient id="${prefix}-jg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3C9B62"/>
        <stop offset="100%" stop-color="#1E7344"/>
      </linearGradient>
      <linearGradient id="${prefix}-face" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFF9F2"/>
        <stop offset="100%" stop-color="#F3E6D4"/>
      </linearGradient>
    </defs>
    <ellipse cx="160" cy="448" rx="74" ry="10" fill="#1C1915" opacity="0.12"/>
    <g class="bob">
      <rect x="116" y="332" width="36" height="70" rx="16" fill="#2A2E34" stroke="#1C1915" stroke-width="2.4"/>
      <rect x="168" y="332" width="36" height="70" rx="16" fill="#2A2E34" stroke="#1C1915" stroke-width="2.4"/>
      <rect x="118" y="384" width="32" height="12" rx="4" fill="#F7F3EA"/>
      <rect x="170" y="384" width="32" height="12" rx="4" fill="#F7F3EA"/>
      <ellipse cx="134" cy="412" rx="28" ry="14" fill="#1A1C1F" stroke="#1C1915" stroke-width="2.2"/>
      <ellipse cx="186" cy="412" rx="28" ry="14" fill="#1A1C1F" stroke="#1C1915" stroke-width="2.2"/>
      <rect x="110" y="414" width="48" height="7" rx="3" fill="#F7F4EE"/>
      <rect x="162" y="414" width="48" height="7" rx="3" fill="#F7F4EE"/>

      <path d="M122 214 C92 246 90 300 108 340 H212 C230 300 228 246 198 214 Q160 246 122 214 Z" fill="url(#${prefix}-jg)" stroke="#1C1915" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M146 214 Q160 248 174 214" fill="none" stroke="#146C43" stroke-width="4" stroke-linecap="round"/>
      <path d="M128 206 Q160 238 192 206" fill="none" stroke="#F4E3C4" stroke-width="8" stroke-linecap="round"/>
      <g fill="#F7F1E4" stroke="#1C1915" stroke-width="1.6">
        <circle cx="160" cy="236" r="5.5"/>
        <circle cx="160" cy="256" r="5.5"/>
        <circle cx="160" cy="276" r="5.5"/>
      </g>
      ${petals(prefix)}
      <g class="sash">
        <rect x="96" y="302" width="128" height="8" fill="#D23B3B"/>
        <rect x="96" y="310" width="128" height="7" fill="#F7F4EE"/>
        <rect x="96" y="317" width="128" height="8" fill="#2C5FBF"/>
        <g transform="translate(118,312)">
          <ellipse cx="-12" cy="0" rx="13" ry="8" fill="#D23B3B" stroke="#1C1915" stroke-width="1.6"/>
          <ellipse cx="12" cy="0" rx="13" ry="8" fill="#2C5FBF" stroke="#1C1915" stroke-width="1.6"/>
          <circle r="5.5" fill="#F7F4EE" stroke="#1C1915" stroke-width="1.6"/>
          <path d="M-3 5 L-16 58 L-4 54 Z" fill="#D23B3B" stroke="#1C1915" stroke-width="1.4"/>
          <path d="M3 5 L8 62 L18 54 Z" fill="#2C5FBF" stroke="#1C1915" stroke-width="1.4"/>
          <path d="M-8 20 L-12 48" stroke="#F7F4EE" stroke-width="3"/>
          <path d="M8 22 L12 50" stroke="#F7F4EE" stroke-width="3"/>
        </g>
      </g>

      ${arm(prefix, "l", 116)}
      ${arm(prefix, "r", 204)}

      <ellipse cx="160" cy="198" rx="30" ry="16" fill="#F4EFE6" stroke="#1C1915" stroke-width="2.2"/>
      <ellipse cx="108" cy="78" rx="26" ry="24" fill="#1B1B1B" stroke="#1C1915" stroke-width="2.4"/>
      <ellipse cx="212" cy="78" rx="26" ry="24" fill="#1B1B1B" stroke="#1C1915" stroke-width="2.4"/>
      <ellipse cx="108" cy="80" rx="12" ry="12" fill="#3A3A3A"/>
      <ellipse cx="212" cy="80" rx="12" ry="12" fill="#3A3A3A"/>
      <ellipse cx="160" cy="126" rx="76" ry="68" fill="url(#${prefix}-face)" stroke="#1C1915" stroke-width="2.6"/>
      <g class="patches">
        <ellipse cx="126" cy="124" rx="24" ry="28" fill="#1B1B1B" transform="rotate(-12 126 124)"/>
        <ellipse cx="194" cy="124" rx="24" ry="28" fill="#1B1B1B" transform="rotate(12 194 124)"/>
      </g>
      <g class="eyes">
        <ellipse cx="124" cy="122" rx="10" ry="11" fill="#fff"/>
        <ellipse cx="196" cy="122" rx="10" ry="11" fill="#fff"/>
        <circle cx="127" cy="124" r="5.2" fill="#1B1B1B"/>
        <circle cx="193" cy="124" r="5.2" fill="#1B1B1B"/>
        <circle cx="129" cy="121" r="2" fill="#fff"/>
        <circle cx="195" cy="121" r="2" fill="#fff"/>
      </g>
      <ellipse cx="160" cy="146" rx="8" ry="5.5" fill="#1B1B1B"/>
      <path d="M142 158 Q160 176 178 158 Q160 170 142 158 Z" fill="#1B1B1B"/>
      <ellipse cx="160" cy="166" rx="8" ry="5" fill="#E07A78"/>
      <ellipse cx="112" cy="150" rx="10" ry="6" fill="#F0B4A4" opacity="0.85"/>
      <ellipse cx="208" cy="150" rx="10" ry="6" fill="#F0B4A4" opacity="0.85"/>
    </g>
  </svg>`;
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
      const t = Math.min(1, (now - drive.start) / drive.ms);
      pose = poseFromPhase(drive.move, drive.phase, t);
    } else {
      const move = svg.dataset.move || "idle";
      const dur = move === "breath" ? 7000 : move === "idle" ? 3600 : 4200;
      pose = poseFromLoop(move, (now % dur) / dur);
    }
    applyPose(svg, pose);
  });
  requestAnimationFrame(tick);
}

function ensureLoop() {
  if (started) return;
  started = true;
  requestAnimationFrame(tick);
}

export function mountPanda(el, prefix) {
  el.innerHTML = pandaSvg(prefix);
  el.dataset.photo = "0";
  ensureLoop();
  const probe = new Image();
  probe.onload = () => {
    if (!probe.naturalWidth) return;
    el.dataset.photo = "1";
    el.innerHTML = `<img class="panda-photo" src="./public/panda-coach.png" alt="港仔熊貓">`;
  };
  probe.src = "./public/panda-coach.png";
}

export function startPhase(prefix, move, phase, ms) {
  drives.set(prefix, { move, phase, ms, start: performance.now() });
}

export function releasePanda(prefix) {
  drives.delete(prefix);
}
