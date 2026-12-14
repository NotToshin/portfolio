import assert from "node:assert/strict";
import { Motion } from "../game/motion";
const m = new Motion();
m.settings.auto = false;
const rock = { x: 220, w: 36, h: 21 };
const advance = (seconds: number) => {
  const seen = new Set<string>();
  for (let i = 0; i < seconds * 60; i++) {
    m.step(1 / 60, [rock]);
    seen.add(m.state);
    assert(m.x >= 0 && m.x <= m.width && m.y >= 0 && m.y <= m.floor);
    assert(m.frame >= 0 && m.frame < 6);
  }
  return seen;
};
m.resize(1152, 400);
m.move(95);
const walk = advance(6);
for (const s of [
  "running",
  "jumping",
  "falling",
  "getting-up",
  "walking",
  "idle",
])
  assert(walk.has(s), s);
assert.equal(m.x, 95);
m.act("jumping");
advance(0.2);
m.act("dancing");
assert(m.y > 0);
advance(1.2);
assert.equal(m.state, "dancing");
m.y = 100;
m.drop();
advance(1.2);
assert.equal(m.y, 0);
advance(66);
assert.equal(m.state, "sleeping");
m.act("waving");
advance(0.7);
assert.equal(m.state, "waving");
m.resize(320, 300);
m.move(900);
advance(5);
assert(m.x <= 320 - m.size * 0.45);
console.log(
  "Physics, state transitions, interruption, sleep, wake and bounds passed",
);
