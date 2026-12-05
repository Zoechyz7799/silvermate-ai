export const LM = {
  nose: 0,
  lear: 7,
  rear: 8,
  ls: 11,
  rs: 12,
  le: 13,
  re: 14,
  lw: 15,
  rw: 16,
};

export const UPPER_LINKS = [
  ["lear", "nose"],
  ["rear", "nose"],
  ["ls", "rs"],
  ["ls", "le"],
  ["le", "lw"],
  ["rs", "re"],
  ["re", "rw"],
];

const CURL_PEAK = 115;
const CURL_REST = 135;
const VIS_MIN = 0.35;

function point(landmarks, name) {
  if (!landmarks) return null;
  const p = landmarks[LM[name]];
  if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return null;
  if (p.visibility != null && p.visibility < VIS_MIN) return null;
  return p;
}

export function jointAngle(a, b, c) {
  const abx = a.x - b.x;
  const aby = a.y - b.y;
  const cbx = c.x - b.x;
  const cby = c.y - b.y;
  const mag = Math.hypot(abx, aby) * Math.hypot(cbx, cby);
  if (mag < 1e-6) return 180;
  const cos = Math.min(1, Math.max(-1, (abx * cbx + aby * cby) / mag));
  return (Math.acos(cos) * 180) / Math.PI;
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function readUpper(landmarks) {
  const need = ["ls", "rs", "le", "re", "lw", "rw"];
  const got = {};
  for (const name of need) {
    const p = point(landmarks, name);
    if (!p) return null;
    got[name] = p;
  }
  got.nose = point(landmarks, "nose");
  got.lear = point(landmarks, "lear");
  got.rear = point(landmarks, "rear");
  return got;
}

function wristsHigh(body, slack) {
  return body.lw.y < body.ls.y + slack && body.rw.y < body.rs.y + slack;
}

function wristsLow(body, slack) {
  return body.lw.y > body.ls.y + slack && body.rw.y > body.rs.y + slack;
}

function spreadRatio(body) {
  return dist(body.lw, body.rw) / Math.max(0.05, dist(body.ls, body.rs));
}

function wristsAboveEars(body) {
  const slack = 0.05;
  if (body.lear && body.rear) {
    return body.lw.y < body.lear.y + slack && body.rw.y < body.rear.y + slack;
  }
  if (body.nose) {
    return body.lw.y < body.nose.y - 0.02 && body.rw.y < body.nose.y - 0.02;
  }
  return body.lw.y < body.ls.y - 0.12 && body.rw.y < body.rs.y - 0.12;
}

export function stageOf(exerciseId, landmarks, prevStage = "rest") {
  const body = readUpper(landmarks);
  if (!body) return { visible: false, stage: "mid", goodForm: false };

  if (exerciseId === "curl") {
    const left = jointAngle(body.ls, body.le, body.lw);
    const right = jointAngle(body.rs, body.re, body.rw);
    const elbowsLow = body.le.y > body.ls.y - 0.08 && body.re.y > body.rs.y - 0.08;
    let stage = "mid";
    if (elbowsLow && left < CURL_PEAK && right < CURL_PEAK) stage = "peak";
    else if (left > CURL_REST && right > CURL_REST) stage = "rest";
    return { visible: true, stage, goodForm: stage === "peak", angles: [left, right] };
  }

  if (exerciseId === "raise") {
    let stage = "mid";
    if (wristsAboveEars(body)) stage = "peak";
    else if (wristsLow(body, 0.04)) stage = "rest";
    return { visible: true, stage, goodForm: stage === "peak" };
  }

  const openCut = prevStage === "peak" ? 0.98 : 1.08;
  const open = spreadRatio(body) > openCut;
  const high = wristsHigh(body, prevStage === "peak" ? 0.08 : 0.04);
  const low = wristsLow(body, 0.05);
  let stage = "mid";
  if (exerciseId === "breath") {
    if (high) stage = "peak";
    else if (low) stage = "rest";
  } else if (high && open) stage = "peak";
  else if (low) stage = "rest";
  return { visible: true, stage, goodForm: stage === "peak" };
}

export function createRepTracker(exerciseId) {
  const breath = exerciseId === "breath";
  return {
    id: exerciseId,
    reps: 0,
    seenPeak: false,
    peakAt: null,
    held: 0,
    restAt: null,
    lastRep: -1e9,
    unseenAt: null,
    mode: "rest",
    needHold: breath ? 800 : 160,
    minGap: breath ? 1200 : 800,
    update(landmarks, now) {
      const judged = stageOf(exerciseId, landmarks, this.mode);
      if (!judged.visible) {
        if (this.unseenAt == null) this.unseenAt = now;
        if (now - this.unseenAt > 700) {
          this.seenPeak = false;
          this.peakAt = null;
          this.held = 0;
        }
        return {
          reps: this.reps,
          justCompleted: false,
          goodForm: false,
          visible: false,
          hint: "unseen",
        };
      }
      this.unseenAt = null;
      const stage = judged.stage;
      let hint = stage === "peak" ? "good" : "move";
      let justCompleted = false;

      if (stage === "peak") {
        if (this.peakAt == null) this.peakAt = now;
        this.seenPeak = true;
        this.held = now - this.peakAt;
        this.restAt = null;
        this.mode = "peak";
      } else if (stage === "mid") {
        this.restAt = null;
        this.mode = "mid";
      } else {
        if (this.restAt == null) this.restAt = now;
        if (this.seenPeak && now - this.restAt >= 160) {
          const longEnough = this.held >= this.needHold;
          const gapOk = now - this.lastRep >= this.minGap;
          if (longEnough && gapOk) {
            this.reps += 1;
            this.lastRep = now;
            justCompleted = true;
            hint = "good";
          } else if (!longEnough && breath) {
            hint = "slow";
          }
          this.seenPeak = false;
          this.peakAt = null;
          this.held = 0;
        }
        this.mode = "rest";
      }

      return {
        reps: this.reps,
        justCompleted,
        goodForm: judged.goodForm,
        visible: true,
        hint,
      };
    },
  };
}

export function createSmoother(alpha = 0.45) {
  let prev = null;
  return (landmarks) => {
    if (!landmarks) return null;
    if (!prev) {
      prev = landmarks.map((p) => (p ? { ...p } : p));
      return prev;
    }
    prev = landmarks.map((p, i) => {
      if (!p || !prev[i]) return p ? { ...p } : p;
      return {
        ...p,
        x: prev[i].x * (1 - alpha) + p.x * alpha,
        y: prev[i].y * (1 - alpha) + p.y * alpha,
      };
    });
    return prev;
  };
}
