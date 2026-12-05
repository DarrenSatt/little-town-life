import { items, npcs, quests, type Item } from "../data/town";
import type { Game, Stats } from "../types/game";
export const initial = (): Game => ({
  version: 1,
  day: 0,
  minutes: 420,
  pos: [-8, -3.4],
  scene: "town",
  money: 50,
  earned: 0,
  stats: {
    health: 100,
    energy: 90,
    hunger: 20,
    happiness: 75,
    intelligence: 10,
    charisma: 10,
    fitness: 10,
    creativity: 10,
    academic: 50,
  },
  bag: {
    apple: 1,
    sandwich: 0,
    water: 1,
    textbook: 1,
    notebook: 1,
    flower: 0,
    rod: 1,
    fish: 0,
  },
  relations: [0, 0, 0, 0, 0, 0, 0, 0, 65, 65],
  met: [],
  memory: {},
  job: false,
  flowers: 0,
  boughtMeal: false,
  slept: false,
  classDone: false,
  homeworkDone: false,
  quests: [],
  ledger: [],
  hoodie: "#efb733",
  quality: "medium",
  sound: true,
});
export const calendar = (d: number) => ({
  weekday: [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ][d % 7],
  season: ["Spring", "Summer", "Autumn", "Winter"][Math.floor(d / 28) % 4],
  date: (d % 28) + 1,
  year: 1 + Math.floor(d / 112),
});
export const schoolDay = (d: number) => d % 7 < 5 && d % 28 !== 27;
export function clock(m: number) {
  const h = Math.floor(m / 60);
  return (
    (h % 12 || 12) +
    ":" +
    String(Math.floor(m % 60)).padStart(2, "0") +
    (h < 12 ? " AM" : " PM")
  );
}
const clamp = (x: number) => Math.min(100, Math.max(0, x));
function stat(g: Game, k: keyof Stats, n: number) {
  g.stats[k] = clamp(g.stats[k] + n);
}
export function advance(g: Game, m: number) {
  const end = g.minutes + m,
    days = Math.floor(end / 1440);
  for (let i = 0; i < days; i++) {
    if (schoolDay(g.day + i) && g.memory.attended !== g.day + i)
      stat(g, "academic", -2);
  }
  g.day += days;
  g.minutes = end % 1440;
  stat(g, "hunger", m / 55);
  stat(g, "energy", -m / 100);
}
export function checkQuests(g: Game) {
  const ok = [
    g.classDone,
    g.met.filter((i) => i < 4).length >= 3,
    g.homeworkDone,
    g.job,
    g.earned >= 100,
    g.flowers >= 3,
    g.boughtMeal,
    g.slept,
  ];
  const added: string[] = [];
  ok.forEach((v, i) => {
    if (v && !g.quests.includes(i)) {
      g.quests.push(i);
      g.money += 2;
      g.ledger.unshift("+£2 · " + quests[i]);
      added.push(quests[i]);
    }
  });
  g.ledger = g.ledger.slice(0, 50);
  return added;
}
export const capacity = (g: Game) =>
  Object.values(g.bag).reduce((a, b) => a + b, 0);
export function trade(g: Game, item: Item, buy: boolean) {
  const p = items[item][buy ? 2 : 3];
  if (buy && (g.money < p || capacity(g) >= 30))
    return "Check your wallet and bag space.";
  if (!buy && g.bag[item] < 1) return "Your bag has none left.";
  g.money += buy ? -p : p;
  g.bag[item] += buy ? 1 : -1;
  if (!buy) g.earned += p;
  if (buy && item === "sandwich") g.boughtMeal = true;
  g.ledger.unshift((buy ? "−" : "+") + "£" + p + " · " + items[item][0]);
  return (buy ? "Bought " : "Sold ") + items[item][0] + ".";
}
export function consume(g: Game, i: Item) {
  if (!g.bag[i] || !["apple", "sandwich", "water"].includes(i))
    return "Choose food or water from your bag.";
  g.bag[i]--;
  if (i === "water") stat(g, "energy", 8);
  else stat(g, "hunger", i === "apple" ? -15 : -35);
  return i === "water"
    ? "Energy +8"
    : "You finished your " + items[i][0].toLowerCase() + ".";
}
export const friendship = (n: number) =>
  n < 0
    ? "Rival"
    : n < 10
      ? "Stranger"
      : n < 25
        ? "Acquaintance"
        : n < 55
          ? "Friend"
          : n < 80
            ? "Close friend"
            : "Best friend";
export const dialogue = (g: Game, i: number) =>
  g.memory["talk" + i] === g.day
    ? "Lovely to see you again today."
    : g.relations[i] >= 25
      ? "It’s good to see you! " + npcs[i][5]
      : npcs[i][5];
export function social(g: Game, i: number, gift?: Item) {
  if (gift && !g.bag[gift]) return "Your bag has none left.";
  const k = (gift ? "gift" : "talk") + i;
  if (g.memory[k] === g.day) return "You’ve already done that together today.";
  g.memory[k] = g.day;
  if (gift) g.bag[gift]--;
  g.relations[i] = Math.min(
    100,
    g.relations[i] + (gift ? (gift === npcs[i][4] ? 12 : 5) : 6),
  );
  if (!g.met.includes(i)) g.met.push(i);
  stat(g, "happiness", 3);
  stat(g, "charisma", 1);
  return npcs[i][0] + (gift ? " loved your gift." : " enjoyed your chat.");
}
export function work(g: Game) {
  if (!g.job || g.scene !== "cafe" || g.minutes < 420 || g.minutes >= 1080)
    return "Shifts run 7 AM–6 PM inside the café.";
  if (g.memory.shift === g.day) return "Today’s shift is complete.";
  if (g.stats.energy < 12) return "Rest before starting a shift.";
  g.memory.shift = g.day;
  g.money += 24;
  g.earned += 24;
  g.ledger.unshift("+£24 · Café shift");
  advance(g, 60);
  stat(g, "energy", -12);
  return "Shift complete! You earned £24.";
}
export function study(
  g: Game,
  kind: "class" | "homework" | "study",
  correct: boolean,
) {
  if (
    kind === "class" &&
    (!schoolDay(g.day) || g.minutes < 480 || g.minutes >= 900)
  )
    return "Class runs 8 AM–3 PM on school days.";
  if (g.memory[kind] === g.day) return "Completed for today.";
  g.memory[kind] = g.day;
  if (kind === "class") {
    g.classDone = true;
    g.memory.attended = g.day;
  }
  if (kind === "homework") g.homeworkDone = true;
  advance(g, 30);
  stat(g, "energy", -4);
  stat(g, "academic", correct ? 5 : 1);
  stat(g, "intelligence", correct ? 3 : 1);
  return correct
    ? "Correct! Intelligence +3 · Grade +5"
    : "Good practice. Review the answer and try again tomorrow.";
}
export function sleep(g: Game) {
  advance(g, (g.minutes < 420 ? 0 : 1440) - g.minutes + 420);
  g.stats.energy = 100;
  stat(g, "health", 8);
  g.slept = true;
  return "Good morning! Energy restored.";
}
export function gather(g: Game, fish = false) {
  if (capacity(g) >= 30) return "Your bag is full.";
  if (fish && !g.bag.rod) return "You need a fishing rod.";
  if (g.stats.energy < 3) return "Rest to restore energy.";
  g.bag[fish ? "fish" : "flower"]++;
  if (!fish) g.flowers++;
  advance(g, fish ? 20 : 10);
  stat(g, "energy", -2);
  return fish ? "Caught a pond fish!" : "Picked a wildflower.";
}
