import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type Footprint = { x: number; z: number; w: number; d: number };
const footprint = (x: number, z: number, w: number, d: number): Footprint => ({
  x,
  z,
  w,
  d,
});
const buildings = [
  {
    x: -8,
    z: -7,
    w: 5.3,
    d: 4.4,
    h: 3.1,
    wall: "#f2dca8",
    roof: "#a8543f",
    trim: "#698e82",
    name: "FAMILY HOME",
  },
  {
    x: 8,
    z: -8,
    w: 6.4,
    d: 4.9,
    h: 4.15,
    wall: "#e7b28e",
    roof: "#587b80",
    trim: "#578783",
    name: "TOWN SCHOOL",
  },
  {
    x: -8,
    z: 7,
    w: 5.55,
    d: 4.8,
    h: 3.4,
    wall: "#f4c4a2",
    roof: "#aa695a",
    trim: "#a75641",
    name: "CLOVER CAFÉ",
  },
  {
    x: 8,
    z: 7,
    w: 6,
    d: 4.75,
    h: 3.35,
    wall: "#eacd96",
    roof: "#699481",
    trim: "#4a8267",
    name: "FRESH MARKET",
  },
  {
    x: 18,
    z: -8,
    w: 5.55,
    d: 4.8,
    h: 3.85,
    wall: "#e1cead",
    roof: "#6d7598",
    trim: "#687491",
    name: "PUBLIC LIBRARY",
  },
  {
    x: -18,
    z: -7,
    w: 4.9,
    d: 4.2,
    h: 3.25,
    wall: "#a7c6b8",
    roof: "#866656",
    trim: "#54847b",
    name: "WILLOW HOUSE",
  },
];
const cars = [
  [-12, 1.8],
  [1.8, -12],
  [12, -1.8],
];
const benches = [
  [-3.6, 15.4],
  [4.3, 15.4],
  [14, 10.8],
  [-19, 2.9],
];
const lamps = [
  [-3.4, -3.4],
  [3.4, 3.4],
  [-12.5, 3.4],
  [12.5, -3.4],
  [-3.4, 10.5],
  [3.4, -12.5],
  [3.5, 15],
  [-4.7, 14.8],
];
const trees: number[][] = [
  [-13.6, -7.2],
  [-12.5, -11.5],
  [3.95, -11.5],
  [12.8, -10.3],
  [21.9, -9.3],
  [-12.4, 7.9],
  [3.9, 8.8],
  [12.1, 8],
  [13, 14],
  [21.8, 11.8],
  [-7.2, 17.6],
  [7.2, 17.4],
  [-10.7, 14.9],
  [-14.4, 14.5],
  [-16.5, 12.6],
  [-19.9, 12.5],
  [-21.4, 10],
  [-17.8, 8.2],
  [-20.5, 6.6],
  [-16.7, 5.2],
  [-21.7, -10.4],
];
export const outdoorObstacles: Footprint[] = [
  ...buildings.map((b) => footprint(b.x, b.z, b.w, b.d)),
  footprint(18, 7, 6.9, 4),
  footprint(0, 15, 2.9, 2.9),
  ...trees.map(([x, z]) => footprint(x, z, 0.6, 0.6)),
  ...lamps.map(([x, z]) => footprint(x, z, 0.23, 0.23)),
  ...benches.map(([x, z]) => footprint(x, z, 1.75, 0.7)),
  ...cars.map(([x, z], i) =>
    footprint(x, z, i === 1 ? 1.2 : 2.5, i === 1 ? 2.5 : 1.2),
  ),
];

/** Local original procedural scenery, batched by shape and shaded with instance colours. */
export function createOutdoor(): T.Group {
  const root = new T.Group();
  root.name = "Little Town";
  const geos = {
    box: new T.BoxGeometry(1, 1, 1),
    soft: new RoundedBoxGeometry(1, 1, 1, 1, 0.075),
    leaf: new T.IcosahedronGeometry(0.5, 1),
    pebble: new T.IcosahedronGeometry(0.5, 0),
    pillar: new T.CylinderGeometry(0.5, 0.5, 1, 12),
    cone: new T.ConeGeometry(0.5, 1, 9),
    disc: new T.CylinderGeometry(0.5, 0.5, 1, 32),
    ring: new T.TorusGeometry(0.44, 0.055, 6, 32),
  };
  type Shape = keyof typeof geos;
  const group = new Map<Shape, { mat: T.Matrix4; col: string }[]>();
  const pose = new T.Object3D();
  function part(
    shape: Shape,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    col: string,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    pose.position.set(x, y, z);
    pose.scale.set(w, h, d);
    pose.rotation.set(rx, ry, rz);
    pose.updateMatrix();
    if (!group.has(shape)) group.set(shape, []);
    group.get(shape)!.push({ mat: pose.matrix.clone(), col });
  }
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    rx = 0,
    ry = 0,
    rz = 0,
  ) => part("box", x, y, z, w, h, d, c, rx, ry, rz);
  const soft = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
  ) => part("soft", x, y, z, w, h, d, c);
  const post = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    c: string,
  ) => part("pillar", x, y, z, w, h, w, c);
  let seed = 4452;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  function sign(
    label: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    back: string,
    ink: string,
  ) {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 112;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = back;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 7, 624, 98);
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 60px Georgia, serif";
    ctx.fillText(label, 320, 57, 595);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    const plane = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: tex }),
    );
    plane.position.set(x, y, z);
    root.add(plane);
  }
  // The park rests on a raised, softly bevelled island with a visible earthen bank.
  soft(0, -0.57, 0, 51, 1.12, 40, "#ac9873");
  soft(0, -0.24, 0, 50.9, 0.5, 39.9, "#a7c678");
  box(0, 0.018, 0, 5, 0.05, 39.5, "#777f83");
  box(0, 0.02, 0, 50.3, 0.05, 5, "#777f83");
  for (const side of [-1, 1]) {
    for (const z of [-11.22, 11.22])
      box(side * 3.17, 0.075, z, 1.34, 0.14, 15.95, "#e2d7bf");
    for (const x of [-14.4, 14.4])
      box(x, 0.078, side * 3.16, 21.4, 0.145, 1.34, "#e2d7bf");
  }
  for (let i = -23; i <= 24; i += 2.35) {
    if (Math.abs(i) > 4.2) box(i, 0.054, 0, 1.05, 0.012, 0.09, "#f5de9c");
  }
  for (let i = -18; i <= 18; i += 2.35) {
    if (Math.abs(i) > 4.2) box(0, 0.054, i, 0.09, 0.012, 1.05, "#f5de9c");
  }
  for (let i = -1.98; i < 2.2; i += 0.56)
    for (const k of [-4.15, 4.15]) {
      box(i, 0.062, k, 0.32, 0.025, 1.02, "#fff3d5");
      box(k, 0.063, i, 1.02, 0.025, 0.32, "#fff3d5");
    }
  for (let i = -24; i < 25; i += 1.55)
    if (Math.abs(i) > 4.1) {
      for (const side of [-1, 1])
        box(i, 0.152, side * 3.16, 0.022, 0.009, 1.29, "#c6bba5");
    }
  for (let i = -19; i < 20; i += 1.55)
    if (Math.abs(i) > 4.1) {
      for (const side of [-1, 1])
        box(side * 3.16, 0.15, i, 1.29, 0.009, 0.022, "#c6bba5");
    }
  const grass = ["#abc77c", "#a7bf70", "#b3ca83", "#a2bd70"];
  for (let i = 0; i < 460; i++) {
    const x = rnd() * 48 - 24,
      z = rnd() * 38 - 19;
    if (Math.abs(x) < 4 || Math.abs(z) < 4) continue;
    part(
      "disc",
      x,
      0.032,
      z,
      0.24 + rnd() * 0.48,
      0.014,
      0.14 + rnd() * 0.3,
      grass[i % 4],
    );
  }
  function windowUnit(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    trim: string,
    side = false,
  ) {
    const frame = "#fff0cf",
      glass = "#759caa";
    const bit = (
      du: number,
      dy: number,
      depth: number,
      ww: number,
      hh: number,
      dd: number,
      color: string,
    ) => {
      if (side) box(x + depth, y + dy, z + du, dd, hh, ww, color);
      else box(x + du, y + dy, z + depth, ww, hh, dd, color);
    };
    bit(0, 0, 0, w + 0.14, h + 0.15, 0.12, frame);
    bit(0, 0, 0.071, w, h, 0.045, glass);
    bit(0, 0, 0.101, 0.068, h, 0.036, frame);
    bit(0, 0.09 * h, 0.102, w, 0.06, 0.04, frame);
    bit(0, -h / 2 - 0.085, 0.05, w + 0.26, 0.12, 0.21, trim);
  }
  function gable(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    rise: number,
    roof: string,
  ) {
    const a = Math.atan2(rise, w / 2),
      len = Math.hypot(w / 2, rise);
    // Roof ridge follows depth, with a cream triangular fascia below the eaves.
    for (const s of [-1, 1]) {
      box(
        x + s * w * 0.25,
        y + rise * 0.5,
        z,
        len + 0.13,
        0.27,
        d + 0.5,
        roof,
        0,
        0,
        -s * a,
      );
      for (let band = 0; band < 5; band++) {
        const f = (band + 0.28) / 5;
        box(
          x + s * (w / 2) * f,
          y + rise * (1 - f) + 0.14,
          z,
          0.05,
          0.055,
          d + 0.52,
          new T.Color(roof).lerp(new T.Color("#f6ddbd"), 0.12).getStyle(),
          0,
          0,
          -s * a,
        );
      }
    }
    for (let i = 0; i < 18; i++) {
      const f = (i + 0.5) / 18;
      box(
        x,
        y + rise * f,
        z,
        w * (1 - f),
        rise / 18 + 0.005,
        d - 0.12,
        "#e2d3ac",
      );
    }
    box(x, y + rise + 0.1, z, 0.22, 0.22, d + 0.62, roof);
  }
  function pot(x: number, z: number, base = 0) {
    post(x, base + 0.22, z, 0.51, 0.42, "#b87554");
    post(x, base + 0.43, z, 0.6, 0.14, "#cd9168");
    part("leaf", x, base + 0.67, z, 0.64, 0.57, 0.64, "#779650");
    for (let k = 0; k < 4; k++) {
      const a = k * 1.57;
      part(
        "pebble",
        x + Math.cos(a) * 0.2,
        base + 0.81,
        z + Math.sin(a) * 0.2,
        0.17,
        0.17,
        0.17,
        "#f6c565",
      );
    }
  }
  for (const [i, b] of buildings.entries()) {
    const { x, z, w, d, h, wall, roof, trim, name } = b,
      front = z + d / 2,
      side = x + w / 2;
    // Every entrance joins the pavement at a cross street.
    const south = z > 0;
    if (south) {
      box(x, 0.067, front + 0.85, w + 1.15, 0.12, 1.65, "#e6d8ba");
      box(
        side + 0.59,
        0.064,
        (front + 1.45 + 3.6) / 2,
        1.15,
        0.115,
        front + 1.45 - 3.6,
        "#e6d8ba",
      );
    } else
      box(
        x,
        0.07,
        (front - 3.6) / 2,
        1.45,
        0.13,
        Math.max(0.5, -3.6 - front),
        "#e6d8ba",
      );
    soft(x, 0.21, z, w + 0.21, 0.41, d + 0.19, "#bcaa8e");
    soft(x, h / 2 + 0.19, z, w, h, d, wall);
    box(x, 0.53, z, w + 0.085, 0.19, d + 0.085, "#d3ac88");
    box(x, h + 0.12, z, w + 0.24, 0.2, d + 0.24, "#fff0d1");
    for (const s of [-1, 1]) {
      box(
        x + s * (w / 2 - 0.11),
        h / 2 + 0.23,
        front + 0.02,
        0.17,
        h - 0.13,
        0.12,
        "#f2e4c5",
      );
    }
    const isShop = i === 2 || i === 3;
    if (isShop) {
      box(x, h + 0.28, z, w + 0.43, 0.34, d + 0.38, roof);
      box(x, h + 0.51, z, w + 0.55, 0.14, d + 0.54, "#eee0bd");
      box(x, h + 0.59, z, w + 0.11, 0.04, d + 0.1, roof);
      const awningY = h - 0.56;
      const stripe = (w - 0.04) / 13;
      for (let n = 0; n < 13; n++) {
        const color = n % 2 ? "#fff2d5" : i === 2 ? "#e39175" : "#71a787";
        const xx = x - w / 2 + (n + 0.5) * stripe;
        box(xx, awningY, front + 0.5, stripe + 0.005, 0.12, 1.13, color, 0.245);
        soft(xx, awningY - 0.19, front + 1.04, stripe, 0.24, 0.1, color);
      }
      sign(name, x, h + 0.08, front + 0.147, w - 0.52, 0.56, trim, "#fff1cf");
    } else {
      gable(x, h + 0.25, z, w + 0.47, d, i === 1 ? 1.08 : 1.33, roof);
      box(x - w * 0.29, h + 1.12, z - d * 0.18, 0.48, 1.44, 0.56, "#b48067");
      box(x - w * 0.29, h + 1.87, z - d * 0.18, 0.61, 0.16, 0.69, "#d2a587");
      if (i === 1) {
        box(x, h + 0.39, front - 0.37, 1.27, 1.23, 1.16, "#eace9f");
        part("cone", x, h + 1.49, front - 0.37, 1.9, 1.13, 1.9, roof);
        part(
          "disc",
          x,
          h + 0.58,
          front + 0.25,
          0.74,
          0.085,
          0.74,
          "#fff3d0",
          Math.PI / 2,
        );
        box(x + 0.07, h + 0.6, front + 0.302, 0.19, 0.035, 0.04, "#514e46");
        box(x, h + 0.69, front + 0.303, 0.035, 0.24, 0.04, "#514e46");
      } else {
        part(
          "disc",
          x,
          h + 0.71,
          front - 0.025,
          0.55,
          0.13,
          0.55,
          trim,
          Math.PI / 2,
        );
        part(
          "disc",
          x,
          h + 0.71,
          front + 0.045,
          0.4,
          0.09,
          0.4,
          "#8cabb4",
          Math.PI / 2,
        );
      }
      if (i === 1 || i === 4)
        sign(name, x, h - 0.19, front + 0.115, w * 0.67, 0.46, trim, "#fff3d9");
    }
    // Recessed door, panel, handle, stepped stoop and sandstone lintel.
    const doorX = x;
    box(doorX, 1.25, front + 0.075, 1.12, 2.14, 0.16, "#fff0d3");
    soft(doorX, 1.24, front + 0.18, 0.92, 1.98, 0.11, trim);
    box(doorX, 1.49, front + 0.25, 0.63, 0.79, 0.05, "#8aaeb3");
    box(doorX, 0.68, front + 0.25, 0.65, 0.35, 0.05, trim);
    part("leaf", doorX + 0.32, 1.04, front + 0.3, 0.1, 0.1, 0.1, "#ecce82");
    box(doorX, 0.17, front + 0.42, 1.37, 0.29, 0.76, "#c9b397");
    box(doorX, 0.08, front + 0.79, 1.58, 0.14, 0.39, "#ddd0af");
    for (const s of [-1, 1]) {
      windowUnit(
        x + s * w * 0.302,
        isShop ? 1.53 : 1.65,
        front + 0.064,
        isShop ? w * 0.24 : 0.99,
        isShop ? 1.3 : 1.04,
        trim,
      );
      if (!isShop) {
        for (const a of [-1, 1])
          box(
            x + s * w * 0.302 + a * 0.66,
            1.65,
            front + 0.1,
            0.15,
            1.1,
            0.09,
            trim,
          );
      }
      windowUnit(side + 0.05, 1.64, z + s * d * 0.255, 0.95, 1.04, trim, true);
      if (i === 1) {
        windowUnit(x + s * w * 0.32, 3.27, front + 0.06, 1.12, 0.66, trim);
        windowUnit(
          side + 0.05,
          3.32,
          z + s * d * 0.255,
          0.95,
          0.65,
          trim,
          true,
        );
      }
    }
    pot(x - w * 0.41, front + 0.46);
    pot(x + w * 0.41, front + 0.46);
  }
  // Stone piazza, tiered fountain and flower beds.
  part("disc", 0, 0.085, 15, 10.1, 0.16, 6.1, "#d6c6a5");
  part("disc", 0, 0.175, 15, 9.76, 0.04, 5.78, "#eadaaf");
  for (let n = 0; n < 16; n++) {
    const a = (n * Math.PI) / 8;
    part(
      "disc",
      Math.cos(a) * 2.6,
      0.201,
      15 + Math.sin(a) * 1.85,
      0.29,
      0.018,
      0.29,
      "#c8b69b",
    );
  }
  part("disc", 0, 0.33, 15, 3.13, 0.51, 3.13, "#a7ac9a");
  part("disc", 0, 0.58, 15, 3.32, 0.21, 3.32, "#dad4b6");
  part("disc", 0, 0.69, 15, 2.98, 0.042, 2.98, "#76bfbb");
  post(0, 0.97, 15, 0.56, 0.64, "#c6c5a4");
  part("disc", 0, 1.36, 15, 1.51, 0.27, 1.51, "#ddd5b3");
  part("disc", 0, 1.51, 15, 1.28, 0.02, 1.28, "#9fd5c9");
  post(0, 1.75, 15, 0.16, 0.46, "#a5ddd1");
  part("leaf", 0, 2.03, 15, 0.2, 0.34, 0.2, "#d1f3de");
  // The pond has an irregular boulder shoreline, reeds, lily pads and a timber jetty.
  part("disc", 18, 0.075, 7, 7.95, 0.12, 4.98, "#b1ad7d");
  part("disc", 18, 0.15, 7, 7.61, 0.09, 4.68, "#78b6ad");
  part("disc", 18, 0.2, 7, 6.49, 0.024, 3.82, "#69aaa8");
  for (let k = 0; k < 24; k++) {
    const a = (k * 2 * Math.PI) / 24,
      x = 18 + 3.74 * Math.cos(a),
      z = 7 + 2.29 * Math.sin(a);
    if (k % 3 === 0)
      part(
        "pebble",
        x,
        0.26,
        z,
        0.54 + rnd() * 0.34,
        0.42,
        0.52,
        k % 2 ? "#a8ae94" : "#c5c6a5",
        rnd(),
        a,
      );
    if (k % 4 === 0)
      for (let s = 0; s < 3; s++) {
        const xx = x + rnd() * 0.27,
          zz = z + rnd() * 0.19;
        post(xx, 0.43, zz, 0.055, 0.68, "#859b59");
        post(xx, 0.8, zz, 0.1, 0.19, "#9a8055");
      }
    if (k % 3 === 2) {
      const xx = 18 + Math.cos(a) * 2.45,
        zz = 7 + Math.sin(a) * 1.4;
      part("disc", xx, 0.235, zz, 0.58, 0.035, 0.38, "#8ebd85");
      if (k % 2) part("leaf", xx, 0.3, zz, 0.21, 0.16, 0.18, "#f5c5ab");
    }
  }
  for (let k = 0; k < 7; k++)
    box(17, 0.31, 9 + k * 0.23, 1.28, 0.13, 0.215, "#ab8b65");
  for (const x of [16.45, 17.55])
    for (const z of [9.05, 10.32]) post(x, 0.26, z, 0.11, 0.55, "#7c7257");
  function tree(x: number, z: number, i: number) {
    const size = 0.78 + rnd() * 0.36,
      h = size * (2.6 + rnd() * 0.86);
    const pine = x < -15 && z > 0 && i % 2 === 0;
    post(x, h * 0.35, z, 0.42 * size, h * 0.68, "#93785a");
    const palette = [
      "#82a555",
      "#729554",
      "#96af66",
      "#91ad5a",
      "#719b62",
      "#98b873",
    ];
    if (pine) {
      for (let k = 0; k < 3; k++) {
        const span = size * (2.4 - k * 0.45);
        part(
          "cone",
          x,
          h * (0.51 + 0.23 * k),
          z,
          span,
          h * 0.7,
          span,
          palette[(i + k) % 6],
          0,
          0.17 * k,
        );
      }
    } else {
      const col = palette[i % 6];
      for (let k = 0; k < 4; k++) {
        const a = k * 1.57 + 0.3;
        part(
          "leaf",
          x + Math.cos(a) * 0.58 * size,
          h * (0.68 + 0.05 * (k % 2)),
          z + Math.sin(a) * 0.58 * size,
          1.8 * size,
          1.8 * size,
          1.68 * size,
          col,
          0,
          a,
        );
      }
      part(
        "leaf",
        x + 0.08,
        h * 0.99,
        z,
        1.93 * size,
        1.86 * size,
        1.95 * size,
        palette[(i + 2) % 6],
      );
      if (i % 6 === 0)
        for (let k = 0; k < 5; k++) {
          const a = k * 1.26;
          part(
            "leaf",
            x + Math.cos(a) * 1.24 * size,
            h * 0.68 + 0.12 * (k % 2),
            z + Math.sin(a) * 1.18 * size,
            0.21,
            0.22,
            0.21,
            "#d78760",
          );
        }
    }
  }
  trees.forEach(([x, z], i) => tree(x, z, i));
  function flowerBed(x: number, z: number, w: number, d: number) {
    soft(x, 0.11, z, w, 0.19, d, "#a9b979");
    const colors = ["#f1ba73", "#f0d794", "#d79193", "#f8edc7", "#ae9dbd"];
    for (let k = 0; k < Math.floor(w * d * 5); k++) {
      const xx = x + (rnd() - 0.5) * w * 0.94,
        zz = z + (rnd() - 0.5) * d * 0.9,
        y = 0.22 + rnd() * 0.16;
      part("pillar", xx, y * 0.52, zz, 0.035, y, 0.035, "#729053");
      part("pebble", xx, y + 0.065, zz, 0.16, 0.14, 0.16, colors[k % 5]);
    }
  }
  for (const bed of [
    [-8.7, 15.4, 2.3, 1.1],
    [8.1, 15.5, 3, 1.3],
    [-13, -4.9, 2, 0.77],
    [13.9, -6.6, 1.34, 1.35],
    [-17.5, 10.2, 2, 1],
    [-17.3, 6.4, 1.5, 0.8],
    [19, 12.3, 2.7, 1.1],
  ])
    flowerBed(bed[0], bed[1], bed[2], bed[3]);
  for (const [x, z] of benches) {
    for (const off of [-0.58, 0.58]) {
      box(x + off, 0.3, z, 0.1, 0.49, 0.53, "#64756a");
      box(x + off, 0.66, z - 0.25, 0.085, 0.81, 0.085, "#64756a");
    }
    for (let s = 0; s < 3; s++)
      soft(x, 0.53, z - 0.21 + s * 0.17, 1.8, 0.095, 0.14, "#bc9369");
    for (let s = 0; s < 2; s++)
      soft(x, 0.78 + s * 0.2, z - 0.28, 1.82, 0.14, 0.09, "#bd956e");
  }
  const lights: T.Matrix4[] = [];
  for (const [x, z] of lamps) {
    post(x, 0.23, z, 0.35, 0.42, "#617c73");
    post(x, 1.47, z, 0.14, 2.64, "#53706c");
    post(x, 2.86, z, 0.43, 0.13, "#536968");
    pose.position.set(x, 3.08, z);
    pose.scale.set(0.35, 0.41, 0.35);
    pose.rotation.set(0, 0, 0);
    pose.updateMatrix();
    lights.push(pose.matrix.clone());
    part("cone", x, 3.4, z, 0.67, 0.35, 0.67, "#536968");
  }
  const bulbMat = new T.MeshStandardMaterial({
    color: "#fff0c8",
    emissive: "#ffd493",
    emissiveIntensity: 0.1,
    roughness: 1,
  });
  const bulbs = new T.InstancedMesh(geos.soft, bulbMat, lights.length);
  bulbs.name = "streetlight-glass";
  lights.forEach((m, i) => bulbs.setMatrixAt(i, m));
  root.add(bulbs);
  for (const [x, z] of [
    [-5.5, 3.35],
    [11.9, -4.1],
    [5.8, 15.35],
  ]) {
    post(x, 0.41, z, 0.49, 0.78, "#67887a");
    post(x, 0.82, z, 0.57, 0.1, "#597266");
    box(x, 0.66, z + 0.245, 0.27, 0.12, 0.027, "#3f574d");
  }
  const carCols = ["#cb8471", "#86b3b3", "#d8aa66"];
  cars.forEach(([x, z], i) => {
    const r = i === 1 ? Math.PI / 2 : 0;
    const car = (
      shape: Shape,
      l: number,
      y: number,
      b: number,
      w: number,
      h: number,
      d: number,
      c: string,
      rx = 0,
    ) =>
      part(
        shape,
        x + l * Math.cos(r) + b * Math.sin(r),
        y,
        z - l * Math.sin(r) + b * Math.cos(r),
        w,
        h,
        d,
        c,
        rx,
        r,
      );
    car("soft", 0, 0.45, 0, 2.55, 0.55, 1.24, carCols[i]);
    car("soft", -0.15, 0.88, 0, 1.49, 0.59, 1.1, "#688b9a");
    car("soft", -0.15, 1.19, 0, 1.36, 0.1, 1.1, carCols[i]);
    for (const s of [-1, 1]) {
      car("box", -0.15, 0.9, s * 0.55, 0.12, 0.55, 0.06, carCols[i]);
      for (const t of [-1, 1]) {
        car("leaf", s * 0.77, 0.33, t * 0.6, 0.49, 0.49, 0.19, "#404b4b");
        car("leaf", s * 0.77, 0.33, t * 0.69, 0.25, 0.25, 0.062, "#c5c8b7");
      }
      car("box", 1.27, 0.51, s * 0.38, 0.055, 0.17, 0.27, "#f8dd9e");
    }
  });
  // Fences leave gates at paths, sufficiently back from the main play space.
  function fence(x: number, z: number, n: number) {
    for (let k = 0; k < n; k++) {
      soft(x + k * 0.73, 0.48, z, 0.17, 0.92, 0.17, "#efe2bf");
      part("cone", x + k * 0.73, 0.99, z, 0.23, 0.18, 0.23, "#efe2bf");
      if (k < n - 1)
        for (const y of [0.37, 0.68])
          box(x + k * 0.73 + 0.36, y, z, 0.74, 0.105, 0.08, "#e6d5b0");
    }
  }
  fence(-21.2, -10.1, 9);
  fence(-10.9, -9.9, 9);
  fence(15.05, -11, 9);
  fence(15, 13, 8);
  // Foreground furniture and café terrace sit to one side of the public entrance.
  for (const xx of [-11.55, -12.95]) {
    post(xx, 0.4, 10.4, 0.12, 0.76, "#8d7963");
    part("disc", xx, 0.82, 10.4, 1.01, 0.11, 1.01, "#d0a87a");
    for (const side of [-1, 1]) {
      post(xx, 0.24, 10.4 + side * 0.7, 0.11, 0.42, "#847762");
      part("disc", xx, 0.46, 10.4 + side * 0.7, 0.47, 0.08, 0.47, "#a78360");
    }
  }
  // A letterbox marks the family gate, produce crates and a chalkboard distinguish the shops.
  post(-9.33, 0.56, -3.92, 0.15, 1.0, "#926f51");
  soft(-9.33, 1.08, -3.92, 0.51, 0.43, 0.46, "#7fa395");
  box(-9.33, 1.13, -3.677, 0.31, 0.045, 0.028, "#475e58");
  box(-9.03, 1.3, -3.92, 0.06, 0.28, 0.14, "#c87e61");
  for (let c = 0; c < 2; c++) {
    const xx = 9.85 + c * 0.74,
      zz = 10.1;
    soft(xx, 0.37, zz, 0.7, 0.37, 0.66, "#ae865e");
    for (const ss of [-1, 1])
      for (const yy of [0.37, 0.54])
        box(xx, yy, zz + ss * 0.32, 0.73, 0.095, 0.055, "#cba47a");
    for (let n = 0; n < 6; n++) {
      const dx = ((n % 3) - 1) * 0.18,
        dz = (Math.floor(n / 3) - 0.5) * 0.22;
      part(
        "leaf",
        xx + dx,
        0.59,
        zz + dz,
        0.22,
        0.23,
        0.23,
        c ? "#d9a44f" : "#bd7862",
      );
    }
  }
  box(-10.16, 0.56, 10.13, 0.69, 0.92, 0.12, "#c4a175", -0.1);
  box(-10.16, 0.56, 10.21, 0.57, 0.76, 0.045, "#486a61", -0.1);
  for (let i = 0; i < 3; i++)
    box(
      -10.17,
      0.7 - i * 0.135,
      10.244,
      0.32 - i * 0.045,
      0.028,
      0.024,
      "#ede6ca",
    );
  for (const side of [-1, 1])
    box(-10.16 + side * 0.27, 0.25, 9.98, 0.09, 0.54, 0.1, "#b28a63", 0.29);
  // Bicycle beside school: spoked wheels, painted triangular frame, saddle and bars.
  for (const off of [-0.51, 0.51]) {
    part("ring", 10.45 + off, 0.47, -4.95, 0.85, 0.85, 0.52, "#52645f");
    for (let j = 0; j < 4; j++)
      box(
        10.45 + off,
        0.47,
        -4.95,
        0.69,
        0.024,
        0.047,
        "#acb4a5",
        0,
        0,
        (j * Math.PI) / 4,
      );
  }
  box(10.13, 0.56, -4.94, 0.53, 0.06, 0.07, "#c98561", 0, 0, -0.3);
  box(10.46, 0.71, -4.94, 0.65, 0.07, 0.075, "#c98561", 0, 0, 0.66);
  box(10.28, 0.77, -4.94, 0.06, 0.65, 0.07, "#bc896b", 0, 0, 0.46);
  box(10.28, 1.06, -4.94, 0.31, 0.075, 0.15, "#6e6559");
  box(10.85, 0.78, -4.94, 0.06, 0.72, 0.07, "#76928b", 0, 0, 0.29);
  box(10.74, 1.12, -4.94, 0.11, 0.065, 0.35, "#708079");
  for (let n = 0; n < 9; n++) {
    const xx = 16.6 + rnd() * 2.9,
      zz = 6.1 + rnd() * 1.5;
    soft(xx, 0.226, zz, 0.26 + rnd() * 0.42, 0.016, 0.042, "#9ccac0");
  }
  // Soft distant slopes give the camera a horizon even around the map edges.
  for (let i = 0; i < 34; i++) {
    const a = (i * Math.PI * 2) / 34,
      x = Math.cos(a) * (40 + rnd() * 5),
      z = Math.sin(a) * (34 + rnd() * 5);
    part(
      "leaf",
      x,
      -3.6,
      z,
      12 + rnd() * 9,
      9 + rnd() * 7,
      12 + rnd() * 8,
      i % 2 ? "#a6c590" : "#b2cb95",
      0,
      a,
    );
  }
  const mat = new T.MeshStandardMaterial({ roughness: 0.94, metalness: 0 });
  for (const [shape, instances] of group) {
    const mesh = new T.InstancedMesh(geos[shape], mat, instances.length);
    const tint = new T.Color();
    instances.forEach(({ mat: m, col }, i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, tint.set(col));
    });
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    root.add(mesh);
  }
  return root;
}
