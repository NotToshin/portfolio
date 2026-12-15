// Author at the 128px frame scale, then register each pose against its original hair anchor.
import fs from "node:fs";
import sharp from "sharp";
import { PNG } from "pngjs";
const root = "public/gear/";
const read = (p) => JSON.parse(fs.readFileSync(root + p));
const png = (p) => PNG.sync.read(fs.readFileSync(root + p + ".png"));
const hair = png("hair/black"),
  tee = png("tee/green");
const colors = {
  black: "130f19 201922 342933 524251",
  brown: "291820 41242a 643830 94533e",
  chestnut: "341823 6d342c a75036 ec9753",
  copper: "461d25 a83920 e46721 ffbd55",
  honey: "462622 a96a31 edb650 fff0a2",
  silver: "2b233a 746d84 c7c5d3 fffaf7",
  rose: "461736 a83b6b f371a1 ffb5bf",
  violet: "201638 533485 9063d9 c8a9ff",
  ocean: "101835 213982 397cdd 8ee7ff",
  mint: "0c232d 125758 20aa96 7ef6c8",
};
const pos = [];
for (let y = 0; y < 12; y++)
  for (let x = 0; x < 6; x++) {
    let top = 128,
      left = 128;
    for (let j = 0; j < 128; j++)
      for (let i = 0; i < 128; i++)
        if (hair.data[((128 * y + j) * 768 + 128 * x + i) * 4 + 3]) {
          top = Math.min(j, top);
          left = Math.min(i, left);
        }
    pos.push([x * 128 + left + 28, y * 128 + top - 4]);
  }
const path = (d, c, edge = "none", w = 1) =>
  `<path d="${d}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`;
const line = (d, c, w = 1) => path(d, "none", c, w);
const mirror = (art) => art + '<g transform="scale(-1 1)">' + art + "</g>";
const dot = (x, y, r, c, edge = "none") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${edge}" stroke-width="2"/>`;
const [ink, base, hi, light] = colors.black.split(" ").map((c) => "#" + c);
function hairArt(style) {
  const long = ["flow", "shag", "braids", "waves"].includes(style);
  let art = long
    ? mirror(
        path(
          "M15 15Q32 20 28 47L33 63L29 60L31 70L23 67L19 72L23 52L20 34Z",
          base,
          ink,
          2,
        ) + line("M24 27Q29 35 25 52L27 65M27 56L29 60", hi, 2),
      )
    : "";
  const cut = style === "fade" || style === "crop";
  art += path(
    cut
      ? "M-23 39V26Q-22 10 0 10Q23 10 23 27V39L17 23L-16 23Z"
      : "M-24 42Q-35 6 0 7Q32 5 24 43L17 24L0 18L-17 24Z",
    base,
    ink,
    2,
  );
  if (["coils", "curls", "braids"].includes(style)) {
    for (let i = 0; i < 15; i++) {
      const x = ((i % 8) - 3.5) * 6.5 + (i > 7 ? 3 : 0),
        y = 12 + Math.round((x * x) / 54) + (i >= 8 ? 8 : 0) + (i % 2) * 2;
      const r = style === "coils" ? 5 : 7;
      art +=
        dot(x, y, r, base, ink) +
        line(`M${x - 4} ${y}q2 -6 7 -3`, hi, 2) +
        dot(x - 2, y - 3, 1, light);
    }
    if (style === "braids")
      for (let i = 0; i < 9; i++)
        art += mirror(
          dot(25 + (i % 2), 30 + i * 5, 4, base, ink) +
            line(`M23 ${28 + i * 5}l4 3`, i === 6 ? "#e0a75b" : hi, 2),
        );
  } else if (style === "fade") {
    art +=
      line("M-20 24Q0 13 20 24", hi, 4) +
      line("M-22 29l5 -4M17 25l5 4", light, 2);
    for (let i = -16; i < 18; i += 3)
      art += line(`M${i} ${14 + Math.round((i * i) / 58)}l2 2`, hi);
  } else if (["flow", "curtains", "knot", "waves"].includes(style)) {
    if (style === "knot")
      art +=
        dot(0, 13, 8, base, ink) + line("M-6 11Q-4 4 5 8M-7 14H7", light, 2);
    const tips = { flow: 45, curtains: 34, knot: 23, waves: 52 }[style];
    art += mirror(
      path(
        `M0 12Q12 3 21 15Q31 24 24 ${tips}Q21 27 10 25L16 30Q6 28 0 15Z`,
        base,
        ink,
        2,
      ) +
        line("M3 14Q14 6 23 24M5 16Q16 14 21 26", hi, 3) +
        line("M8 12Q14 10 19 17", light),
    );
    if (style === "waves")
      art += mirror(
        line("M19 23Q31 31 23 42T26 64", hi, 3) +
          line("M25 34L23 41M23 50L25 56", light),
      );
  } else if (["spikes", "shag", "crop", "fringe"].includes(style)) {
    const spike = style === "spikes",
      bottom = style === "crop" ? 25 : style === "shag" ? 34 : 31;
    art += path(
      (spike
        ? "M-25 32L-30 15L-20 18L-17 6L-9 13L2 6L4 12L17 5L16 13L28 10L24 32"
        : "M-25 32Q-29 5 3 7Q27 5 25 34") +
        Array.from(
          { length: 6 },
          (_, i) => `L${20 - i * 8} ${bottom + (i % 2) * 3}l-2 -8`,
        ).join("") +
        "Z",
      base,
      ink,
      2,
    );
    for (let i = -20; i <= 20; i += 8)
      art +=
        line(`M${i + 3} ${14 + Math.round((i * i) / 80)}l-5 9`, hi, 3) +
        line(`M${i + 2} ${15 + Math.round((i * i) / 80)}l-2 3`, light);
  } else {
    const side = style === "side";
    art += path(
      side
        ? "M-24 33Q-33 14 -6 9Q26 0 25 28L16 18Q-5 35 -24 33Z"
        : "M-22 33Q-34 13 -16 9L-18 15Q7 -3 20 10L16 11Q25 12 25 27Q6 16 -23 30Z",
      base,
      ink,
      2,
    );
    for (let i = 0; i < 3; i++)
      art += line(
        `M-21 ${20 + i * 4}Q-10 ${10 + i * 5} 16 ${10 + i * 3}`,
        hi,
        2,
      );
    art += line("M-19 18Q-9 11 5 11", light);
  }
  if (style === "knot")
    art +=
      dot(0, 12, 8, base, ink) +
      line("M-6 10Q0 5 6 12M-7 13Q-1 8 6 14", hi, 2) +
      line("M-6 17H6", "#ab4e37", 2);
  if (style === "flow")
    art += mirror(
      line("M2 17Q10 21 16 34M18 23Q25 33 22 52", base, 2) +
        line("M4 15Q14 10 20 23M24 30L25 45", light),
    );
  return art;
}
async function raster(svg) {
  const source = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" shape-rendering="crispEdges"><g transform="translate(64 0)">${svg}</g></svg>`,
  );
  return PNG.sync.read(await sharp(source).png().toBuffer());
}
function transfer(target, frame) {
  for (const [x, y] of pos)
    for (let j = 0; j < 110; j++)
      for (let i = 0; i < 128; i++) {
        const offset = 4 * (128 * j + i);
        if (frame.data[offset + 3])
          target.data.writeUInt32BE(
            frame.data.readUInt32BE(offset),
            4 * ((y + j) * 768 + x + i - 64),
          );
      }
}
function recolor(sheet, from, to) {
  const map = new Map(
    from
      .split(" ")
      .map((c, i) => [
        parseInt(c + "ff", 16),
        parseInt(to.split(" ")[i] + "ff", 16),
      ]),
  );
  const result = new PNG({ width: 768, height: 1536 });
  sheet.data.copy(result.data);
  for (let i = 0; i < result.data.length; i += 4)
    if (result.data[i + 3]) {
      const c = map.get(result.data.readUInt32BE(i));
      if (c) result.data.writeUInt32BE(c, i);
    }
  return result;
}
async function write(id, name, template, variants) {
  const dir = root + id + "/";
  fs.mkdirSync(dir, { recursive: true });
  const item = { ...read(template + "/item.json"), id, name, variants: [] };
  for (const [key, hex, sheet] of variants) {
    const right = key + ".png",
      thumbnail = key + "-thumb.png";
    const buf = PNG.sync.write(sheet);
    await sharp(buf)
      .png({ palette: true, effort: 2, dither: 0 })
      .toFile(dir + right);
    await sharp(buf)
      .extract({ left: 0, top: 0, width: 128, height: 128 })
      .png()
      .toBuffer()
      .then((b) =>
        sharp(b)
          .trim({ threshold: 1 })
          .png()
          .toFile(dir + thumbnail),
      );
    item.variants.push({ name: key, hex: "#" + hex, right, thumbnail });
  }
  fs.writeFileSync(dir + "item.json", JSON.stringify(item, null, 2) + "\n");
}
for (const [id, name] of Object.entries({
  hair: "Swept",
  flow: "Long layers",
  curtains: "Curtains",
  waves: "Waves",
  crop: "French crop",
  knot: "Top knot",
  coils: "Tight coils",
  curls: "Curls",
  braids: "Braids",
  spikes: "Spikes",
  fade: "Crew fade",
  shag: "Shag",
  fringe: "Fringe",
  side: "Side part",
  quiff: "Quiff",
})) {
  const sheet = id === "hair" ? hair : new PNG({ width: 768, height: 1536 });
  if (id !== "hair") transfer(sheet, await raster(hairArt(id)));
  await write(
    id,
    name,
    "hair",
    Object.entries(colors).map(([key, c]) => [
      key,
      c.split(" ")[2],
      recolor(sheet, colors.black, c),
    ]),
  );
}
const looks = read("outfits.json");
looks.presets = looks.presets.slice(0, 6);
const designs = [
  [
    "tailored",
    "Midnight suit",
    "222331 111320 484958",
    "flow",
    "black",
    path("M-10 71H10L0 92Z", "#babcc9") +
      path("M-3 72H3L1 76L3 87L0 91L-3 87L-1 76Z", "#141421") +
      mirror(path("M5 71H14L10 77L13 78L0 94Z", "#434557", "#171627")) +
      line("M8 85H15", "#e3d9c5", 2) +
      dot(0, 95, 1, "#dfb97b"),
  ],
  [
    "relay",
    "Signal runner",
    "d84044 771a3d ff7950",
    "spikes",
    "navy",
    path("M-18 75L-5 80L2 74L18 76V99H-18Z", "#15395e") +
      line("M-17 79L-5 85L6 78L17 80M-16 86L-5 92L7 85L16 86", "#5ce5ec", 2) +
      path("M3 76L-6 87H0L-2 95L8 83H2Z", "#fff0ae"),
  ],
  [
    "dusk",
    "Night watch",
    "24233f 101525 515173",
    "quiff:silver",
    "black",
    mirror(
      path("M0 78L17 72V84L6 91L0 89Z", "#383654", "#100e26") +
        line("M16 76L6 82M16 81L8 86", "#9082bd", 2),
    ) +
      dot(0, 84, 6, "#ffcb75") +
      dot(3, 82, 5, "#302342") +
      line("M-16 96H16", "#b58b59", 3),
  ],
  [
    "carnival",
    "Card trick",
    "713392 35183f c482eb",
    "curls:mint",
    "black",
    path("M-10 71H10L5 98H-5Z", "#d88938") +
      mirror(
        path("M0 79L10 73L9 84Z", "#38dbb4", "#102d31") +
          path("M14 82L18 88L14 94L10 88Z", "#ffe2ac"),
      ) +
      dot(0, 79, 3, "#aa375b") +
      line("M0 85V96", "#482043", 2),
  ],
  [
    "terrain",
    "Tile maker",
    "209aa9 0c535e 6ce7cd",
    "crop:brown",
    "navy",
    path("M-15 72H-10V80H10V72H15V98H-15Z", "#394582") +
      line("M-15 82H15M-7 86V93H7V86Z", "#758acf", 2) +
      mirror(dot(12, 80, 2, "#ffbc43")) +
      path("M-3 87H3V91H-3Z", "#ffcd67"),
  ],
  [
    "solar",
    "Sun forge",
    "a02331 501931 f86d38",
    "side:copper",
    "black",
    mirror(
      path("M0 80L17 72V83L8 91L0 90Z", "#e89c34", "#702238", 2) +
        line("M17 76L7 81", "#ffe27d", 2) +
        line("M13 91L5 96", "#ffae37", 3),
    ) +
      dot(0, 84, 7, "#441633") +
      path("M0 77L6 84L0 91L-6 84Z", "#67f2ff") +
      dot(0, 84, 3, "#fffcef"),
  ],
  [
    "mist",
    "Ink wanderer",
    "243645 111728 486478",
    "knot",
    "black",
    path("M-13 70L12 88L7 91L-17 74Z", "#c6ccc8") +
      path("M15 70L-17 93V98L20 76Z", "#699799", "#162835", 2) +
      line("M-18 93H18", "#ac3845", 6) +
      path("M6 90H12V96H6Z", "#ffcd70") +
      line("M-16 73L0 78L16 73", "#ce413e", 5),
  ],
];
for (const [id, name, palette, hairKey, pants, svg] of designs) {
  const sheet = recolor(tee, "62ba88 297364 b9f786", palette);
  transfer(
    sheet,
    await raster(path("M-8 79H10V92H-8Z", "#" + palette.slice(0, 6)) + svg),
  );
  await write(id, name, "tee", [["original", palette.slice(0, 6), sheet]]);
  looks.presets.push({
    name,
    items: {
      tops: id,
      hair: hairKey,
      bottoms: "pants:" + pants,
      footwear: "shoes:black",
      accessories: "glasses",
    },
  });
}
fs.writeFileSync(root + "outfits.json", JSON.stringify(looks, null, 2) + "\n");
