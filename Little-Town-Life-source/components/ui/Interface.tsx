"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  Sprout,
  Sun,
  CalendarDays,
  Play,
  BookOpen,
  Settings2,
  Volume2,
  VolumeX,
  Info,
  MapPin,
  Backpack,
  Map as MapIcon,
  Pause,
  Footprints,
  Hand,
  Coins,
  Zap,
  Apple,
  Flag,
  Compass,
  ChevronRight,
  CloudSun,
} from "lucide-react";
import { input, useGame } from "../../stores/game";
import { useControls, interact } from "../../hooks/useControls";
import { initial, calendar, clock } from "../../systems/life";
import { places, npcs, quests } from "../../data/town";
import { readSave } from "../../lib/persistence";
import { chime } from "../../lib/audio";
import { Panels } from "./Panels";
import { TownMap } from "./Map";
const World = dynamic(() => import("../game/World"), { ssr: false });
function Stick() {
  const [stick, S] = useState([0, 0]);
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect(),
      dx = e.clientX - b.left - b.width / 2,
      dy = e.clientY - b.top - b.height / 2,
      r = b.width * 0.33,
      k = Math.max(r, Math.hypot(dx, dy));
    input.x = dx / k;
    input.y = dy / k;
    S([input.x * r, input.y * r]);
  };
  const stop = () => {
    input.x = input.y = 0;
    S([0, 0]);
  };
  return (
    <div
      className="stick"
      aria-label="Movement joystick"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
      }}
      onLostPointerCapture={stop}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      <i
        style={{
          transform: "translate(" + stick[0] + "px," + stick[1] + "px)",
        }}
      />
    </div>
  );
}
export default function Interface() {
  const { g, playing, panel, near, toast, serial, begin, menu, notice, save } =
    useGame();
  const [has, H] = useState(false),
    [ready, V] = useState(false),
    [show, T] = useState(false);
  useControls();
  useEffect(() => {
    if (!playing) {
      V(false);
      readSave()
        .then((d) => H(!!d))
        .catch(() => notice("Local saves are unavailable in this browser."))
        .finally(() => V(true));
    }
  }, [playing, notice]);
  useEffect(() => {
    if (!serial) return;
    T(true);
    const id = setTimeout(() => T(false), 4200);
    return () => clearTimeout(id);
  }, [serial]);
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  function start() {
    const d = initial();
    d.sound = g.sound;
    d.quality = g.quality;
    begin(d);
    chime(d.sound);
    void save();
  }
  const cal = calendar(g.day),
    nextQuest = quests.find((_, i) => !g.quests.includes(i)),
    label = near.startsWith("npc")
      ? "Talk to " + npcs[Number(near.slice(3))][0]
      : near === "activity"
        ? {
            town: "Explore",
            home: "Home activities",
            school: "Study desk",
            cafe: "Café counter",
          }[g.scene]
        : near === "exit"
          ? "Go outside"
          : places.find((p) => p.id === near)?.name;
  const sound = () => {
    useGame.setState({ g: { ...g, sound: !g.sound } });
    chime(!g.sound);
    if (playing) void save();
  };
  return (
    <main>
      <World />
      {!playing ? (
        <div className="titleview">
          <div className="vignette" />
          <header className="titlehead">
            <div className="mark">
              <div className="markicon">
                <Sprout size={23} />
              </div>
              <span>Cloverfield</span>
            </div>
            <div className="topright">
              <span className="season">
                <Sun size={16} /> Spring · Year 1
              </span>
              <button
                className="glassicon"
                aria-label="Settings"
                onClick={() => menu("Settings")}
              >
                <Settings2 size={19} />
              </button>
            </div>
          </header>
          <div className="titlecontent">
            <div className="eyebrow">
              <i /> A SMALL-TOWN LIFE SIM
            </div>
            <h1>
              Little
              <br />
              <em>Town Life</em>
              <span>.</span>
            </h1>
            <p>
              School bells, café shifts and familiar faces.
              <br />
              Make a life of your own in Cloverfield.
            </p>
            <div className="titleactions">
              <button
                className="primary"
                disabled={!ready}
                onClick={async () => {
                  if (has) {
                    const d = await readSave();
                    if (d) {
                      begin(d);
                      return;
                    }
                  }
                  start();
                }}
              >
                <Play size={17} fill="currentColor" />
                {has ? "Continue game" : "New game"}
                <ChevronRight size={16} />
              </button>
              {has && (
                <button className="secondary" onClick={() => menu("New game")}>
                  New game
                </button>
              )}
              <button className="secondary" onClick={() => menu("How to play")}>
                <BookOpen size={17} /> How to play
              </button>
            </div>
          </div>
          <footer className="titlefoot">
            <span>
              <MapPin size={15} /> Cloverfield Township
            </span>
            <div>
              <button onClick={() => menu("Credits")}>
                <Info size={15} /> Credits
              </button>
              <button onClick={sound} aria-label="Toggle sound">
                {g.sound ? <Volume2 size={17} /> : <VolumeX size={17} />}
              </button>
            </div>
          </footer>
        </div>
      ) : (
        <>
          <div className="hudtop">
            <div className="datebox">
              <Sun size={26} color="#d99b3a" />
              <div>
                <b>{clock(g.minutes)}</b>
                <small>
                  {cal.weekday} · {cal.season} {cal.date}
                </small>
              </div>
            </div>
            <div className="hudright">
              <button className="wallet" onClick={() => menu("Wallet")}>
                <Coins size={17} /> £{g.money}
              </button>
              <button
                className="hudbtn"
                aria-label="Pause"
                onClick={() => menu("Pause")}
              >
                <Pause size={18} />
              </button>
            </div>
          </div>
          <div className="lefthud">
            <button className="statpill" onClick={() => menu("Character")}>
              <Zap size={14} color="#c79931" />
              {Math.round(g.stats.energy)}
              <Apple size={14} color="#bf6758" />
              {Math.round(g.stats.hunger)}
            </button>
            {nextQuest && (
              <button className="questpill" onClick={() => menu("Journal")}>
                <Flag size={14} />
                {nextQuest}
              </button>
            )}
          </div>
          <button
            className="minimap"
            aria-label="Open town map"
            onClick={() => menu("Map")}
          >
            <TownMap />
            <strong>N</strong>
          </button>
          <div className="hotbar">
            {(
              [
                [Backpack, "Inventory"],
                [MapIcon, "Map"],
                [BookOpen, "Journal"],
              ] as const
            ).map(([Icon, name]) => (
              <button key={name} onClick={() => menu(name)}>
                <Icon size={19} />
                <small>{name}</small>
              </button>
            ))}
          </div>
          {!panel && (
            <>
              <Stick />
              <div className="playactions">
                <button
                  className="runbtn"
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    input.run = true;
                  }}
                  onPointerUp={() => (input.run = false)}
                  onLostPointerCapture={() => (input.run = false)}
                >
                  <Footprints size={20} />
                  Run
                </button>
                <button className="interact" onClick={interact}>
                  <Hand size={19} />
                  {label || "Interact"}
                </button>
              </div>
            </>
          )}
        </>
      )}
      {panel && <Panels start={start} />}{" "}
      {show && toast && (
        <div className="toast" role="status" key={serial}>
          <Sprout size={16} />
          {toast}
        </div>
      )}
    </main>
  );
}
