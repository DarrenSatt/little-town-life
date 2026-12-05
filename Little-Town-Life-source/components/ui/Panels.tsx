"use client";
import { useState } from "react";
import {
  X,
  BookOpen,
  Backpack,
  MapPin,
  Settings2,
  Leaf,
  Users,
  Pause,
  Check,
  House,
  Coffee,
  Sun,
  Star,
  Volume2,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  items,
  npcs,
  quests,
  questions,
  subjects,
  places,
  type Item,
} from "../../data/town";
import {
  calendar,
  capacity,
  clock,
  consume,
  dialogue,
  friendship,
  gather,
  initial,
  sleep,
  social,
  study,
  trade,
  work,
  advance,
  schoolDay,
} from "../../systems/life";
import { input, useGame } from "../../stores/game";
import type { Game, Scene } from "../../types/game";
import { TownMap } from "./Map";
import { path } from "../../systems/navigation";
import { destination } from "../../systems/schedules";
import { chime } from "../../lib/audio";
export function Panels({ start }: { start: () => void }) {
  const { g, panel, menu, act, enter, save, notice, playing } = useGame(),
    [subject, S] = useState(0),
    [kind, K] = useState<"class" | "homework" | "study">("class"),
    [round, R] = useState(0),
    [gift, G] = useState<Item>("flower");
  const close = () => menu(""),
    action = (f: (d: Game) => string, stay = false) => {
      chime(g.sound);
      act(f);
      if (!stay) close();
    },
    btn = (label: string, fn: () => void) => (
      <button key={label} className="option" onClick={fn}>
        {label}
      </button>
    ),
    group = (...children: React.ReactNode[]) => (
      <div className="options">{children}</div>
    );
  let title = panel,
    body: React.ReactNode,
    Icon = Leaf;
  function lesson(k: typeof kind) {
    if (g.memory[k] === g.day) {
      notice("Already completed today.");
      return;
    }
    K(k);
    menu("Subjects");
  }
  function room(id: Scene) {
    enter(id, [0, 2.6]);
  }
  const place = panel.startsWith("place:") ? panel.slice(6) : "";
  if (place.startsWith("npc")) {
    const i = Number(place.slice(3)),
      n = npcs[i];
    title = n[0];
    Icon = Users;
    body = (
      <>
        <p className="meta">
          {n[2]} · {friendship(g.relations[i])} · {g.relations[i]} friendship
        </p>
        <blockquote>“{dialogue(g, i)}”</blockquote>
        {group(
          btn("Chat", () => action((d) => social(d, i))),
          i === 8 &&
            btn("Share a family meal", () =>
              action((d) => {
                if (d.memory.meal === d.day) return "You shared a meal today.";
                d.memory.meal = d.day;
                d.stats.hunger = Math.max(0, d.stats.hunger - 35);
                return "Mum’s lunch · Hunger −35";
              }),
            ),
          i === 9 &&
            btn("Ask about work", () =>
              action((d) => {
                if (d.memory.allowance === d.day || d.day % 3 !== 0)
                  return "Dad suggests trying a shift at the café.";
                d.money += 5;
                d.memory.allowance = d.day;
                d.ledger.unshift("+£5 · Pocket money");
                return "Dad gave you £5 in pocket money.";
              }),
            ),
        )}
        <div className="gift">
          <select
            aria-label="Gift item"
            value={gift}
            onChange={(e) => G(e.target.value as Item)}
          >
            {Object.entries(items).map(([k, v]) => (
              <option key={k} value={k}>
                {v[0]} ×{g.bag[k as Item]}
              </option>
            ))}
          </select>
          {btn("Give gift", () => action((d) => social(d, i, gift)))}
        </div>
      </>
    );
  } else if (place === "exit") {
    title = "Back to town";
    Icon = House;
    body = btn("Step outside", () => {
      const p = places.find((p) => p.id === g.scene)!;
      enter("town", [p.x, p.z + 0.2]);
    });
  } else if (
    place === "activity" ||
    ["home", "school", "cafe"].includes(place)
  ) {
    const id = place === "activity" ? g.scene : place;
    title =
      id === "home"
        ? "Family home"
        : id === "school"
          ? "Town school"
          : "Clover Café";
    Icon = id === "cafe" ? Coffee : id === "home" ? House : BookOpen;
    if (place !== "activity") {
      body = (
        <>
          <p>
            {id === "home"
              ? "A meal, a familiar face and a place to rest."
              : id === "school"
                ? "Lessons run from 8 AM to 3 PM on school days."
                : "The coffee machine is on from 7 AM to 6 PM."}
          </p>
          {btn("Enter " + title, () => {
            if (id === "cafe" && (g.minutes < 420 || g.minutes >= 1080)) {
              notice("The café opens at 7 AM.");
              return;
            }
            room(id as Scene);
          })}
        </>
      );
    } else if (id === "home")
      body = group(
        btn("Sleep until 7 AM", () => action(sleep)),
        btn("Do homework", () => lesson("homework")),
        btn("Prepare breakfast", () =>
          action((d) => {
            if (d.memory.breakfast === d.day)
              return "Breakfast is finished for today.";
            d.memory.breakfast = d.day;
            d.stats.hunger = Math.max(0, d.stats.hunger - 25);
            return "Breakfast · Hunger −25";
          }),
        ),
      );
    else if (id === "school")
      body = (
        <>
          <p>
            {calendar(g.day).weekday} · Lessons 8 AM–3 PM · Grade{" "}
            {Math.round(g.stats.academic)}%
          </p>
          {group(
            btn("Attend class", () => {
              if (!schoolDay(g.day) || g.minutes < 480 || g.minutes >= 900) {
                notice("Class runs 8 AM–3 PM on school days.");
                return;
              }
              lesson("class");
            }),
            btn("Study independently", () => lesson("study")),
            g.minutes < 480 &&
              schoolDay(g.day) &&
              btn("Wait for the first bell", () =>
                action((d) => {
                  advance(d, 480 - d.minutes);
                  return "The first bell rings.";
                }, true),
              ),
          )}
        </>
      );
    else
      body = (
        <>
          <p>Serve three correct orders to earn £24. One paid shift per day.</p>
          {group(
            !g.job
              ? btn("Apply for a café job", () =>
                  action((d) => {
                    d.job = true;
                    return "Daniel hired you!";
                  }, true),
                )
              : btn("Start a shift", () => {
                  if (
                    g.memory.shift === g.day ||
                    g.minutes < 420 ||
                    g.minutes >= 1080 ||
                    g.stats.energy < 12
                  ) {
                    notice(
                      "Shift unavailable. Check the time, energy and today’s wages.",
                    );
                    return;
                  }
                  R(0);
                  menu("Shift");
                }),
            btn("Buy a sandwich · £6", () =>
              action((d) => trade(d, "sandwich", true)),
            ),
          )}
        </>
      );
  } else if (place) {
    title = places.find((p) => p.id === place)?.name ?? place;
    Icon = MapPin;
    if (place === "market")
      body =
        g.minutes < 420 || g.minutes >= 1200 ? (
          <p>The market opens from 7 AM until 8 PM.</p>
        ) : (
          <div className="rows">
            {Object.entries(items).map(([k, v]) => (
              <div className="row" key={k}>
                <span>
                  {v[1]} {v[0]} ×{g.bag[k as Item]}
                </span>
                {btn("Buy £" + v[2], () =>
                  action((d) => trade(d, k as Item, true), true),
                )}
                {btn("Sell £" + v[3], () =>
                  action((d) => trade(d, k as Item, false), true),
                )}
              </div>
            ))}
          </div>
        );
    else if (place === "library")
      body = btn("Study at the reading desk", () => lesson("study"));
    else if (place === "forest" || place === "pond")
      body = btn(
        place === "pond"
          ? "Cast your line · 20 min"
          : "Pick a wildflower · 10 min",
        () => action((d) => gather(d, place === "pond"), true),
      );
    else if (place === "park" || place === "square")
      body = btn(
        place === "park" ? "Exercise · 20 min" : "Sketch the square · 20 min",
        () =>
          action((d) => {
            if (d.stats.energy < 5) return "Time for a rest.";
            const key = place === "park" ? "fitness" : "creativity";
            advance(d, 20);
            d.stats[key] = Math.min(100, d.stats[key] + 3);
            d.stats.energy = Math.max(0, d.stats.energy - 4);
            return key + " +3";
          }),
      );
    else body = <p>A neighbour’s cottage on the quiet end of the lane.</p>;
  } else if (panel === "Subjects") {
    title = "Choose a subject";
    Icon = BookOpen;
    body = group(
      ...subjects.map((s, i) =>
        btn(s, () => {
          S(i);
          menu("Quiz");
        }),
      ),
    );
  } else if (panel === "Quiz") {
    title = subjects[subject];
    Icon = BookOpen;
    const q = questions[subject];
    body = (
      <>
        <p>{q[0]}</p>
        {group(
          ...[1, 2, 3].map((i) =>
            btn(String(q[i]), () =>
              action(
                (d) =>
                  study(d, kind, i - 1 === q[4]) +
                  (i - 1 !== q[4] ? " Answer: " + q[q[4] + 1] + "." : ""),
              ),
            ),
          ),
        )}
      </>
    );
  } else if (panel === "Shift") {
    title = "Behind the counter";
    Icon = Coffee;
    const orders = ["Cappuccino", "Tea", "Sandwich"],
      wanted = orders[(round + g.day) % 3];
    body = (
      <>
        <p className="meta">Order {round + 1} of 3</p>
        <blockquote>“One {wanted.toLowerCase()}, please!”</blockquote>
        {group(
          ...orders.map((v) =>
            btn(v, () => {
              if (v !== wanted) {
                notice("Check the order and try again.");
                return;
              }
              if (round === 2) action(work);
              else {
                chime(g.sound);
                R(round + 1);
              }
            }),
          ),
        )}
      </>
    );
  } else if (panel === "Inventory") {
    Icon = Backpack;
    body = (
      <>
        <p className="meta">
          {capacity(g)} / 30 items · £{g.money}
        </p>
        {Object.entries(items)
          .filter(([k]) => g.bag[k as Item] > 0)
          .map(([k, v]) => (
            <div className="row" key={k}>
              <b className="itemicon">{v[1]}</b>
              <span>
                <strong>
                  {v[0]} ×{g.bag[k as Item]}
                </strong>
                <small>{v[4]}</small>
              </span>
              {["apple", "water", "sandwich"].includes(k) &&
                btn("Use", () => action((d) => consume(d, k as Item), true))}
            </div>
          ))}
      </>
    );
  } else if (panel === "Journal") {
    Icon = BookOpen;
    body = (
      <>
        {quests.map((q, i) => (
          <div className="row" key={q}>
            <span className={"check " + (g.quests.includes(i) ? "done" : "")}>
              {g.quests.includes(i) && <Check size={14} />}
            </span>
            {q}
          </div>
        ))}
      </>
    );
  } else if (panel === "Map") {
    Icon = MapPin;
    title = "Map of Cloverfield";
    body = (
      <>
        <TownMap full />
        <p className="meta">
          The gold dot marks your location. Choose a destination to walk there.
        </p>
        {group(
          ...(g.scene === "town"
            ? places.map((p) => ({ label: p.name, id: p.id, x: p.x, z: p.z }))
            : [
                { label: "Door", id: "exit", x: 0, z: 3.35 },
                {
                  label:
                    g.scene === "home"
                      ? "Home activities"
                      : g.scene === "school"
                        ? "Study desk"
                        : "Café counter",
                  id: "activity",
                  x: g.scene === "home" ? -2 : 0,
                  z: g.scene === "home" ? 1 : -1.3,
                },
              ]
          ).map((p) =>
            btn(p.label, () => {
              close();
              input.route =
                g.scene === "town" ? path(input.pos, [p.x, p.z]) : [[p.x, p.z]];
              input.arrival = p.id;
            }),
          ),
          ...npcs.flatMap((n, i) => {
            const p = destination(i, g.minutes, g.day);
            if (p.scene !== g.scene) return [];
            return [
              btn(n[0], () => {
                close();
                input.route =
                  g.scene === "town"
                    ? path(input.pos, [p.x, p.z])
                    : [[p.x, p.z]];
                input.arrival = "npc" + i;
              }),
            ];
          }),
        )}
      </>
    );
  } else if (panel === "Residents") {
    Icon = Users;
    body = npcs.map((n, i) => (
      <div className="row" key={n[0]}>
        <span>
          <strong>{n[0]}</strong>
          <small>
            {n[2]} · {n[3]}
          </small>
        </span>
        <b>
          {friendship(g.relations[i])} · {g.relations[i]}
        </b>
      </div>
    ));
  } else if (panel === "Character") {
    Icon = Star;
    body = (
      <>
        <p className="meta">Student · Age 16</p>
        {Object.entries(g.stats).map(([k, v]) => (
          <div className="row" key={k}>
            <span className="cap">{k}</span>
            <progress value={v} max="100" />
            <b>{Math.round(v)}</b>
          </div>
        ))}
        <h3>Hoodie colour</h3>
        <div className="swatches">
          {["#efb733", "#649a83", "#bc7064", "#7495bc"].map((c) => (
            <button
              key={c}
              aria-label={"Wear " + c}
              style={{ background: c }}
              onClick={() =>
                action((d) => {
                  d.hoodie = c;
                  return "Outfit changed.";
                }, true)
              }
            >
              {g.hoodie === c ? "✓" : ""}
            </button>
          ))}
        </div>
      </>
    );
  } else if (panel === "Wallet") {
    body = (
      <>
        <h3>£{g.money} available</h3>
        <p className="meta">Total earnings £{g.earned}</p>
        {g.ledger.length ? (
          g.ledger.map((v, i) => (
            <div className="row" key={i}>
              {v}
            </div>
          ))
        ) : (
          <p>Starting allowance · £50</p>
        )}
      </>
    );
  } else if (panel === "Settings") {
    Icon = Settings2;
    body = (
      <>
        <h3>Graphics quality</h3>
        {group(
          ...(["low", "medium", "high"] as const).map((q) =>
            btn((g.quality === q ? "✓ " : "") + q, () =>
              action((d) => {
                d.quality = q;
                return "Graphics updated.";
              }, true),
            ),
          ),
        )}
        <p className="meta">Renderer · {input.fps || "…"} FPS on this device</p>
        {group(
          btn("Sound " + (g.sound ? "on" : "off"), () =>
            action((d) => {
              d.sound = !d.sound;
              return "Sound updated.";
            }, true),
          ),
          btn("Rotate camera", () => {
            input.angle += Math.PI / 4;
          }),
          btn("Zoom in", () => {
            input.zoom = Math.min(1.7, input.zoom + 0.15);
          }),
          btn("Zoom out", () => {
            input.zoom = Math.max(0.65, input.zoom - 0.15);
          }),
          btn("Full screen", async () => {
            try {
              if (document.fullscreenElement) await document.exitFullscreen();
              else if (document.documentElement.requestFullscreen)
                await document.documentElement.requestFullscreen();
              else
                notice(
                  "Use Safari’s Add to Home Screen for a full-screen view.",
                );
            } catch {
              notice("Full screen is unavailable in this browser.");
            }
          }),
        )}
      </>
    );
  } else if (panel === "How to play") {
    Icon = BookOpen;
    body = (
      <>
        <p>
          Walk up to a door or a resident, then use <strong>Interact</strong>.
          Inside, approach the furniture to study, work or sleep.
        </p>
        <div className="row">
          <b>Touch</b>
          <span>
            Drag the stick or tap the ground to walk. The map can guide you to a
            door or resident. Hold Run while moving. Play in landscape for more
            room.
          </span>
        </div>
        <div className="row">
          <b>Keyboard</b>
          <span>
            WASD / arrows to walk, Shift to run, E to interact. I opens your
            bag, M the map, J your journal, Esc pauses.
          </span>
        </div>
        <div className="row">
          <b>Camera</b>
          <span>
            Q / R to rotate, scroll to zoom. Touch camera controls are in
            Settings.
          </span>
        </div>
        <p>
          Your game saves on this browser. On iPhone, use Share → Add to Home
          Screen.
        </p>
      </>
    );
  } else if (panel === "Credits") {
    body = (
      <>
        <h3>Little Town Life</h3>
        <p>
          An original miniature town, with locally generated buildings,
          residents, music tones and props. Built with Three.js, React Three
          Fiber, Drei and Next.js. Interface icons by Lucide.
        </p>
      </>
    );
  } else if (panel === "New game") {
    title = "Start a new life?";
    body = (
      <>
        <p>This replaces the saved game on this device.</p>
        {group(btn("Start new game", start), btn("Keep my save", close))}
      </>
    );
  } else if (panel === "Pause") {
    Icon = Pause;
    title = "A quiet moment";
    body = group(
      btn("Resume game", close),
      btn("Save game", async () => {
        if (await save()) notice("Game saved on this device.");
      }),
      ...["Residents", "Character", "Wallet", "Settings", "How to play"].map(
        (s) => btn(s, () => menu(s)),
      ),
      btn("Save and return to title", async () => {
        if (await save()) {
          useGame.setState({
            playing: false,
            panel: "",
            g: { ...useGame.getState().g, scene: "town" },
          });
        }
      }),
    );
  }
  if (!panel) return null;
  return (
    <div className="shade" onClick={close}>
      <section
        className="dialog"
        role="dialog"
        aria-modal
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dialoghead">
          <span className="dialogicon">
            <Icon size={21} />
          </span>
          <h2>{title}</h2>
          <button className="iconbtn" aria-label="Close" onClick={close}>
            <X size={19} />
          </button>
        </div>
        <div className="dialogbody">{body}</div>
      </section>
    </div>
  );
}
