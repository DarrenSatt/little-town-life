import { useEffect } from "react";
import { clearInput, input, useGame } from "../stores/game";
import { advance } from "../systems/life";
export function interact() {
  const s = useGame.getState();
  if (!s.playing || s.panel) return;
  if (s.near) s.menu("place:" + s.near);
  else s.notice("Walk closer to a door, resident or landmark.");
}
export function useControls() {
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const s = useGame.getState();
      if (!s.playing) return;
      const k = e.key.toLowerCase();
      if (k === "escape") {
        s.menu(s.panel ? "" : "Pause");
        e.preventDefault();
        return;
      }
      if (s.panel) return;
      if (
        [
          "arrowup",
          "arrowdown",
          "arrowleft",
          "arrowright",
          "shift",
          "w",
          "a",
          "s",
          "d",
          "e",
          "m",
          "j",
          "i",
          "q",
          "r",
        ].includes(k)
      ) {
        e.preventDefault();
        input.keys.add(k);
        if (!e.repeat) {
          if (k === "e") interact();
          if (k === "m") s.menu("Map");
          if (k === "j") s.menu("Journal");
          if (k === "i") s.menu("Inventory");
          if (k === "q") input.angle -= Math.PI / 4;
          if (k === "r") input.angle += Math.PI / 4;
        }
      }
    };
    const up = (e: KeyboardEvent) => input.keys.delete(e.key.toLowerCase());
    const hidden = () => {
      clearInput();
      const s = useGame.getState();
      if (document.hidden && s.playing) {
        void s.save();
        s.menu("Pause");
      }
    };
    const blur = () => {
      clearInput();
      const s = useGame.getState();
      if (s.playing && !s.panel) s.menu("Pause");
    };
    const page = () => {
      if (useGame.getState().playing) void useGame.getState().save();
    };
    let last = performance.now(),
      accrued = 0;
    const tick = setInterval(() => {
      const now = performance.now(),
        dt = Math.min(1, (now - last) / 1000);
      last = now;
      const s = useGame.getState();
      if (!s.playing || s.panel || document.hidden) return;
      accrued += dt * 1.2;
      if (accrued >= 1) {
        const g = structuredClone(s.g);
        advance(g, Math.floor(accrued));
        accrued %= 1;
        useGame.setState({ g });
      }
    }, 250);
    const autosave = setInterval(page, 12000);
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    window.addEventListener("pagehide", page);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      clearInterval(tick);
      clearInterval(autosave);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      window.removeEventListener("pagehide", page);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, []);
}
