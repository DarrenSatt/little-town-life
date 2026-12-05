"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrthographicCamera } from "@react-three/drei";
import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import * as T from "three";
import { createOutdoor } from "../world/outdoor";
import { createInterior } from "../world/interior";
import { makeCharacter, poseCharacter } from "../characters/model";
import { input, useGame } from "../../stores/game";
import { places } from "../../data/town";
import { destination } from "../../systems/schedules";
import { softwareRenderer } from "./software";
import { path, walkable } from "../../systems/navigation";
const vector = new T.Vector3(),
  target = new T.Vector3(),
  sunColor = new T.Color();
function Scene() {
  const { camera, size, gl } = useThree();
  const scene = useGame((s) => s.g.scene),
    playing = useGame((s) => s.playing),
    hoodie = useGame((s) => s.g.hoodie),
    quality = useGame((s) => s.g.quality);
  const environments = useRef(new Map<string, T.Group>());
  const env = useMemo(() => {
    let model = environments.current.get(scene);
    if (!model) {
      model = scene === "town" ? createOutdoor() : createInterior(scene);
      environments.current.set(scene, model);
    }
    return model;
  }, [scene]);
  const hero = useMemo(() => makeCharacter(-1, hoodie), [hoodie]);
  const cast = useMemo(
    () => Array.from({ length: 10 }, (_, i) => makeCharacter(i)),
    [],
  );
  env.userData.environment = true;
  hero.userData.actor = true;
  cast.forEach((m) => (m.userData.actor = true));
  const nav = useMemo(
    () =>
      cast.map(() => ({
        key: "",
        route: [] as [number, number][],
        visible: false,
        x: 0,
        z: 0,
      })),
    [cast, scene],
  );
  useEffect(() => {
    const el = glCanvas();
    function glCanvas() {
      return document.querySelector(".world canvas");
    }
    if (!el) return;
    const tap = (event: Event) => {
      const state = useGame.getState();
      if (!state.playing || state.panel) return;
      const e = event as PointerEvent,
        b = el.getBoundingClientRect();
      const ray = new T.Raycaster();
      ray.setFromCamera(
        new T.Vector2(
          ((e.clientX - b.left) / b.width) * 2 - 1,
          1 - ((e.clientY - b.top) / b.height) * 2,
        ),
        camera,
      );
      const p = new T.Vector3();
      if (!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), p))
        return;
      const town = state.g.scene === "town";
      if (
        town
          ? !walkable(p.x, p.z)
          : Math.abs(p.x) > 3.96 || p.z < -1.9 || p.z > 3.8
      )
        return;
      input.arrival = "";
      input.route = town ? path(input.pos, [p.x, p.z]) : [[p.x, p.z]];
    };
    el.addEventListener("pointerdown", tap);
    return () => el.removeEventListener("pointerdown", tap);
  }, [camera]);
  const sun = useRef<T.DirectionalLight>(null),
    hemi = useRef<T.HemisphereLight>(null),
    elapsed = useRef(0),
    last = useRef(0),
    frameCount = useRef(0),
    frameTime = useRef(0),
    frames = useRef(0);

  useEffect(() => {
    frames.current = 0;
  }, [scene, playing, size]);
  useEffect(() => {
    const el = gl.domElement;
    const zoom = (e: WheelEvent) => {
      if (useGame.getState().panel) return;
      e.preventDefault();
      input.zoom = T.MathUtils.clamp(
        input.zoom * Math.exp(-e.deltaY * 0.001),
        0.65,
        1.7,
      );
    };
    el.addEventListener("wheel", zoom, { passive: false });
    return () => el.removeEventListener("wheel", zoom);
  }, [gl]);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05),
      { g, panel, setNear } = useGame.getState(),
      out = scene === "town",
      angle = playing ? input.angle : 0.6;
    elapsed.current += dt;
    last.current += dt;
    frameCount.current++;
    frameTime.current += delta;
    if (frameTime.current >= 1) {
      input.fps = Math.round(frameCount.current / frameTime.current);
      frameCount.current = 0;
      frameTime.current = 0;
    }
    const active = playing && !panel && !document.hidden,
      keys = input.keys;
    let moveX = active
        ? input.x +
          Number(keys.has("d") || keys.has("arrowright")) -
          Number(keys.has("a") || keys.has("arrowleft"))
        : 0,
      moveY = active
        ? input.y +
          Number(keys.has("s") || keys.has("arrowdown")) -
          Number(keys.has("w") || keys.has("arrowup"))
        : 0;
    if (moveX || moveY) {
      input.route = [];
      input.arrival = "";
    }
    if (active && input.route.length) {
      const p = input.route[0],
        dx = p[0] - input.pos[0],
        dz = p[1] - input.pos[1],
        d = Math.hypot(dx, dz);
      if (d < 0.16) {
        input.route.shift();
        if (!input.route.length && input.arrival) {
          const id = input.arrival;
          input.arrival = "";
          useGame.getState().menu("place:" + id);
        }
      } else {
        moveX = (dx * Math.cos(angle) - dz * Math.sin(angle)) / d;
        moveY = (dx * Math.sin(angle) + dz * Math.cos(angle)) / d;
      }
    }
    const mag = Math.hypot(moveX, moveY),
      running = input.run || keys.has("shift");
    if (mag > 0.05) {
      const dx =
          (moveX * Math.cos(angle) + moveY * Math.sin(angle)) /
          Math.max(1, mag),
        dz =
          (moveY * Math.cos(angle) - moveX * Math.sin(angle)) /
          Math.max(1, mag),
        step = (running ? 5.2 : 3.2) * dt;
      const allowed = (x: number, z: number) =>
        out ? walkable(x, z) : Math.abs(x) < 3.98 && z > -1.95 && z < 3.85;
      if (allowed(input.pos[0] + dx * step, input.pos[1]))
        input.pos[0] += dx * step;
      if (allowed(input.pos[0], input.pos[1] + dz * step))
        input.pos[1] += dz * step;
      const diff = Math.atan2(dx, dz) - hero.rotation.y;
      hero.rotation.y +=
        Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 14);
    }
    hero.position.set(
      playing ? input.pos[0] : -0.5,
      0,
      playing ? input.pos[1] : 2.8,
    );
    poseCharacter(hero, elapsed.current, mag > 0.05 ? (running ? 2 : 1) : 0);
    let near = "",
      dist = out ? 2.1 : 2.3;
    const offer = (id: string, x: number, z: number) => {
      const d = Math.hypot(x - input.pos[0], z - input.pos[1]);
      if (d < dist) {
        near = id;
        dist = d;
      }
    };
    if (out) places.forEach((p) => offer(p.id, p.x, p.z));
    else {
      offer("exit", 0, 3.35);
      offer("activity", scene === "home" ? -2 : 0, scene === "home" ? 1 : -1.3);
    }
    cast.forEach((npc, i) => {
      const n = nav[i],
        spot = destination(i, g.minutes, g.day),
        visible = spot.scene === scene;
      npc.visible = visible;
      if (!visible) {
        n.visible = false;
        return;
      }
      const key = Math.floor(g.minutes / 12) + "-" + g.day;
      if (!n.visible) {
        let p: [number, number] = [spot.x, spot.z];
        if (out) p = path(p, p)[0] ?? p;
        n.x = p[0];
        n.z = p[1];
        n.key = "";
        n.visible = true;
      }
      if (n.key !== key) {
        n.key = key;
        const a = i + g.minutes / 12,
          tx = spot.x + Math.cos(a) * 0.8,
          tz = spot.z + Math.sin(a) * 0.8;
        n.route = out ? path([n.x, n.z], [tx, tz]) : [[tx, tz]];
      }
      const next = n.route[0];
      let walking = false;
      if (next && (active || !playing)) {
        const dx = next[0] - n.x,
          dz = next[1] - n.z,
          d = Math.hypot(dx, dz);
        if (d < 0.06) n.route.shift();
        else {
          const step = Math.min(d, dt * 0.77);
          n.x += (dx / d) * step;
          n.z += (dz / d) * step;
          npc.rotation.y = Math.atan2(dx, dz);
          walking = true;
        }
      }
      npc.position.set(n.x, 0, n.z);
      poseCharacter(npc, elapsed.current + i, walking ? 0.7 : 0);
      offer("npc" + i, n.x, n.z);
    });
    if (last.current > 0.12) {
      last.current = 0;
      if (playing) setNear(near);
    }
    const cam = camera as T.OrthographicCamera;
    if (!cam.isOrthographicCamera) return;
    const width = size.width,
      height = size.height,
      view = playing ? (out ? 15 : 9.8) : width / height < 1 ? 31 : 26;
    const zoom =
      (playing ? input.zoom : 1) *
      Math.min(height / view, width / (playing ? 13 : 30));
    cam.zoom = zoom;
    cam.updateProjectionMatrix();
    if (playing) {
      target.set(input.pos[0], 0.55, input.pos[1]);
      if (!out) target.set(input.pos[0] * 0.25, 0.7, input.pos[1] * 0.25);
    } else target.set(-3, 0.45, 3.7);
    vector.set(
      target.x + Math.sin(angle) * 30,
      target.y + 25,
      target.z + Math.cos(angle) * 30,
    );
    cam.position.lerp(
      vector,
      frames.current++ === 0 ? 1 : 1 - Math.exp(-dt * 8),
    );
    cam.lookAt(
      cam.position.x - Math.sin(angle) * 30,
      cam.position.y - 25,
      cam.position.z - Math.cos(angle) * 30,
    );
    const light =
      playing && out
        ? Math.max(
            0.08,
            Math.min(
              1,
              (Math.sin(((g.minutes - 360) * Math.PI) / 720) + 0.2) * 1.8,
            ),
          )
        : 1;
    if (sun.current) {
      sun.current.intensity = 1.9 * light + 0.12;
      sun.current.color.copy(
        sunColor.setRGB(1, 0.75 + 0.2 * light, 0.58 + 0.28 * light),
      );
      sun.current.castShadow = quality !== "low";
    }
    if (hemi.current) hemi.current.intensity = 0.75 + 1.15 * light;
    const lamp = env.getObjectByName("streetlight-glass") as T.Mesh | undefined;
    if (lamp)
      (lamp.material as T.MeshStandardMaterial).emissiveIntensity = 1 - light;
  });
  return (
    <>
      <OrthographicCamera
        makeDefault
        near={0.1}
        far={160}
        position={[18, 25, 26]}
      />
      <color attach="background" args={["#bccdb1"]} />
      <hemisphereLight ref={hemi} args={["#fff3d7", "#a2ac88", 2]} />
      <directionalLight
        ref={sun}
        position={[-13, 25, 15]}
        castShadow
        shadow-mapSize-width={quality === "high" ? 2048 : 1024}
        shadow-mapSize-height={quality === "high" ? 2048 : 1024}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={28}
        shadow-camera-bottom={-28}
        shadow-normalBias={0.04}
      />
      <primitive object={env} />
      <primitive object={hero} />
      {cast.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
    </>
  );
}
function Fallback() {
  return (
    <div className="fallback">
      3D graphics could not start. Enable WebGL in your browser or open this
      page in Safari or Chrome.
    </div>
  );
}
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Fallback /> : this.props.children;
  }
}
export default function World() {
  const q = useGame((s) => s.g.quality);
  const [lost, setLost] = useState(false);
  return (
    <div className="world">
      <Boundary>
        {lost ? (
          <Fallback />
        ) : (
          <Canvas
            fallback={<span>Interactive 3D town</span>}
            dpr={[1, q === "high" ? 1.65 : q === "medium" ? 1.3 : 1]}
            shadows={q !== "low"}
            gl={(opts) => {
              const canvas = opts.canvas as HTMLCanvasElement;
              const context = canvas.getContext("webgl2", {
                antialias: true,
                alpha: true,
                powerPreference: "high-performance",
              });
              return context
                ? new T.WebGLRenderer({ canvas, context, antialias: true })
                : softwareRenderer(canvas);
            }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener("webglcontextlost", () =>
                setLost(true),
              );
              gl.toneMapping = T.NoToneMapping;
            }}
          >
            <Scene />
          </Canvas>
        )}
      </Boundary>
    </div>
  );
}
