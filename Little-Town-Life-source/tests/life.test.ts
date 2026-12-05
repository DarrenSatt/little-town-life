import { describe, it, expect } from "vitest";
import {
  advance,
  calendar,
  capacity,
  checkQuests,
  consume,
  gather,
  initial,
  sleep,
  social,
  study,
  trade,
  work,
  schoolDay,
  dialogue,
} from "../systems/life";
import { restore } from "../lib/persistence";
import { destination } from "../systems/schedules";
import { walkable, path } from "../systems/navigation";
import { places } from "../data/town";
describe("Cloverfield simulation", () => {
  it("starts Monday morning with £50 and a rod", () => {
    const g = initial();
    expect([calendar(g.day).weekday, g.minutes, g.money, g.bag.rod]).toEqual([
      "Monday",
      420,
      50,
      1,
    ]);
  });
  it("advances one calendar day in twenty real minutes", () => {
    const g = initial();
    advance(g, 1200 * 1.2);
    expect([g.day, g.minutes]).toEqual([1, 420]);
  });
  it("changes seasons and observes holidays", () => {
    expect(calendar(28).season).toBe("Summer");
    expect(calendar(112).year).toBe(2);
    expect(schoolDay(5)).toBe(false);
    expect(schoolDay(27)).toBe(false);
  });
  it("applies missed attendance only at day end", () => {
    const g = initial();
    sleep(g);
    expect(g.stats.academic).toBe(48);
    expect(g.stats.energy).toBe(100);
  });
  it("wakes the same morning when sleeping past midnight", () => {
    const g = initial();
    g.minutes = 60;
    sleep(g);
    expect([g.day, g.minutes]).toEqual([0, 420]);
  });
  it("checks funds and quantity before transfers", () => {
    const g = initial();
    g.money = 0;
    trade(g, "apple", true);
    expect(g.bag.apple).toBe(1);
    trade(g, "fish", false);
    expect(g.money).toBe(0);
    trade(g, "apple", false);
    expect(g.money).toBe(1);
    expect(g.bag.apple).toBe(0);
  });
  it("caps bag size and consumes once", () => {
    const g = initial();
    g.bag.apple = 26;
    expect(capacity(g)).toBe(30);
    trade(g, "water", true);
    gather(g);
    expect(capacity(g)).toBe(30);
    consume(g, "water");
    consume(g, "water");
    expect([g.bag.water, g.stats.energy]).toEqual([0, 98]);
  });
  it("remembers chats and gifts, including favoured gifts", () => {
    const g = initial();
    social(g, 0);
    social(g, 0);
    expect(g.relations[0]).toBe(6);
    expect(dialogue(g, 0)).toContain("again");
    g.bag.flower = 1;
    social(g, 0, "flower");
    expect([g.relations[0], g.bag.flower]).toEqual([18, 0]);
  });
  it("awards a quest only once", () => {
    const g = initial();
    for (const i of [0, 1, 2]) social(g, i);
    expect(checkQuests(g)).toHaveLength(1);
    expect(checkQuests(g)).toEqual([]);
    expect(g.money).toBe(52);
  });
  it("blocks out-of-hours classes and duplicate grades", () => {
    const g = initial();
    study(g, "class", true);
    expect(g.classDone).toBe(false);
    g.minutes = 480;
    study(g, "class", true);
    study(g, "class", true);
    expect(g.stats.academic).toBe(55);
    sleep(g);
    expect(g.stats.academic).toBe(55);
  });
  it("blocks unearned and repeated wages", () => {
    const g = initial();
    g.scene = "cafe";
    work(g);
    expect(g.money).toBe(50);
    g.job = true;
    work(g);
    work(g);
    expect([g.money, g.earned, g.ledger.length]).toEqual([74, 24, 1]);
  });
  it("records sales, a meal and three gathered flowers", () => {
    const g = initial();
    for (let i = 0; i < 3; i++) gather(g);
    trade(g, "sandwich", true);
    trade(g, "flower", false);
    expect(g.earned).toBe(2);
    expect(checkQuests(g)).toHaveLength(2);
  });
  it("restores progress without sharing objects", () => {
    const g = initial();
    g.scene = "home";
    g.pos = [1, 2];
    social(g, 9);
    expect(restore(JSON.parse(JSON.stringify(g)))).toEqual(g);
    expect(restore({ ...g, money: -2 })).toBeNull();
    expect(restore({ ...g, version: 8 })).toBeNull();
    expect(restore(null)).toBeNull();
  });
  it("places family at home and students in class by schedule", () => {
    expect(destination(9, 420, 0).scene).toBe("home");
    expect(destination(0, 540, 0).scene).toBe("school");
    expect(destination(0, 540, 5).scene).toBe("town");
  });
  it("blocks building footprints and finds a route to all landmarks", () => {
    expect(walkable(-8, -7)).toBe(false);
    for (const p of places) {
      const r = path([-8, -3], [p.x, p.z]);
      expect(r.length, p.name).toBeGreaterThan(0);
      expect(r.every(([x, z]) => walkable(x, z))).toBe(true);
    }
  });
});
