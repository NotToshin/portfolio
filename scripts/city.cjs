const sharp = require("sharp");
async function city(night) {
  let seed = 921,
    rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    r = (a, b) => a + Math.floor(rnd() * (b - a + 1)),
    pick = (a) => a[r(0, a.length - 1)];
  let pixels = Buffer.alloc(720 * 300 * 4);
  const col = (c) => parseInt(c, 16);
  function B(x, y, w, h, c) {
    let v = col(c) * 256 + 255;
    for (
      let j = Math.max(0, Math.floor(y));
      j < Math.min(300, Math.floor(y + h));
      j++
    )
      for (
        let i = Math.max(0, Math.floor(x));
        i < Math.min(720, Math.floor(x + w));
        i++
      )
        pixels.writeUInt32BE(v, (j * 720 + i) * 4);
  }
  function L(x, y, u, v, c, w = 1) {
    let a = Math.max(1, Math.abs(x - u), Math.abs(y - v));
    for (let k = 0; k <= a; k++)
      B(
        Math.round(x + ((u - x) * k) / a),
        Math.round(y + ((v - y) * k) / a),
        w,
        w,
        c,
      );
  }
  function C(x, y, a, b, c) {
    for (let j = -b; j <= b; j++) {
      let h = Math.round(a * Math.sqrt(1 - (j * j) / (b * b)));
      B(x - h, y + j, h * 2 + 1, 1, c);
    }
  }
  function mix(a, b, t) {
    return [16, 8, 0]
      .map((k) =>
        Math.round(((col(a) >> k) & 255) * (1 - t) + ((col(b) >> k) & 255) * t)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");
  }

  const file = (name) =>
    "public/city/" + (night ? "night" : "day") + "-" + name + ".png";
  const save = (name) =>
    sharp(pixels, { raw: { width: 720, height: 300, channels: 4 } })
      .png()
      .toFile(file(name));
  for (let i = 0; i < 280; i++) rnd();
  for (const [x, y, w] of [
    [58, 104, 66],
    [173, 142, 53],
    [268, 168, 33],
    [442, 166, 52],
    [605, 126, 68],
    [717, 93, 47],
  ]) {
    for (let i = 0; i < 45; i++) {
      let u = r(-w, w),
        a = r(4, 17),
        v = Math.floor(y - (1 - Math.abs(u) / w) * r(4, 22));
      B(x + u, v, a, y - v + 1, night ? "5a4982" : "fff7ed");
    }
    for (let i = 0; i < 14; i++)
      B(
        x + r(-w - 20, w),
        y + r(2, 8),
        r(4, 35),
        1,
        night ? "806198" : "fff6eb",
      );
  }

  await save("clouds");
  pixels.fill(0);
  let sx = 492;
  let palettes = night
    ? [
        ["786399", "685489", "9970a5"],
        ["514782", "393367", "6b548b"],
        ["342e60", "29274f", "463c78"],
        ["211e44", "171632", "353160"],
      ]
    : [
        ["d7bfd3", "cfb3cd", "f6d3c9"],
        ["b8a2c6", "a294bf", "f7bdab"],
        ["8e82af", "716999", "ecaeac"],
        ["514d80", "3a345e", "bc8296"],
      ];
  function tower(x, y, w, h, idx) {
    let [wall, shade, lit] = palettes[idx],
      side = x < 490 ? 0 : w * 0.68;
    B(x, y, w, h, wall);
    B(x + side, y, w * 0.32, h, shade);
    B(x, y, w, 1, lit);
    B(x + 3, y - 3, w * 0.54, 3, wall);
    if (w > 15) {
      B(x + 6, y - r(5, 18), 1, 18, shade);
      B(x + w - 7, y - 6, 4, 6, shade);
    }
    for (let v = y + 4; v < y + h - 2; v += 5)
      for (let u = x + 2; u < x + w - 2; u += 4) {
        let q = rnd();
        B(
          u,
          v,
          2,
          2,
          q < 0.18 ? (night ? "ffcc8a" : lit) : q < 0.53 ? shade : wall,
        );
      }
  }
  for (let i = 0; i < 3; i++) {
    for (let x = -4; x < 720;) {
      let w = r(8, 22),
        h = r(11, 39) + Math.floor(Math.abs(360 - x) * 0.079) - i * 6;
      tower(x, 215 - h, w, h, i);
      x += w + r(-2, 1);
    }
  }
  for (const [x, h] of [
    [178, 68],
    [213, 51],
    [532, 61],
    [558, 78],
    [603, 88],
  ])
    tower(x, 215 - h, 21, h, 2);
  let [dark, deep, edge] = palettes[3];
  for (const x of [240, 299]) {
    B(x, 141, 5, 75, dark);
    B(x + 4, 141, 1, 66, edge);
    for (let y of [147, 159, 177, 192]) {
      B(x - 2, y, 9, 2, deep);
      B(x - 1, y - 1, 7, 1, edge);
    }
    C(x + 2, 140, 3, 5, dark);
    B(x + 2, 128, 1, 9, deep);
  }
  B(246, 185, 53, 34, dark);
  C(272, 182, 18, 16, dark);
  B(272, 155, 1, 13, dark);
  C(272, 163, 2, 3, dark);
  for (let x = 250; x < 298; x += 7) {
    B(x, 191, 4, 12, deep);
    C(x + 2, 191, 2, 3, deep);
    B(x, 193, 1, 7, edge);
  }
  for (let x = 0; x < 720; x += 3)
    C(x, r(207, 217), r(3, 9), r(5, 10), pick([deep, dark]));
  for (let j = 217; j < 264; j++)
    B(0, j, 720, 1, mix(night ? "916998" : "f3b1af", dark, (j - 217) / 48));
  for (let i = 0; i < 950; i++) {
    let x = r(0, 720),
      y = r(217, 261);
    B(
      x,
      y,
      r(1, 12),
      1,
      Math.abs(x - sx) < r(2, 52)
        ? "ffdfaf"
        : pick([edge, dark, palettes[2][0]]),
    );
  }
  for (let [x, y] of [
    [190, 232],
    [435, 226],
    [524, 242],
  ]) {
    B(x, y, 29, 2, deep);
    B(x + 3, y + 2, 23, 1, deep);
    B(x + 7, y - 4, 14, 4, dark);
    B(x + 6, y - 5, 16, 1, deep);
    B(x + 10, y - 3, 8, 1, "ffd6a2");
  }
  for (let n of [0, 1]) {
    const X = (u) => (n ? 720 - u : u);
    for (let u = 0; u < 169; u += 26)
      tower(X(u) - 16, 161 + u * 0.4, 35, 100, 3);
    let x = X(60);
    B(x - 22, 121, 44, 80, deep);
    C(x, 121, 21, 4, deep);
    B(x - 12, 115, 24, 4, deep);
    for (let i = 0; i < 4; i++) {
      B(x - 22, 127 + 9 * i, 44, 2, dark);
      B(x - 20, 126 + 9 * i, 4, 1, edge);
    }
    for (let u of [16, 101, 134]) {
      let x = X(u);
      B(x, 107 + u * 0.45, 2, 115, deep);
      if (u === 101)
        for (let k = 0; k < 3; k++) B(x - 8, 158 + k * 5, 18, 1, deep);
    }
    for (let u = 0; u < 134; u++) {
      let y = 125 + u * 0.42 + Math.sin((u / 134) * Math.PI) * 24;
      B(X(u), y, 2, 1, deep);
      B(X(u), y + 8, 2, 1, deep);
    }
  }
  for (let x = 0; x < 720; x += 4) {
    let d = Math.abs(x - 360);
    if (d > 148) {
      let y = 255 - (d - 148) * 0.32;
      C(x, y, r(5, 13), r(4, 13), dark);
      B(x - 5, y, 11, 80, deep);
    }
  }
  let roof = night ? "13132b" : "302845";
  B(0, 254, 720, 46, roof);
  B(0, 254, 720, 2, "feb495");
  B(0, 256, 720, 5, dark);
  B(0, 262, 720, 2, deep);
  for (let i = 0; i < 45; i++) B(r(0, 720), r(265, 299), r(1, 25), 1, deep);
  for (let [x, h] of [
    [105, 33],
    [138, 16],
    [570, 20],
    [587, 35],
    [659, 62],
    [28, 81],
    [50, 58],
  ]) {
    B(x - 8, 240, 16, 14, roof);
    B(x - 10, 238, 20, 4, dark);
    for (let i = 0; i < 15; i++) {
      let a = x + r(-h / 2, h / 2),
        b = 239 - r(5, h);
      L(x, 240, a, b, roof, 2);
      C(a, b, 4, 3, deep);
      C(a - 2, b - 2, 3, 2, dark);
    }
  }

  await save("skyline");
  // Separate half the lit windows for a gentle evening flicker.
  if (night) {
    for (let j = 0; j < 300; j++)
      for (let i = 0; i < 720; i++) {
        const k = (j * 720 + i) * 4;
        if (
          j >= 215 ||
          pixels.readUIntBE(k, 3) !== 0xffcc8a ||
          Math.floor(i / 4) % 2 === 0
        )
          pixels.writeUInt32BE(0, k);
        else pixels.writeUInt32BE(0x332c5dff, k);
      }
    await save("lights");
  }
}
city(false);
city(true);
