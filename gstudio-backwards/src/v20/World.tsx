import {useEffect, useLayoutEffect, useRef, useState} from "react";
import {AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from "remotion";
import * as THREE from "three";
import {LIFTED, SEQ, VIEW} from "./path";
import type {Plane} from "./path";
import {sceneAt} from "./scene";

const FILES: Record<string, string> = {
  ...Object.fromEntries(LIFTED.flatMap((n) => [[`${n}-base`, `intermediates/layers/${n}-base.jpg`], [`${n}-type`, `intermediates/layers/${n}-type.png`]])),
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`w${i}`, `intermediates/v20b/w${i}.png`])),
  flow: "assets/editorial/flowchart-approved.png", "bq-cover": "assets/covers/Cover-BuildQuote.png",
  "bq-base": "intermediates/layers/bq-base.png", "bq-house": "intermediates/layers/bq-house.png", "bq-type": "intermediates/layers/bq-type.png",
};
const loader = new THREE.TextureLoader();
const load = async (file: string, aniso: number) => {
  const t = await loader.loadAsync(staticFile(file));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  return t;
};
const ivory = () => { const t = new THREE.DataTexture(new Uint8Array([241, 237, 229, 255]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
type Kit = {gl: THREE.WebGLRenderer; aniso: number; tex: Record<string, THREE.Texture>};

/** Light falls off with distance from the viewer. No fog colour, no glow. */
const lit = (d: number) => THREE.MathUtils.clamp(1.16 - (d - 8) * 0.056, 0, 1);

/**
 * Draws exactly one WebGL frame per Remotion frame, after every texture that frame needs has loaded.
 * Nothing runs on a clock, so any frame can be rendered alone and in any order.
 */
export const World: React.FC<{offset?: number; idle?: boolean}> = ({offset = 0, idle = false}) => {
  const frame = useCurrentFrame() + offset, canvas = useRef<HTMLCanvasElement>(null);
  const [kit, setKit] = useState<Kit | null>(null);
  const [boot] = useState(() => delayRender("world textures"));
  useEffect(() => {
    const gl = new THREE.WebGLRenderer({canvas: canvas.current!, antialias: true, preserveDrawingBuffer: true});
    gl.setPixelRatio(1); gl.setSize(VIEW.width, VIEW.height, false);
    gl.outputColorSpace = THREE.SRGBColorSpace; gl.toneMapping = THREE.NoToneMapping; gl.setClearColor("#050505", 1); gl.sortObjects = true;
    const aniso = gl.capabilities.getMaxAnisotropy();
    Promise.all(Object.entries(FILES).map(async ([k, f]) => [k, await load(f, aniso)] as const))
      .then(async (e) => { setKit({gl, aniso, tex: {...Object.fromEntries(e), WHITE: ivory()}}); continueRender(boot); })
      .catch(cancelRender);
    return () => gl.dispose();
  }, [boot]);

  // Layout effect, not effect: the hold must exist before the browser can paint, or a capture may catch the previous frame.
  useLayoutEffect(() => {
    if (!kit || idle) return;
    const h = delayRender(`world frame ${frame}`);
    let stale = false;
    const {planes, cam} = sceneAt(frame);
    const seq = [...new Set(planes.map((p) => p.tex))].filter((k) => SEQ[k]).map(async (k) => {
      const s = SEQ[k], i = s.index ? s.index(frame) : Math.floor(((frame - s.start) * s.fps) / 60 + 1e-6), n = Math.min(s.count, Math.max(1, i + 1));
      return [k, await load(`intermediates/seq/${k}/${String(n).padStart(4, "0")}.jpg`, kit.aniso)] as const;
    });
    Promise.all(seq).then((entries) => {
      if (!stale) {
        const tex: Record<string, THREE.Texture> = {...kit.tex, ...Object.fromEntries(entries)};
        const camera = new THREE.PerspectiveCamera(cam.fov, VIEW.aspect, 0.1, 80), scene = new THREE.Scene(), trash: {dispose: () => void}[] = [];
        camera.position.copy(cam.p); camera.quaternion.copy(cam.q);
        for (const p of planes) {
          const g = new THREE.PlaneGeometry(p.w, p.h), l = lit(p.pos.distanceTo(cam.p)) * (p.shade ?? 1);
          if (p.crop) { const [a, b, c, d] = p.crop; g.setAttribute("uv", new THREE.Float32BufferAttribute([a, d, c, d, a, b, c, b], 2)); }
          const m = new THREE.MeshBasicMaterial({map: tex[p.tex], toneMapped: false, side: THREE.FrontSide, transparent: !!p.transparent || p.dim !== undefined, opacity: p.dim ?? 1, depthWrite: !p.transparent});
          if (l <= 0) { g.dispose(); m.dispose(); continue; }
          m.color.setRGB(l, l, l);
          // Works fall away into the room's own #050505, never to a blacker silhouette.
          m.onBeforeCompile = (s) => { s.uniforms.away = {value: (1 - l) * 0.0015176}; s.fragmentShader = "uniform float away;\n" + s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb += away;"); };
          const mesh = new THREE.Mesh(g, m); mesh.position.copy(p.pos); mesh.quaternion.copy(p.quat); mesh.renderOrder = p.order ?? 0;
          scene.add(mesh); trash.push(g, m);
        }
        kit.gl.render(scene, camera);
        trash.forEach((t) => t.dispose());
      }
      entries.forEach(([, t]) => t.dispose());
      requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)));
    }).catch(cancelRender);
    return () => { stale = true; };
  }, [kit, frame, idle]);

  return <AbsoluteFill style={{backgroundColor: "#050505"}}><canvas ref={canvas} width={VIEW.width} height={VIEW.height} style={{width: "100%", height: "100%"}} /></AbsoluteFill>;
};
