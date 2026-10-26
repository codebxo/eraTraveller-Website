import assert from "node:assert/strict";
import { test } from "node:test";
import {
  journeyCardPose,
  journeyPlanePose,
  journeyProgress,
} from "../src/lib/journeyMotion.ts";

test("flight progress stays finite and monotonic on desktop, mobile and short sections", () => {
  for (const viewport of [600, 844, 1000]) {
    for (const height of [350, 1800, 3200]) {
      let previous = 0;
      for (let top = viewport * 2; top >= -height * 2; top -= 10) {
        const progress = journeyProgress(top, height, viewport);
        assert.ok(Number.isFinite(progress));
        assert.ok(progress >= 0 && progress <= 1);
        assert.ok(progress >= previous);
        previous = progress;
      }
      assert.equal(journeyProgress(viewport * 2, height, viewport), 0);
      assert.equal(journeyProgress(-height * 2, height, viewport), 1);
    }
  }
});

test("scrolling back restores exactly the same card and flight positions", () => {
  const positions = [800, 650, 400, 100, -100];
  const forward = positions.map((top) => ({
    flight: journeyProgress(top, 1800, 900),
    card: journeyCardPose(top, 900, 0),
  }));
  const reverse = positions.toReversed().map((top) => ({
    flight: journeyProgress(top, 1800, 900),
    card: journeyCardPose(top, 900, 0),
  }));
  assert.deepEqual(reverse.toReversed(), forward);
  assert.ok(forward[0].card.lift > forward.at(-1).card.lift);
  assert.ok(forward[0].card.opacity < forward.at(-1).card.opacity);
});

test("cards settle fully into view, with opposite rotations for adjacent photos", () => {
  const left = journeyCardPose(0, 900, 0);
  const right = journeyCardPose(0, 900, 1);
  assert.equal(left.lift, 0);
  assert.equal(left.opacity, 1);
  assert.equal(left.scale, 1);
  assert.ok(left.turn < 0 && right.turn > 0);
  const entering = journeyCardPose(1000, 900, 0);
  assert.equal(entering.lift, 90);
  assert.equal(entering.opacity, 0.3);
});

test("airplane position scales with the section and its nose follows the screen tangent", () => {
  const diagonal = {
    getTotalLength: () => 100,
    getPointAtLength: (distance) => ({ x: distance + 100, y: distance * 2 }),
  };
  const desktop = journeyPlanePose(diagonal, 0.5, 1200, 1700);
  const portrait = journeyPlanePose(diagonal, 0.5, 600, 1700);
  assert.equal(desktop.x, 150);
  assert.equal(desktop.y, 100);
  assert.equal(portrait.x, 75);
  assert.equal(portrait.y, 100);
  assert.ok(
    Math.abs(desktop.angle - ((Math.atan2(2, 1) * 180) / Math.PI + 90)) < 0.001,
  );
  assert.ok(
    Math.abs(portrait.angle - ((Math.atan2(2, 0.5) * 180) / Math.PI + 90)) <
      0.001,
  );
  assert.notEqual(desktop.angle, portrait.angle);
});

test("flight geometry never samples outside the path at either endpoint", () => {
  const distances = [];
  const path = {
    getTotalLength: () => 100,
    getPointAtLength: (distance) => {
      assert.ok(distance >= 0 && distance <= 100);
      distances.push(distance);
      return { x: distance, y: distance / 2 };
    },
  };
  for (const progress of [-1, 0, 0.5, 1, 2]) {
    const pose = journeyPlanePose(path, progress, 390, 3000);
    assert.ok(Object.values(pose).every(Number.isFinite));
    assert.ok(pose.x >= 60 && pose.x <= 330);
    assert.ok(pose.y >= 60 && pose.y <= 2940);
  }
  assert.ok(distances.includes(0) && distances.includes(100));
});
