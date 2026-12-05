// CPU orthographic renderer for browsers where WebGL2 is disabled. The static
// geometry and its sunlight depth map are rasterised once per camera heading.
import * as T from "three";
type Axis = { x: number; y: number; z: number };
function basis(heading: number, pitch: number) {
  const c = Math.cos(heading),
    s = Math.sin(heading),
    v = Math.sin(pitch),
    h = Math.cos(pitch);
  return [
    { x: c, y: 0, z: -s },
    { x: s * v, y: -h, z: c * v },
    { x: s * h, y: v, z: c * h },
  ] as const;
}
const sunlight = basis(Math.atan2(-13, 15), Math.atan2(25, Math.hypot(13, 15)));
const pitch = Math.atan2(25, 30),
  dot = (v: Axis, k: Axis) => v.x * k.x + v.y * k.y + v.z * k.z;
function surface(w: number, h: number, scale: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!,
    buffer = ctx.createImageData(w, h);
  return {
    canvas,
    ctx,
    buffer,
    pixels: new Uint32Array(buffer.data.buffer),
    depth: new Float32Array(w * h).fill(-Infinity),
    w,
    h,
    scale,
  };
}
type Surface = ReturnType<typeof surface>;
function renderObject(
  root: T.Object3D,
  dst: Surface,
  axes: ReturnType<typeof basis>,
  origin: Axis,
  depthOnly = false,
) {
  const m = new T.Matrix4(),
    local = new T.Matrix4(),
    point = new T.Vector3(),
    normal = new T.Vector3(),
    nm = new T.Matrix3(),
    color = new T.Color(),
    base = new T.Color(),
    inst = new T.Color();
  root.updateWorldMatrix(true, true);
  root.traverse((node) => {
    if (!(node instanceof T.Mesh)) return;
    const geom = node.geometry as T.BufferGeometry,
      material = node.material as T.MeshStandardMaterial,
      pos = geom.getAttribute("position"),
      norm = geom.getAttribute("normal"),
      colors = geom.getAttribute("color"),
      idx = geom.index,
      count = idx?.count ?? pos.count,
      instances = node instanceof T.InstancedMesh ? node.count : 1;
    const px = new Float32Array(pos.count),
      py = new Float32Array(pos.count),
      pz = new Float32Array(pos.count),
      rgb = new Uint32Array(pos.count);
    for (let n = 0; n < instances; n++) {
      m.copy(node.matrixWorld);
      base.copy(material.color);
      if (node instanceof T.InstancedMesh) {
        node.getMatrixAt(n, local);
        m.multiply(local);
        if (node.instanceColor) {
          node.getColorAt(n, inst);
          base.multiply(inst);
        }
      }
      nm.getNormalMatrix(m);
      for (let i = 0; i < pos.count; i++) {
        point.fromBufferAttribute(pos, i).applyMatrix4(m);
        point.x -= origin.x;
        point.y -= origin.y;
        point.z -= origin.z;
        px[i] = dot(point, axes[0]) * dst.scale + dst.w / 2;
        py[i] = dot(point, axes[1]) * dst.scale + dst.h / 2;
        pz[i] = dot(point, axes[2]);
        if (!depthOnly) {
          normal.fromBufferAttribute(norm, i).applyMatrix3(nm).normalize();
          const light =
            0.65 +
            0.57 * Math.max(0, dot(normal, sunlight[2])) +
            0.12 * normal.y;
          color.copy(base);
          if (colors) color.multiply(inst.fromBufferAttribute(colors, i));
          color.multiplyScalar(light).convertLinearToSRGB();
          rgb[i] =
            0xff000000 |
            (Math.min(255, color.b * 255) << 16) |
            (Math.min(255, color.g * 255) << 8) |
            Math.min(255, color.r * 255);
        }
      }
      for (let j = 0; j < count; j += 3) {
        const a = idx ? idx.getX(j) : j,
          b = idx ? idx.getX(j + 1) : j + 1,
          c = idx ? idx.getX(j + 2) : j + 2;
        const ax = px[a],
          ay = py[a],
          u = px[b] - ax,
          v = py[b] - ay,
          s = px[c] - ax,
          t = py[c] - ay,
          det = u * t - v * s;
        if (det >= -0.0001) continue;
        const minX = Math.max(0, Math.floor(Math.min(ax, px[b], px[c]))),
          maxX = Math.min(dst.w - 1, Math.ceil(Math.max(ax, px[b], px[c]))),
          minY = Math.max(0, Math.floor(Math.min(ay, py[b], py[c]))),
          maxY = Math.min(dst.h - 1, Math.ceil(Math.max(ay, py[b], py[c])));
        const z = pz[a],
          dz1 = pz[b] - z,
          dz2 = pz[c] - z,
          inv = 1 / det;
        for (let y = minY; y <= maxY; y++)
          for (let x = minX; x <= maxX; x++) {
            const dx = x + 0.5 - ax,
              dy = y + 0.5 - ay,
              w1 = (dx * t - dy * s) * inv,
              w2 = (dy * u - dx * v) * inv;
            if (w1 < -0.00005 || w2 < -0.00005 || w1 + w2 > 1.00005) continue;
            const d = z + dz1 * w1 + dz2 * w2,
              k = y * dst.w + x;
            if (d > dst.depth[k]) {
              dst.depth[k] = d;
              if (!depthOnly) dst.pixels[k] = rgb[a];
            }
          }
      }
    }
  });
}
const origin = { x: 0, y: 0, z: 0 };
function bake(root: T.Object3D, angle: number) {
  const axes = basis(angle, pitch),
    out = root.name === "Little Town",
    scale = out ? 32 : 62,
    span = out ? 70 : 20,
    atlas = surface(span * scale, Math.ceil(span * 0.79 * scale), scale),
    shadow = surface(out ? 750 : 350, out ? 750 : 350, out ? 10 : 18);
  renderObject(root, shadow, sunlight, origin, true);
  renderObject(root, atlas, axes, origin);
  const p = new T.Vector3();
  for (let i = 0; i < atlas.depth.length; i++) {
    const z = atlas.depth[i];
    if (!Number.isFinite(z)) continue;
    const x = ((i % atlas.w) + 0.5 - atlas.w / 2) / scale,
      y = (Math.floor(i / atlas.w) + 0.5 - atlas.h / 2) / scale;
    p.set(
      axes[0].x * x + axes[1].x * y + axes[2].x * z,
      axes[1].y * y + axes[2].y * z,
      axes[0].z * x + axes[1].z * y + axes[2].z * z,
    );
    const sx = Math.floor(dot(p, sunlight[0]) * shadow.scale + shadow.w / 2),
      sy = Math.floor(dot(p, sunlight[1]) * shadow.scale + shadow.h / 2);
    if (shadow.depth[sy * shadow.w + sx] > dot(p, sunlight[2]) + 0.16) {
      const j = i * 4;
      atlas.buffer.data[j] *= 0.8;
      atlas.buffer.data[j + 1] *= 0.83;
      atlas.buffer.data[j + 2] *= 0.86;
    }
  }
  atlas.ctx.putImageData(atlas.buffer, 0, 0);
  return atlas;
}
export function softwareRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  let atlas: Surface | undefined,
    envId = "",
    last = 0,
    heading = 0,
    width = 1,
    height = 1;
  const sprites = new Map<string, Surface>(),
    visibleSprite = surface(96, 112, 44);
  const api = {
    domElement: canvas,
    shadowMap: { enabled: false },
    setPixelRatio: (_d: number) => {},
    setSize: (w: number, h: number) => {
      width = w;
      height = h;
      const ratio = Math.min(1, 1080 / w);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
    },
    dispose: () => sprites.clear(),
    render(scene: T.Scene, camera: T.OrthographicCamera) {
      const now = performance.now();
      if (now - last < 60) return;
      last = now;
      const env = scene.children.find((n) => n.userData.environment);
      if (!env) return;
      const dir = camera.getWorldDirection(new T.Vector3()),
        angle = Math.atan2(-dir.x, -dir.z);
      if (!atlas || envId !== env.uuid || Math.abs(angle - heading) > 0.015) {
        atlas = bake(env, angle);
        envId = env.uuid;
        heading = angle;
        sprites.clear();
      }
      const axes = basis(heading, pitch),
        r = canvas.width / width,
        zoom = camera.zoom * r,
        ox = canvas.width / 2 - dot(camera.position, axes[0]) * zoom,
        oy = canvas.height / 2 - dot(camera.position, axes[1]) * zoom;
      ctx.fillStyle = "#b9c9af";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(
        atlas.canvas,
        ox - ((atlas.w / 2) * zoom) / atlas.scale,
        oy - ((atlas.h / 2) * zoom) / atlas.scale,
        (atlas.w * zoom) / atlas.scale,
        (atlas.h * zoom) / atlas.scale,
      );
      const cast = scene.children
        .filter((n) => n.userData.actor && n.visible)
        .sort((a, b) => dot(a.position, axes[2]) - dot(b.position, axes[2]));
      for (const actor of cast) {
        const p = actor.position,
          center = { x: p.x, y: 0.8, z: p.z },
          key =
            actor.uuid +
            "/" +
            Math.round(actor.rotation.y * 4) +
            "/" +
            (Math.floor(now / 270) % 2);
        let sprite = sprites.get(key);
        if (!sprite) {
          sprite = surface(96, 112, 44);
          renderObject(actor, sprite, axes, center);
          if (sprites.size > 320) sprites.clear();
          sprites.set(key, sprite);
        }
        const x = dot(center, axes[0]),
          y = dot(center, axes[1]),
          d = dot(center, axes[2]);
        const pixels = visibleSprite.pixels;
        for (let i = 0; i < pixels.length; i++) {
          pixels[i] = 0;
          if (!sprite.pixels[i]) continue;
          const sx = Math.floor(
              atlas.w / 2 +
                (x + ((i % sprite.w) - sprite.w / 2) / sprite.scale) *
                  atlas.scale,
            ),
            sy = Math.floor(
              atlas.h / 2 +
                (y + (Math.floor(i / sprite.w) - sprite.h / 2) / sprite.scale) *
                  atlas.scale,
            );
          if (d + sprite.depth[i] + 0.02 >= atlas.depth[sy * atlas.w + sx])
            pixels[i] = sprite.pixels[i];
        }
        visibleSprite.ctx.putImageData(visibleSprite.buffer, 0, 0);
        ctx.drawImage(
          visibleSprite.canvas,
          ox + (x - sprite.w / 2 / sprite.scale) * zoom,
          oy + (y - sprite.h / 2 / sprite.scale) * zoom,
          (sprite.w / sprite.scale) * zoom,
          (sprite.h / sprite.scale) * zoom,
        );
      }
      const light = scene.children.find(
        (n) => n instanceof T.DirectionalLight,
      ) as T.DirectionalLight | undefined;
      if (light && light.intensity < 1.9) {
        ctx.fillStyle =
          "rgba(25,42,75," + Math.max(0, (1.9 - light.intensity) * 0.27) + ")";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    },
  };
  return api as unknown as T.WebGLRenderer;
}
