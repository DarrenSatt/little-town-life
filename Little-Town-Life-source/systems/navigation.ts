import { outdoorObstacles } from "../components/world/outdoor";
export const walkable = (x: number, z: number) =>
  Math.abs(x) < 24 &&
  Math.abs(z) < 18.8 &&
  !outdoorObstacles.some(
    (b) =>
      Math.abs(x - b.x) < b.w / 2 + 0.23 && Math.abs(z - b.z) < b.d / 2 + 0.23,
  );
type P = [number, number];
export function path(start: P, end: P): P[] {
  const snaps = (p: P): P => {
    const x = Math.round(p[0]),
      z = Math.round(p[1]);
    for (let r = 0; r < 5; r++)
      for (let a = -r; a <= r; a++)
        for (let b = -r; b <= r; b++)
          if (walkable(x + a, z + b)) return [x + a, z + b];
    return [x, z];
  };
  const s = snaps(start),
    e = snaps(end),
    queue: P[] = [s],
    seen = new Map<string, P | null>([[s.join(), null]]);
  for (let n = 0; n < queue.length; n++) {
    const p = queue[n];
    if (p[0] === e[0] && p[1] === e[1]) {
      const out: P[] = [];
      let a: P | null = p;
      while (a) {
        out.push(a);
        a = seen.get(a.join()) ?? null;
      }
      return out.reverse();
    }
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const q: P = [p[0] + a, p[1] + b];
      if (!seen.has(q.join()) && walkable(...q)) {
        queue.push(q);
        seen.set(q.join(), p);
      }
    }
  }
  return [];
}
