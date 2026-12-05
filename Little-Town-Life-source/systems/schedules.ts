import { schoolDay } from "./life";
import type { Scene } from "../types/game";
export interface Spot {
  scene: Scene;
  x: number;
  z: number;
}
export function destination(i: number, minutes: number, day: number): Spot {
  const hour = minutes / 60,
    working = hour >= 8 && hour < 15 && schoolDay(day);
  if (
    (i === 8 && (hour < 9 || hour > 15)) ||
    (i === 9 && (hour < 8 || hour >= 17))
  )
    return { scene: "home", x: i === 8 ? -2 : 2, z: -0.6 };
  if (i <= 4 && working)
    return {
      scene: "school",
      x: [-2.7, -1.4, 0.1, 1.6, 2.8][i],
      z: i % 2 ? -0.9 : 0.65,
    };
  if (i === 5 && hour >= 7 && hour < 18) return { scene: "cafe", x: 2, z: -1 };
  let x = [-8, -18, 8, 18, 8, -8, 18, 8, -15, 10][i],
    z = -3;
  if (hour >= 8 && hour < 18) {
    if (i < 4) {
      x = -5 + i * 2;
      z = 15;
    } else if (i === 6) {
      x = 18;
      z = -4.6;
    } else if (i === 7 || i === 9) {
      x = 8 + (i - 7);
      z = 11;
    } else {
      x = -15;
      z = 5;
    }
  }
  return {
    scene: "town",
    x: x + 0.6 * Math.sin(hour * 2 + i),
    z: z + 0.45 * Math.cos(hour * 2 + i),
  };
}
