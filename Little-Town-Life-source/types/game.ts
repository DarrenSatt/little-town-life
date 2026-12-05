import type { Item } from "../data/town";
export type Scene = "town" | "home" | "school" | "cafe";
export type Stats = Record<
  | "health"
  | "energy"
  | "hunger"
  | "happiness"
  | "intelligence"
  | "charisma"
  | "fitness"
  | "creativity"
  | "academic",
  number
>;
export interface Game {
  version: 1;
  day: number;
  minutes: number;
  pos: [number, number];
  scene: Scene;
  money: number;
  earned: number;
  stats: Stats;
  bag: Record<Item, number>;
  relations: number[];
  met: number[];
  memory: Record<string, number>;
  job: boolean;
  flowers: number;
  boughtMeal: boolean;
  slept: boolean;
  classDone: boolean;
  homeworkDone: boolean;
  quests: number[];
  ledger: string[];
  hoodie: string;
  quality: "low" | "medium" | "high";
  sound: boolean;
}
