import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type Point = [number, number, number];
type Form = "box" | "round" | "ball" | "tube" | "cone";
const geometry: Record<Form, THREE.BufferGeometry> = {
  box: new THREE.BoxGeometry(1, 1, 1),
  round: new RoundedBoxGeometry(1, 1, 1, 1, 0.1),
  ball: new THREE.SphereGeometry(0.5, 10, 8),
  tube: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
  cone: new THREE.ConeGeometry(0.5, 1, 10),
};
const finish = new THREE.MeshStandardMaterial({ roughness: 0.92 });
const timber = "#aa7853",
  lightWood = "#d8a977",
  cream = "#f7e8ca",
  teal = "#54867d",
  leaf = "#78976b";

/** The central aisle runs from the entry mat at +Z to the back activity station. */
export function createInterior(id: "home" | "school" | "cafe"): THREE.Group {
  const room = new THREE.Group();
  const batches = new Map<
    Form,
    { matrix: THREE.Matrix4; color: THREE.Color }[]
  >();
  function add(
    form: Form,
    color: string,
    pos: Point,
    scale: Point,
    r: Point = [0, 0, 0],
  ) {
    if (!batches.has(form)) batches.set(form, []);
    const rotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(...r));
    batches
      .get(form)!
      .push({
        color: new THREE.Color(color),
        matrix: new THREE.Matrix4().compose(
          new THREE.Vector3(...pos),
          rotation,
          new THREE.Vector3(...scale),
        ),
      });
  }
  function block(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    add("box", c, [x, y, z], [w, h, d]);
  }
  function cushion(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    add("round", c, [x, y, z], [w, h, d]);
  }
  function pot(x: number, y: number, z: number, s = 1) {
    add(
      "tube",
      "#c88664",
      [x, y + 0.18 * s, z],
      [0.43 * s, 0.36 * s, 0.43 * s],
    );
    add(
      "tube",
      "#e0a184",
      [x, y + 0.34 * s, z],
      [0.46 * s, 0.07 * s, 0.46 * s],
    );
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7,
        radius = s * (0.12 + (i % 2) * 0.025);
      add(
        "ball",
        i % 2 ? leaf : "#467d63",
        [
          x + Math.cos(a) * radius,
          y + s * (0.56 + 0.06 * (i % 3)),
          z + Math.sin(a) * radius,
        ],
        [s * 0.22, s * 0.53, s * 0.19],
        [Math.sin(a) * 0.42, 0, -Math.cos(a) * 0.42],
      );
    }
  }
  function painting(x: number, y: number, z: number, w: number, h: number) {
    block(timber, x, y, z, w, h, 0.07);
    block("#9bc8c0", x, y, z + 0.045, w * 0.86, h * 0.82, 0.025);
    add(
      "ball",
      "#f4d799",
      [x + w * 0.18, y + h * 0.15, z + 0.068],
      [h * 0.24, h * 0.24, 0.024],
    );
    add(
      "ball",
      "#729979",
      [x - w * 0.1, y - h * 0.15, z + 0.064],
      [w * 0.61, h * 0.33, 0.022],
    );
    add(
      "ball",
      "#467d70",
      [x + w * 0.15, y - h * 0.23, z + 0.082],
      [w * 0.48, h * 0.25, 0.022],
    );
  }
  function window(x: number, width: number, curtains: boolean) {
    const y = 2.24,
      z = -3.28;
    block(cream, x, y, z, width, 1.68, 0.17);
    block("#a3d6da", x, y, z + 0.1, width - 0.12, 1.52, 0.045);
    block("#c3e5dc", x, y - 0.49, z + 0.126, width - 0.13, 0.45, 0.02);
    block(cream, x, y, z + 0.14, 0.07, 1.52, 0.055);
    block(cream, x, y, z + 0.14, width - 0.08, 0.07, 0.06);
    block(lightWood, x, y - 0.87, z + 0.05, width + 0.19, 0.13, 0.43);
    if (curtains)
      for (const side of [-1, 1]) {
        block(
          "#bd705c",
          x + side * width * 0.414,
          y + 0.045,
          z + 0.18,
          width * 0.18,
          1.72,
          0.1,
        );
        for (let i = 0; i < 3; i++)
          block(
            "#d48670",
            x + side * width * 0.414 + (i - 1) * 0.12,
            y + 0.05,
            z + 0.239,
            0.04,
            1.7,
            0.025,
          );
        block(
          "#e1bb77",
          x + side * width * 0.414,
          y - 0.21,
          z + 0.254,
          width * 0.18,
          0.085,
          0.025,
        );
      }
  }
  function table(x: number, z: number, w: number, d: number, h: number) {
    cushion(lightWood, x, h, z, w, 0.16, d);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        block(
          timber,
          x + sx * w * 0.39,
          h / 2,
          z + sz * d * 0.35,
          0.12,
          h,
          0.12,
        );
  }
  function mug(x: number, y: number, z: number, c: string) {
    add("tube", c, [x, y + 0.105, z], [0.2, 0.21, 0.2]);
    add("tube", "#654936", [x, y + 0.216, z], [0.152, 0.011, 0.152]);
    cushion(c, x + 0.106, y + 0.106, z, 0.11, 0.1, 0.072);
  }
  function bookshelf(x: number, z: number, w: number) {
    block("#886348", x, 1.0, z, w, 2.0, 0.18);
    for (const s of [-1, 1])
      block(
        lightWood,
        x + s * (w / 2 - 0.045),
        1.0,
        z + 0.18,
        0.09,
        2.04,
        0.51,
      );
    const bookColors = [
      "#7f9b88",
      "#d39871",
      "#668997",
      "#c0a375",
      "#b6766a",
      "#8f83a3",
    ];
    for (let row = 0; row < 3; row++) {
      const y = 0.09 + row * 0.64;
      block(lightWood, x, y, z + 0.19, w, 0.09, 0.54);
      for (let i = 0; i < Math.floor(w / 0.19) - 2; i++) {
        const h = 0.29 + ((i * 3 + row) % 5) * 0.054;
        block(
          bookColors[(i + row * 3) % bookColors.length],
          x - w * 0.43 + i * 0.19,
          y + h / 2 + 0.05,
          z + 0.29,
          0.156,
          h,
          0.28,
        );
      }
    }
    block(lightWood, x, 2.01, z + 0.15, w + 0.09, 0.1, 0.58);
  }
  const wall =
    id === "home" ? "#efe2b9" : id === "school" ? "#e5e3c8" : "#e9d8bc";
  const panel =
    id === "home" ? "#8faa93" : id === "school" ? "#9eafa2" : "#87a398";
  block("#926f53", 0, -0.29, 0, 11.6, 0.45, 8.45);
  // Long floorboards have staggered joints across alternate rows.
  for (let j = 0; j < 18; j++) {
    const z = -4.05 + j * 0.466,
      shift = (j % 2) * 1.455;
    for (let i = -1; i < 5; i++) {
      const left = Math.max(-5.75, -5.75 + i * 2.91 + shift),
        right = Math.min(5.75, -5.75 + (i + 1) * 2.91 + shift);
      if (right - left > 0.03)
        block(
          ["#e6c397", "#e2bd90", "#eac9a3", "#dfb98d"][(i + j + 5) % 4],
          (left + right) / 2,
          -0.055,
          z,
          right - left - 0.02,
          0.1,
          0.453,
        );
    }
  }
  block(wall, 0, 1.74, -3.52, 11.56, 3.52, 0.26);
  block(panel, 0, 0.49, -3.345, 11.55, 0.98, 0.11);
  block(cream, 0, 1.0, -3.298, 11.58, 0.085, 0.16);
  block(timber, 0, 0.09, -3.278, 11.6, 0.16, 0.15);
  block(lightWood, 0, 3.52, -3.5, 11.75, 0.15, 0.41);
  for (let n = -5; n <= 5; n++) block(panel, n, 0.48, -3.27, 0.068, 0.88, 0.05);
  // Low side walls keep the room readable from a raised camera.
  for (const side of [-1, 1]) {
    block(panel, side * 5.68, 0.41, 0.23, 0.2, 0.82, 7.76);
    block(lightWood, side * 5.68, 0.87, 0.23, 0.26, 0.11, 7.79);
  }
  block("#b79266", 0, 0.012, 3.49, 1.62, 0.025, 0.69);
  for (let i = -3; i <= 3; i++)
    block("#ceb18b", i * 0.19, 0.029, 3.49, 0.069, 0.009, 0.61);

  if (id === "home") {
    window(-1.95, 2.38, true);
    painting(2.55, 2.18, -3.33, 1.28, 1.02);
    // Quilted bed in a wood frame and bedside lamp.
    cushion(timber, -4.74, 0.3, -0.27, 1.54, 0.42, 2.86);
    cushion(cream, -4.74, 0.56, -0.27, 1.5, 0.21, 2.75);
    cushion(teal, -4.74, 0.7, 0.22, 1.53, 0.19, 1.79);
    for (let n = 0; n < 5; n++)
      block("#84aa99", -4.74, 0.799, -0.48 + n * 0.326, 1.45, 0.014, 0.038);
    cushion(cream, -4.74, 0.73, -1.1, 1.05, 0.2, 0.51);
    cushion(lightWood, -4.74, 0.68, -1.74, 1.6, 0.99, 0.18);
    table(-4.67, -2.52, 0.77, 0.68, 0.73);
    add("tube", timber, [-4.67, 0.98, -2.51], [0.11, 0.4, 0.11]);
    add("cone", "#f8d99b", [-4.67, 1.24, -2.51], [0.55, 0.42, 0.55]);
    // Sofa side-on along the east wall.
    cushion("#aa6d52", 4.82, 0.3, -0.1, 1.19, 0.4, 2.65);
    cushion("#cb866c", 5.27, 0.78, -0.1, 0.28, 1.03, 2.65);
    for (const s of [-1, 1]) {
      cushion("#d59c7f", 4.72, 0.61, -0.1 + s * 0.59, 0.96, 0.32, 1.1);
      cushion("#bf8067", 4.75, 0.72, -0.1 + s * 1.26, 1.1, 0.59, 0.21);
    }
    add(
      "round",
      "#e5bb73",
      [4.98, 0.95, -0.91],
      [0.29, 0.48, 0.49],
      [0.12, 0, 0.2],
    );
    // Kitchen with tiled splashback, brass tap, enamel hob.
    for (let n = 0; n < 8; n++)
      for (let j = 0; j < 2; j++)
        block(
          j % 2 ? "#dbdfca" : "#e4e7d2",
          -0.74 + n * 0.39,
          1.17 + j * 0.23,
          -3.257,
          0.375,
          0.21,
          0.04,
        );
    cushion("#8ba394", 0.66, 0.5, -2.93, 3.34, 0.97, 0.77);
    for (let n = 0; n < 4; n++) {
      const x = -0.57 + n * 0.81;
      block("#acba9e", x, 0.49, -2.52, 0.73, 0.76, 0.055);
      block(timber, x + 0.22, 0.72, -2.477, 0.16, 0.04, 0.03);
    }
    block("#f3e5cc", 0.66, 1.035, -2.92, 3.48, 0.15, 0.89);
    cushion("#8aadaa", -0.32, 1.119, -2.92, 0.69, 0.036, 0.48);
    block("#ab9063", -0.32, 1.3, -3.19, 0.064, 0.39, 0.064);
    block("#ab9063", -0.32, 1.47, -3.1, 0.064, 0.056, 0.22);
    for (const s of [-1, 1])
      add(
        "tube",
        "#4d5951",
        [1.46 + s * 0.21, 1.12, -2.9],
        [0.32, 0.044, 0.32],
      );
    pot(3.9, 0, 2.65, 0.93);
    block("#c5996b", -0.25, 0.014, 0.22, 3.1, 0.024, 2.1);
    block("#d6af81", -0.25, 0.029, 0.22, 2.86, 0.012, 1.86);
    for (const s of [-1, 1])
      block("#b78d62", -0.25, 0.038, 0.22 + s * 0.75, 2.67, 0.009, 0.053);
  } else if (id === "school") {
    window(-3.85, 1.67, false);
    // Blackboard with written sums and coordinate axes.
    block(timber, 0.05, 2.05, -3.29, 3.89, 1.82, 0.17);
    block("#406e61", 0.05, 2.05, -3.17, 3.7, 1.64, 0.086);
    block(lightWood, 0.05, 1.17, -3.1, 3.97, 0.12, 0.36);
    const chalk = "#e8ebce";
    block(chalk, -0.99, 2.19, -3.115, 0.55, 0.035, 0.018);
    block(chalk, -0.99, 2.19, -3.115, 0.035, 0.46, 0.018);
    for (const h of [-0.08, 0.08])
      block(chalk, -0.15, 2.19 + h, -3.115, 0.47, 0.035, 0.018);
    block(chalk, 0.65, 2.0, -3.115, 0.034, 0.78, 0.018);
    block(chalk, 1.09, 1.66, -3.115, 0.89, 0.034, 0.018);
    add("box", chalk, [1.06, 1.96, -3.11], [0.79, 0.04, 0.018], [0, 0, 0.56]);
    block("#d8aa76", 1.26, 1.27, -3.08, 0.36, 0.105, 0.13);
    // Round analog wall clock and pinboard.
    add(
      "tube",
      timber,
      [2.99, 2.67, -3.27],
      [0.75, 0.1, 0.75],
      [Math.PI / 2, 0, 0],
    );
    add(
      "tube",
      cream,
      [2.99, 2.67, -3.195],
      [0.65, 0.06, 0.65],
      [Math.PI / 2, 0, 0],
    );
    block("#4b6357", 2.99, 2.76, -3.15, 0.026, 0.19, 0.018);
    add(
      "box",
      "#4b6357",
      [3.05, 2.64, -3.14],
      [0.15, 0.027, 0.018],
      [0, 0, -0.49],
    );
    bookshelf(4.22, -3.09, 2.16);
    for (const x of [-4.75, 4.75])
      for (const z of [-0.66, 1.82]) {
        table(x, z, 1.29, 0.81, 0.8);
        block("#719389", x - 0.19, 0.907, z, 0.47, 0.06, 0.32);
        block("#e8d8af", x - 0.19, 0.946, z, 0.418, 0.014, 0.285);
        cushion(teal, x, 0.46, z + 0.69, 0.63, 0.13, 0.58);
        cushion(teal, x, 0.77, z + 0.93, 0.64, 0.46, 0.12);
        for (const sx of [-1, 1])
          for (const sz of [-1, 1])
            block(
              timber,
              x + sx * 0.22,
              0.236,
              z + 0.69 + sz * 0.19,
              0.071,
              0.46,
              0.072,
            );
      }
    table(-0.37, -2.82, 2.09, 0.82, 0.89);
    for (let n = 0; n < 3; n++)
      block(
        ["#bb776d", "#7f94a7", "#dbbb84"][n],
        -0.85 + n * 0.033,
        1.03 + n * 0.082,
        -2.82,
        0.6,
        0.08,
        0.39,
      );
    pot(0.31, 0.97, -2.84, 0.53);
  } else {
    window(-3.7, 1.98, false);
    painting(3.59, 2.27, -3.31, 1.35, 1.1);
    block(timber, 0.02, 2.34, -3.29, 2.88, 1.29, 0.13);
    block("#4a7064", 0.02, 2.34, -3.2, 2.71, 1.1, 0.05);
    for (let n = 0; n < 4; n++) {
      block(cream, -0.36, 2.68 - n * 0.2, -3.165, 1.0 - n * 0.1, 0.024, 0.014);
      block("#d7bb89", 0.86, 2.68 - n * 0.2, -3.165, 0.26, 0.028, 0.014);
    }
    cushion("#738f7c", 0.0, 0.52, -2.8, 5.0, 1.01, 1.12);
    for (let n = 0; n < 14; n++)
      block("#96a389", -2.32 + n * 0.355, 0.49, -2.23, 0.05, 0.79, 0.038);
    block("#d6ac78", 0, 1.061, -2.8, 5.18, 0.15, 1.27);
    // Espresso machine, handles, cups and sliced loaves on serving boards.
    cushion("#a66653", -0.99, 1.51, -2.83, 1.12, 0.78, 0.62);
    block("#d2d1bb", -0.99, 1.57, -2.456, 0.96, 0.38, 0.16);
    block("#5b6b61", -0.99, 1.38, -2.35, 0.83, 0.065, 0.26);
    for (const sign of [-1, 1]) {
      add(
        "tube",
        "#424f49",
        [-0.99 + sign * 0.235, 1.66, -2.35],
        [0.073, 0.14, 0.073],
      );
      mug(-0.99 + sign * 0.235, 1.41, -2.34, cream);
    }
    block(timber, 1.28, 1.16, -2.72, 1.67, 0.08, 0.85);
    for (let n = 0; n < 6; n++) {
      const x = 0.77 + (n % 3) * 0.45,
        z = -2.9 + Math.floor(n / 3) * 0.37;
      add("ball", "#d79950", [x, 1.31, z], [0.4, 0.25, 0.3]);
      for (const s of [-1, 1])
        add(
          "round",
          "#f0c782",
          [x + s * 0.068, 1.415, z],
          [0.031, 0.016, 0.146],
          [0, s * 0.3, 0],
        );
    }
    for (const side of [-1, 1]) {
      const x = side * 4.79;
      add("tube", lightWood, [x, 0.87, 0.05], [1.12, 0.13, 1.12]);
      add("tube", "#586d61", [x, 0.47, 0.05], [0.14, 0.86, 0.14]);
      add("tube", "#586d61", [x, 0.09, 0.05], [0.59, 0.11, 0.59]);
      mug(x - 0.19, 0.94, 0.11, cream);
      pot(x + 0.16, 0.94, -0.03, 0.43);
      for (const z of [-0.95, 1.05]) {
        add("tube", "#bf8368", [x, 0.55, z], [0.6, 0.14, 0.6]);
        for (let n = 0; n < 3; n++) {
          const a = n * 2.095;
          block(
            timber,
            x + Math.cos(a) * 0.18,
            0.26,
            z + Math.sin(a) * 0.18,
            0.075,
            0.52,
            0.075,
          );
        }
      }
    }
    pot(-4.67, 0, 2.86, 1.09);
  }
  for (const [kind, parts] of batches) {
    const mesh = new THREE.InstancedMesh(geometry[kind], finish, parts.length);
    parts.forEach(({ matrix, color }, i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, color);
    });
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    room.add(mesh);
  }
  return room;
}
