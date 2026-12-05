import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Point = [number, number, number];
const box = new RoundedBoxGeometry(1, 1, 1, 1, 0.19);
const ball = new THREE.SphereGeometry(0.5, 10, 8);
const softMat = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.88,
});
const baked = new Map<string, THREE.BufferGeometry>();
const poses = [
  ["#edbc98", "#493327", "#407f77", "#6a87ae"], // Emma
  ["#986344", "#332324", "#d7814d", "#365b78"],
  ["#dca57c", "#302e32", "#88a3bb", "#47485c"],
  ["#ba7b56", "#392b37", "#bd7385", "#405873"],
  ["#e4b48b", "#80766f", "#a8a37b", "#4e5860"],
  ["#9d694b", "#3f332f", "#668779", "#4c6260"],
  ["#f0bd9c", "#ab643e", "#ac819f", "#556372"],
  ["#cd916a", "#5b4939", "#81a2ae", "#524c50"],
  ["#deb090", "#63483b", "#c77969", "#69857b"],
  ["#d8a27e", "#564038", "#7d9db5", "#526375"],
];
class Sculpt {
  private pieces: THREE.BufferGeometry[] = [];
  add(
    geometry: THREE.BufferGeometry,
    color: string,
    position: Point,
    scale: Point,
    rotate: Point = [0, 0, 0],
  ) {
    const piece = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    piece.deleteAttribute("uv");
    const c = new THREE.Color(color);
    const colors = new Float32Array(piece.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) colors.set([c.r, c.g, c.b], i);
    piece.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const rotation = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(...rotate),
    );
    piece.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(...position),
        rotation,
        new THREE.Vector3(...scale),
      ),
    );
    this.pieces.push(piece);
  }
  cub(c: string, p: Point, s: Point, r?: Point) {
    this.add(box, c, p, s, r);
  }
  egg(c: string, p: Point, s: Point, r?: Point) {
    this.add(ball, c, p, s, r);
  }
  finish(key: string) {
    let geometry = baked.get(key);
    if (!geometry) {
      geometry = mergeGeometries(this.pieces)!;
      baked.set(key, geometry);
    }
    for (const g of this.pieces) g.dispose();
    const mesh = new THREE.Mesh(geometry, softMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
}
interface Rig {
  body: THREE.Group;
  head: THREE.Object3D;
  arms: THREE.Object3D[];
  legs: THREE.Object3D[];
  phase: number;
  stride: number;
}
export function makeCharacter(index: number, hoodie = "#edb53e"): THREE.Group {
  const player = index < 0;
  const [skin, hair, shirt, pants] = player
    ? ["#e0a87e", "#56382b", hoodie, "#34485e"]
    : poses[index % poses.length];
  const root = new THREE.Group(),
    body = new THREE.Group();
  root.add(body);
  const key = player ? "player-" + hoodie : String(index);
  const face = new Sculpt();
  face.cub(skin, [0, 0, 0], [0.68, 0.57, 0.54]);
  face.egg(skin, [0, -0.045, 0.27], [0.106, 0.105, 0.093]);
  for (const sign of [-1, 1]) {
    face.egg(skin, [sign * 0.331, -0.018, 0.008], [0.13, 0.19, 0.13]);
    face.egg("#dfa083", [sign * 0.346, -0.023, 0.055], [0.064, 0.097, 0.05]);
    face.egg("#302724", [sign * 0.145, 0.008, 0.263], [0.057, 0.085, 0.028]);
    face.egg(
      "#fff5e0",
      [sign * 0.143 - 0.009, 0.021, 0.278],
      [0.015, 0.019, 0.009],
    );
    face.egg(
      hair,
      [sign * 0.146, 0.094, 0.26],
      [0.094, 0.025, 0.023],
      [0, 0, sign * 0.075],
    );
    face.egg("#da937a", [sign * 0.209, -0.073, 0.245], [0.085, 0.031, 0.026]);
  }
  for (const side of [-1, 1])
    face.egg(
      "#9c6350",
      [side * 0.021, -0.114, 0.265],
      [0.052, 0.016, 0.016],
      [0, 0, side * 0.2],
    );
  face.cub(hair, [0, 0.194, -0.035], [0.705, 0.25, 0.565]);
  face.cub(hair, [0, 0.035, -0.2], [0.68, 0.37, 0.22]);
  const fringe = (side: number) => {
    face.egg(
      hair,
      [side * 0.14, 0.164, 0.2],
      [0.395, 0.19, 0.19],
      [0, 0, side * -0.3],
    );
    face.egg(
      hair,
      [side * -0.174, 0.175, 0.208],
      [0.347, 0.168, 0.15],
      [0, 0, side * 0.29],
    );
    face.egg(
      hair,
      [side * 0.298, 0.103, 0.124],
      [0.097, 0.205, 0.16],
      [0, 0, side * 0.1],
    );
  };
  if (index === 1 || index === 5) {
    for (let n = 0; n < 8; n++) {
      const a = (n * Math.PI) / 4;
      face.egg(
        hair,
        [Math.cos(a) * 0.255, 0.248 + Math.sin(n) * 0.019, Math.sin(a) * 0.197],
        [0.221, 0.187, 0.228],
      );
    }
    face.egg(hair, [0, 0.285, 0], [0.39, 0.175, 0.36]);
  } else {
    fringe(index % 2 === 0 ? 1 : -1);
    if (index === 0 || index === 6 || index === 8) {
      face.egg(hair, [0, 0.105, -0.288], [0.3, 0.29, 0.225]);
      face.egg(
        index === 0 ? "#dba86c" : "#a8a682",
        [0, 0.089, -0.354],
        [0.236, 0.139, 0.137],
      );
      face.egg(
        hair,
        [0, index === 6 ? 0.155 : -0.018, -0.348],
        [0.263, index === 6 ? 0.25 : 0.36, 0.23],
      );
    } else if (index === 3) {
      face.egg(hair, [-0.265, 0.22, -0.065], [0.28, 0.3, 0.29]);
      face.egg(hair, [0.265, 0.22, -0.065], [0.28, 0.3, 0.29]);
    }
    if (player)
      face.egg(hair, [0.029, 0.285, 0.012], [0.2, 0.126, 0.23], [0, 0, -0.39]);
  }
  if (index === 2 || index === 4 || index === 6) {
    for (const s of [-1, 1]) {
      const rim = "#624d43";
      for (const y of [-0.062, 0.074])
        face.cub(rim, [s * 0.143, y, 0.278], [0.209, 0.016, 0.024]);
      for (const offset of [-0.095, 0.095])
        face.cub(rim, [s * 0.143 + offset, 0.007, 0.276], [0.015, 0.14, 0.027]);
    }
    face.cub("#624d43", [0, 0.025, 0.282], [0.089, 0.016, 0.026]);
  }
  const head = face.finish(key + "-head");
  head.position.y = 1.24;
  body.add(head);
  const chest = new Sculpt();
  chest.cub(shirt, [0, 0.725, 0], [0.444, 0.474, 0.3]);
  chest.egg(skin, [0, 0.971, 0], [0.203, 0.184, 0.19]);
  chest.cub(pants, [0, 0.486, -0.004], [0.358, 0.144, 0.259]);
  if (player) {
    chest.egg(shirt, [0, 0.911, -0.104], [0.39, 0.225, 0.3]);
    chest.cub("#bc812c", [0, 0.633, 0.148], [0.222, 0.085, 0.017]);
    for (const s of [-1, 1]) {
      chest.cub(
        "#f9e2ac",
        [s * 0.067, 0.866, 0.153],
        [0.016, 0.094, 0.021],
        [0, 0, s * 0.11],
      );
      chest.cub(
        "#695239",
        [s * 0.157, 0.8, 0.118],
        [0.046, 0.31, 0.065],
        [0, 0, s * 0.06],
      );
    }
    chest.cub("#89734e", [0, 0.754, -0.195], [0.314, 0.341, 0.194]);
    chest.cub("#b78e56", [0, 0.703, -0.28], [0.242, 0.153, 0.077]);
  } else if (index === 5 || index === 7) {
    chest.cub("#eadab9", [0, 0.682, 0.146], [0.315, 0.32, 0.034]);
    for (const s of [-1, 1])
      chest.cub(
        "#ddd1b5",
        [s * 0.108, 0.874, 0.139],
        [0.036, 0.15, 0.034],
        [0, 0, s * -0.18],
      );
    chest.cub("#9c7651", [0, 0.652, 0.167], [0.145, 0.072, 0.017]);
  } else {
    for (const s of [-1, 1])
      chest.cub(
        "#f8e5bf",
        [s * 0.064, 0.917, 0.125],
        [0.11, 0.07, 0.043],
        [0, 0, s * 0.36],
      );
    for (const y of [0.831, 0.752])
      chest.egg("#dbd0b4", [0, y, 0.15], [0.022, 0.027, 0.017]);
  }
  body.add(chest.finish(key + "-chest"));
  const arms: THREE.Object3D[] = [],
    legs: THREE.Object3D[] = [];
  for (const sign of [-1, 1]) {
    const arm = new Sculpt();
    arm.cub(
      shirt,
      [sign * 0.012, -0.104, 0],
      [0.153, 0.245, 0.182],
      [0, 0, sign * 0.09],
    );
    arm.egg(skin, [sign * 0.024, -0.262, 0.004], [0.134, 0.155, 0.139]);
    const sleeve = arm.finish(key + "-arm" + sign);
    sleeve.position.set(sign * 0.24, 0.884, 0);
    body.add(sleeve);
    arms.push(sleeve);
    const leg = new Sculpt();
    leg.cub(pants, [0, -0.18, 0], [0.155, 0.335, 0.175]);
    leg.cub(
      player ? "#f9edd8" : "#634c42",
      [0, -0.376, 0.041],
      [0.18, 0.133, 0.245],
    );
    leg.cub(
      player ? "#cebda0" : "#463e39",
      [0, -0.428, 0.043],
      [0.184, 0.035, 0.249],
    );
    const shoe = leg.finish(key + "-leg" + sign);
    shoe.position.set(sign * 0.099, 0.446, 0);
    body.add(shoe);
    legs.push(shoe);
  }
  root.userData.rig = {
    body,
    head,
    arms,
    legs,
    phase: (index + 1) * 1.37,
    stride: 0,
  } satisfies Rig;
  return root;
}
export function poseCharacter(
  group: THREE.Group,
  time: number,
  speed: number,
): void {
  const rig = group.userData.rig as Rig | undefined;
  if (!rig) return;
  const motion = Math.min(1, Math.max(0, speed));
  const run = speed > 1.4;
  const swing =
    Math.sin(time * (run ? 12 : 8) + rig.phase) * motion * (run ? 0.73 : 0.5);
  rig.arms[0].rotation.x = swing;
  rig.arms[1].rotation.x = -swing;
  rig.legs[0].rotation.x = -swing;
  rig.legs[1].rotation.x = swing;
  const idle = Math.sin(time * 2.3 + rig.phase);
  rig.body.position.y =
    Math.abs(swing) * 0.068 + (0.006 + idle * 0.006) * (1 - motion);
  rig.head.rotation.z = idle * 0.02 * (1 - motion);
  rig.head.rotation.y = Math.sin(time * 0.8 + rig.phase) * 0.055 * (1 - motion);
  rig.body.rotation.x = run ? 0.075 : 0;
}
