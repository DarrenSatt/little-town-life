import { initial } from "../systems/life";
import type { Game } from "../types/game";
export function restore(raw: unknown): Game | null {
  if (!raw || typeof raw !== "object") return null;
  const g = raw as Game,
    d = initial(),
    finite = (v: unknown) => typeof v === "number" && Number.isFinite(v),
    nat = (v: unknown) => finite(v) && Number.isInteger(v) && Number(v) >= 0;
  if (
    g.version !== 1 ||
    !nat(g.day) ||
    !finite(g.minutes) ||
    g.minutes < 0 ||
    g.minutes >= 1440 ||
    !nat(g.money) ||
    !nat(g.earned) ||
    !Array.isArray(g.pos) ||
    g.pos.length !== 2 ||
    !g.pos.every(finite) ||
    !["town", "home", "school", "cafe"].includes(g.scene)
  )
    return null;
  if (
    !g.stats ||
    !Object.keys(d.stats).every((k) => {
      const v = g.stats[k as keyof Game["stats"]];
      return finite(v) && v >= 0 && v <= 100;
    }) ||
    !g.bag ||
    !Object.keys(d.bag).every((k) => nat(g.bag[k as keyof Game["bag"]]))
  )
    return null;
  if (
    !Array.isArray(g.relations) ||
    g.relations.length !== 10 ||
    !g.relations.every(finite) ||
    !Array.isArray(g.quests) ||
    !g.quests.every((n) => nat(n) && n < 8) ||
    !Array.isArray(g.met) ||
    !g.met.every((n) => nat(n) && n < 10) ||
    !g.memory ||
    typeof g.memory !== "object" ||
    !Array.isArray(g.ledger) ||
    !g.ledger.every((v) => typeof v === "string") ||
    !/^#[a-f0-9]{6}$/i.test(g.hoodie)
  )
    return null;
  return { ...d, ...structuredClone(g) };
}
let open: Promise<IDBDatabase> | undefined;
function db() {
  return (open ??= new Promise((ok, fail) => {
    const r = indexedDB.open("little-town-life", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("saves");
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  }));
}
export async function readSave() {
  const database = await db();
  return new Promise<Game | null>((ok, fail) => {
    const r = database.transaction("saves").objectStore("saves").get("slot");
    r.onsuccess = () => ok(restore(r.result));
    r.onerror = () => fail(r.error);
  });
}
export async function writeSave(g: Game) {
  const data = structuredClone(g),
    database = await db();
  return new Promise<void>((ok, fail) => {
    const t = database.transaction("saves", "readwrite");
    t.objectStore("saves").put(data, "slot");
    t.oncomplete = () => ok();
    t.onerror = t.onabort = () => fail(t.error);
  });
}
