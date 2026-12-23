import {useEffect, useRef, useState} from "react";
import {AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from "remotion";
import * as THREE from "three";
import {cameraAt, planesAt, SEQ, VIEW} from "./path";

const FILES: Record<string, string> = {
  ...Object.fromEntries(["AtelierBook", "MemberCircle", "Jukebox", "Ang-Saligan", "Project-GABAY", "Project-BANTAY", "BatchCraft", "LaundryLane"].map((n) => [n, `assets/covers/Cover-${n}.jpg`])),
  ...Object.fromEntries(["KP-Quest", "Villa-Solara-StayDirect", "Pulo-Sereno"].map((n) => [n, `assets/covers/Cover-${n}.png`])),
  "bq-base": "intermediates/layers/bq-base.png", "bq-house": "intermediates/layers/bq-house.png", "bq-type": "intermediates/layers/bq-type.png",
};
const loader = new THREE.TextureLoader();
const load = async (file: string, aniso: number) => {
  const t = await loader.loadAsync(staticFile(file));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  return t;
};
type Kit = {gl: THREE.WebGLRenderer; aniso: number; tex: Record<string, THREE.Texture>};

/** Light falls off with distance from the viewer. No fog colour, no glow. */
const lit = (d: number) => THREE.MathUtils.clamp(1.16 - (d - 8) * 0.07, 0.12, 1);

/**
 * Draws exactly one WebGL frame per Remotion frame, after every texture that frame needs has loaded.
 * Nothing runs on a clock, so any frame can be rendered alone and in any order.
 */
export const World: React.FC<{offset?: number}> = ({offset = 0}) => {
  const frame = useCurrentFrame() + offset, canvas = useRef<HTMLCanvasElement>(null);
  const [kit, setKit] = useState<Kit | null>(null);
  const [boot] = useState(() => delayRender("world textures"));
  useEffect(() => {
    const gl = new THREE.WebGLRenderer({canvas: canvas.current!, antialias: true, preserveDrawingBuffer: true});
    gl.setPixelRatio(1); gl.setSize(VIEW.width, VIEW.height, false);
    gl.outputColorSpace = THREE.SRGBColorSpace; gl.toneMapping = THREE.NoToneMapping; gl.setClearColor("#050505", 1); gl.sortObjects = true;
    const aniso = gl.capabilities.getMaxAnisotropy();
    Promise.all(Object.entries(FILES).map(async ([k, f]) => [k, await load(f, aniso)] as const))
      .then((e) => { setKit({gl, aniso, tex: Object.fromEntries(e)}); continueRender(boot); })
      .catch(cancelRender);
    return () => gl.dispose();
  }, [boot]);

  useEffect(() => {
    if (!kit) return;
    const h = delayRender(`world frame ${frame}`);
    let stale = false;
    const seq = (Object.keys(SEQ) as (keyof typeof SEQ)[]).map(async (k) => {
      const n = Math.min(SEQ[k].count, Math.max(1, Math.floor(frame) - SEQ[k].start + 1));
      return [k, await load(`intermediates/seq/${k}/${String(n).padStart(4, "0")}.jpg`, kit.aniso)] as const;
    });
    Promise.all(seq).then((entries) => {
      if (!stale) {
        const tex: Record<string, THREE.Texture> = {...kit.tex, ...Object.fromEntries(entries)};
        const cam = cameraAt(frame), camera = new THREE.PerspectiveCamera(cam.fov, VIEW.aspect, 0.1, 80), scene = new THREE.Scene(), trash: {dispose: () => void}[] = [];
        camera.position.copy(cam.p); camera.quaternion.copy(cam.q);
        for (const p of planesAt(frame)) {
          const g = new THREE.PlaneGeometry(p.w, p.h), l = lit(p.pos.distanceTo(cam.p));
          const m = new THREE.MeshBasicMaterial({map: tex[p.tex], toneMapped: false, side: THREE.DoubleSide, transparent: !!p.transparent, depthWrite: !p.transparent});
          m.color.setRGB(l, l, l);
          const mesh = new THREE.Mesh(g, m); mesh.position.copy(p.pos); mesh.quaternion.copy(p.quat); mesh.renderOrder = p.order ?? 0;
          scene.add(mesh); trash.push(g, m);
        }
        kit.gl.render(scene, camera);
        trash.forEach((t) => t.dispose());
      }
      entries.forEach(([, t]) => t.dispose());
      continueRender(h);
    }).catch(cancelRender);
    return () => { stale = true; };
  }, [kit, frame]);

  return <AbsoluteFill style={{backgroundColor: "#050505"}}><canvas ref={canvas} width={VIEW.width} height={VIEW.height} style={{width: "100%", height: "100%"}} /></AbsoluteFill>;
};
