import { create } from "zustand";
import { initial, checkQuests } from "../systems/life";
import { writeSave } from "../lib/persistence";
import type { Game, Scene } from "../types/game";
export const input = {
  x: 0,
  y: 0,
  run: false,
  angle: 0.6,
  zoom: 1,
  keys: new Set<string>(),
  pos: [-8, -3.4] as [number, number],
  fps: 0,
  route: [] as [number, number][],
  arrival: "",
};
export function clearInput() {
  input.x = input.y = 0;
  input.run = false;
  input.keys.clear();
  input.route = [];
  input.arrival = "";
}
interface State {
  g: Game;
  playing: boolean;
  panel: string;
  near: string;
  toast: string;
  serial: number;
  setNear: (s: string) => void;
  menu: (s: string) => void;
  notice: (s: string) => void;
  begin: (g: Game) => void;
  act: (f: (g: Game) => string) => void;
  enter: (scene: Scene, pos: [number, number]) => void;
  save: () => Promise<boolean>;
}
export const useGame = create<State>((set, get) => ({
  g: initial(),
  playing: false,
  panel: "",
  near: "",
  toast: "",
  serial: 0,
  setNear: (near) => {
    if (near !== get().near) set({ near });
  },
  menu: (panel) => {
    clearInput();
    set({ panel });
  },
  notice: (toast) => set((s) => ({ toast, serial: s.serial + 1 })),
  begin: (g) => {
    clearInput();
    input.pos = [...g.pos];
    set({
      g,
      playing: true,
      panel: "",
      near: "",
      toast: "Welcome to Cloverfield.",
      serial: get().serial + 1,
    });
  },
  act: (f) => {
    const g = structuredClone(get().g),
      msg = f(g);
    const q = checkQuests(g);
    set({
      g,
      toast: msg + (q.length ? "  •  Quest complete +£" + q.length * 2 : ""),
      serial: get().serial + 1,
    });
    if (get().playing) void get().save();
  },
  enter: (scene, pos) => {
    input.pos = pos;
    clearInput();
    set({ g: { ...get().g, scene, pos }, near: "", panel: "" });
    void get().save();
  },
  save: async () => {
    try {
      await writeSave({ ...get().g, pos: [...input.pos] });
      return true;
    } catch {
      get().notice("Saving failed. Check browser storage.");
      return false;
    }
  },
}));
