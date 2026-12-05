import assert from "node:assert/strict";
import { createRepTracker, jointAngle, stageOf } from "../js/pose.js";

function person(parts) {
  const lm = [];
  const put = (index, x, y) => {
    lm[index] = { x, y, visibility: 1 };
  };
  put(0, 0.5, 0.18);
  put(7, 0.42, 0.2);
  put(8, 0.58, 0.2);
  put(11, 0.38, 0.36);
  put(12, 0.62, 0.36);
  put(13, 0.34, 0.52);
  put(14, 0.66, 0.52);
  put(15, 0.32, 0.7);
  put(16, 0.68, 0.7);
  for (const [index, x, y] of parts) put(index, x, y);
  return lm;
}

const down = () => person([]);

const circlePeak = () =>
  person([
    [15, 0.16, 0.28],
    [16, 0.84, 0.28],
    [13, 0.24, 0.34],
    [14, 0.76, 0.34],
  ]);

const curlUp = () =>
  person([
    [13, 0.36, 0.5],
    [14, 0.64, 0.5],
    [15, 0.4, 0.38],
    [16, 0.6, 0.38],
  ]);

const armsUp = () =>
  person([
    [13, 0.4, 0.22],
    [14, 0.6, 0.22],
    [15, 0.4, 0.12],
    [16, 0.6, 0.12],
  ]);

function angleAt(deg) {
  const rad = (deg * Math.PI) / 180;
  return person([
    [11, 0.3, 0.2],
    [13, 0.3, 0.45],
    [15, 0.3 + Math.sin(rad) * 0.2, 0.45 - Math.cos(rad) * 0.2],
    [12, 0.7, 0.2],
    [14, 0.7, 0.45],
    [16, 0.7 - Math.sin(rad) * 0.2, 0.45 - Math.cos(rad) * 0.2],
  ]);
}

assert.ok(jointAngle({ x: 0, y: -1 }, { x: 0, y: 0 }, { x: 0, y: 1 }) > 170);
assert.ok(jointAngle({ x: 0, y: -1 }, { x: 0, y: 0 }, { x: 0, y: -1 }) < 5);

assert.equal(stageOf("circle", down()).stage, "rest");
assert.equal(stageOf("circle", circlePeak()).stage, "peak");
assert.equal(stageOf("curl", curlUp()).stage, "peak");
assert.equal(stageOf("curl", down()).stage, "rest");
assert.equal(stageOf("raise", armsUp()).stage, "peak");
assert.equal(stageOf("raise", down()).stage, "rest");
assert.equal(stageOf("curl", angleAt(108)).stage, "peak");
assert.equal(stageOf("curl", angleAt(150)).stage, "rest");

const tolerant = person([
  [7, 0.42, 0.2],
  [8, 0.58, 0.2],
  [15, 0.4, 0.24],
  [16, 0.6, 0.24],
  [13, 0.4, 0.28],
  [14, 0.6, 0.28],
]);
assert.equal(stageOf("raise", tolerant).stage, "peak");

const oneArm = person([
  [15, 0.4, 0.1],
  [16, 0.66, 0.7],
]);
assert.notEqual(stageOf("raise", oneArm).stage, "peak");

const hiddenLegs = down();
delete hiddenLegs[25];
delete hiddenLegs[27];
assert.equal(stageOf("circle", hiddenLegs).visible, true);

const missingWrist = down();
missingWrist[15] = { x: 0.3, y: 0.7, visibility: 0.05 };
assert.equal(stageOf("circle", missingWrist).visible, false);

function runCycle(id, peakFrame, holdMs) {
  const tracker = createRepTracker(id);
  let now = 0;
  tracker.update(down(), now);
  now = 100;
  tracker.update(peakFrame(), now);
  now = 100 + holdMs;
  tracker.update(peakFrame(), now);
  now += 180;
  tracker.update(down(), now);
  now += 200;
  return tracker.update(down(), now);
}

const circleRep = runCycle("circle", circlePeak, 400);
assert.equal(circleRep.justCompleted, true);
assert.equal(circleRep.reps, 1);
const again = createRepTracker("circle");
again.update(down(), 0);
again.update(circlePeak(), 100);
again.update(circlePeak(), 500);
again.update(down(), 700);
const first = again.update(down(), 900);
assert.equal(first.reps, 1);
const stay = again.update(down(), 1100);
assert.equal(stay.justCompleted, false);
assert.equal(stay.reps, 1);

assert.equal(runCycle("curl", curlUp, 400).reps, 1);
assert.equal(runCycle("raise", armsUp, 400).reps, 1);

const tooFast = runCycle("breath", circlePeak, 200);
assert.equal(tooFast.reps, 0);
assert.equal(tooFast.hint, "slow");
const slow = runCycle("breath", circlePeak, 900);
assert.equal(slow.reps, 1);

console.log("pose tests passed");
