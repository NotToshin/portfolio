import { State, pick } from "./catalog";
export const initial = {
  visible: true,
  float: false,
  size: 100,
  sound: false,
  auto: true,
  follow: false,
  reduced: false,
};
export type Settings = typeof initial;
export const clamp = (x: number, min: number, max: number) =>
  Math.max(min, Math.min(max, x));
const duration: Partial<Record<State, number>> = {
  blinking: 0.24,
  waving: 2,
  talking: 2.4,
  dancing: 4,
  "getting-up": 0.55,
};
const greetings = [
  "Hey, I'm Toshin!",
  "Nice to see you!",
  "High five!",
  "How's your day?",
  "Let's explore!",
];
export class Motion {
  state: State = "idle";
  x = 0;
  y = 0;
  vy = 0;
  width = 0;
  height = 0;
  size = 0;
  floor = 0;
  left = false;
  drag = false;
  target: number | null = null;
  pending: State | null = null;
  time = 0;
  quiet = 0;
  next = 9;
  blink = 4;
  message = greetings[0];
  ttl = 8;
  preview: State | null = null;
  settings = { ...initial };
  resize(w: number, h: number) {
    const old = this.width;
    this.width = w;
    this.height = h;
    this.size = Math.min(
      w * 0.58,
      h * 0.59,
      ((w < 600 ? 150 : 192) * this.settings.size) / 100,
    );
    if (this.settings.float)
      this.size = Math.min(this.size, (128 * this.settings.size) / 100);
    this.floor = this.settings.float ? h - 10 : h * 0.86;
    this.x = old ? (this.x * w) / old : w / 2;
    this.bounds();
  }
  bounds() {
    const pad = this.size * 0.45;
    this.x = clamp(this.x, pad, this.width - pad);
    if (this.target !== null)
      this.target = clamp(this.target, pad, this.width - pad);
    this.y = clamp(this.y, 0, this.floor - this.size * 0.96);
  }
  enter(s: State) {
    this.state = s;
    this.time = 0;
    if (s === "jumping")
      this.vy = Math.min(
        515,
        Math.sqrt(3100 * (this.floor - this.size * 0.96)),
      );
  }
  say(text: string, t = 2.5) {
    this.message = text;
    this.ttl = t;
  }
  act(s: State, manual = true) {
    if (this.drag || this.preview) return;
    if (manual) this.quiet = 0;
    this.ttl = 0;
    this.next = 6 + Math.random() * 8;
    this.target = null;
    this.pending = null;
    if (this.y > 0 || this.state === "jumping") {
      this.pending = s;
      return;
    }
    if (
      (this.state === "sleeping" || this.state === "sitting") &&
      s !== "sleeping"
    ) {
      this.pending = s;
      this.enter("getting-up");
      return;
    }
    this.enter(s);
    if (s === "talking") this.say(pick(greetings));
    if (s === "waving") this.say("Hi there!");
    if (s === "dancing") this.say("♪  ♫  ♪");
  }
  move(x: number, manual = true, follow = false) {
    if (this.drag || this.preview) return;
    if (manual) this.quiet = 0;
    if (
      follow &&
      Math.abs(x - this.x) < 10 &&
      this.target === null &&
      this.state !== "sleeping"
    )
      return;
    if (this.state === "sleeping" || this.state === "sitting")
      this.enter("getting-up");
    this.ttl = 0;
    this.pending = null;
    this.target = x;
    this.bounds();
  }
  drop() {
    this.drag = false;
    this.quiet = 0;
    this.vy = 0;
    this.enter("falling");
  }
  step(dt: number, obstacles: { x: number; w: number; h: number }[] = []) {
    this.time += dt;
    if (this.preview) {
      if (this.state !== this.preview) this.enter(this.preview);
      return;
    }
    if (this.drag) return;
    this.quiet += dt;
    this.ttl -= dt;
    this.next -= dt;
    this.blink -= dt;
    const s = this.state;
    if (s === "getting-up" && this.time < 0.55) return;
    if (this.target !== null) {
      const delta = this.target - this.x;
      const run =
        Math.abs(delta) > 260 ||
        s === "running" ||
        (s === "jumping" && Math.abs(delta) > 150);
      const speed = this.settings.reduced ? 100 : run ? 255 : 136;
      if (Math.abs(delta) > 1) this.left = delta < 0;
      if (!this.y && s !== "jumping" && s !== "falling") {
        const mode = run ? "running" : "walking";
        if (s !== mode) this.enter(mode);
      }
      const dx = clamp(delta, -speed * dt, speed * dt);
      const hit = obstacles.find(
        (o) =>
          Math.abs(this.x + dx - o.x) < o.w / 2 + this.size * 0.11 &&
          this.y < o.h &&
          Math.abs(this.x + dx - o.x) < Math.abs(this.x - o.x),
      );
      if (hit && !this.y && this.state !== "jumping") this.enter("jumping");
      if (!hit) this.x += dx;
      if (!hit && Math.abs(delta) <= Math.abs(dx) + 0.01) {
        this.target = null;
        if (this.y === 0 && this.state !== "jumping") this.enter("idle");
      }
    }
    if (this.state === "jumping" || this.state === "falling" || this.y > 0) {
      this.vy -= 1550 * dt;
      this.y += this.vy * dt;
      if (this.vy < 0 && this.state !== "falling") this.enter("falling");
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        this.enter("getting-up");
      }
      this.bounds();
      return;
    }
    if (this.target !== null) return;
    if (this.state === "getting-up" && this.pending) {
      const action = this.pending;
      this.pending = null;
      this.act(action, false);
      return;
    }
    if (this.time >= (duration[this.state] ?? Infinity)) this.enter("idle");
    if (this.state === "sleeping") return;
    if (this.quiet > 65) {
      this.act("sleeping", false);
      return;
    }
    if (
      this.settings.auto &&
      !this.settings.reduced &&
      !this.settings.follow &&
      this.next <= 0
    ) {
      this.next = 6 + Math.random() * 9;
      const activity = pick<State>([
        "walking",
        "walking",
        "idle",
        "sitting",
        "waving",
        "dancing",
      ]);
      if (activity === "walking")
        this.move(this.width * (0.15 + 0.7 * Math.random()), false);
      else this.act(activity, false);
    } else if (
      this.state === "idle" &&
      this.blink < 0 &&
      !this.settings.reduced
    ) {
      this.enter("blinking");
      this.blink = 3 + Math.random() * 4;
    }
  }
  get frame() {
    if (this.settings.reduced && !this.preview) return 0;
    const fps =
      this.state === "idle" || this.state === "sleeping"
        ? 3
        : this.state === "blinking"
          ? 25
          : this.state === "running"
            ? 14
            : 9;
    return Math.floor(this.time * fps) % 6;
  }
}
