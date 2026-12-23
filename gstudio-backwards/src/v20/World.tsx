import {useEffect, useRef, useState} from "react";
import {AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from "remotion";
import * as THREE from "three";
import {LIFTED, SEQ, VIEW} from "./path";
import type {Label, Plane} from "./path";
import {sceneAt} from "./scene";

const FILES: Record<string, string> = {
  ...Object.fromEntries(LIFTED.flatMap((n) => [[`${n}-base`, `intermediates/layers/${n}-base.jpg`], [`${n}-type`, `intermediates/layers/${n}-type.png`]])),
  ...Object.fromEntries(["art0", "art1", "art2", "art3", "award", "icymi", "saligan", "redwall", "bg1"].map((n) => [n, `intermediates/v20b/${n}.jpg`])), ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [`w${i}`, `intermediates/v20b/w${i}.png`])), man: "intermediates/v20b/man.png",
  Villa: "assets/covers/Cover-Villa-Solara-StayDirect.png", Pulo: "assets/covers/Cover-Pulo-Sereno.png", Jukebox: "assets/covers/Cover-Jukebox.jpg", Atelier: "assets/covers/Cover-AtelierBook.jpg", MemberCircle: "assets/covers/Cover-MemberCircle.jpg", BatchCraft: "assets/covers/Cover-BatchCraft.jpg", GABAY: "assets/covers/Cover-Project-GABAY.jpg", BANTAY: "assets/covers/Cover-Project-BANTAY.jpg", Laundry: "assets/covers/Cover-LaundryLane.jpg", KP: "assets/covers/Cover-KP-Quest.png", Saligan: "assets/covers/Cover-Ang-Saligan.jpg",
  flow: "assets/editorial/flowchart-approved.png", "bq-cover": "assets/covers/Cover-BuildQuote.png",
  "bq-base": "intermediates/layers/bq-base.png", "bq-house": "intermediates/layers/bq-house.png", "bq-type": "intermediates/layers/bq-type.png",
};
const loader = new THREE.TextureLoader();
const load = async (file: string, aniso: number) => {
  const t = await loader.loadAsync(staticFile(file));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  return t;
};
/** Archivo, as on the site. `fit` stretches nothing: the size is chosen so the line fills the width. */
const title = async (text: string, w: number, h: number) => {
  const c = document.createElement("canvas"); c.width = 2048; c.height = Math.round((2048 * h) / w); const g = c.getContext("2d")!, cap = 0.7;
  await document.fonts.load('600 100px "Archivo"', text); g.font = '600 100px "Archivo"'; g.letterSpacing = "-4px";
  const s = Math.min((2030 / g.measureText(text).width) * 100, (c.height * 0.94) / cap); g.font = `600 ${s}px "Archivo"`; g.letterSpacing = `${-0.04 * s}px`; g.fillStyle = "#F1EDE5"; g.fillText(text, 8, c.height / 2 + (cap * s) / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
};
/** A caption, drawn for this frame: every word rises out of the line when it is spoken, and the line drops away at `out`. */
const EM = 230, TOP = 1.02, BOX = 1.4;
const caption = (l: Label, f: number) => {
  const c = document.createElement("canvas"); let g = c.getContext("2d")!; const font = (w: Label["words"][number]) => (w.font === "sans" ? `600 ${EM}px "Archivo"` : `italic 400 ${EM}px "Source Serif 4"`), track = (w: Label["words"][number]) => `${(w.font === "sans" ? -0.045 : -0.035) * EM}px`;
  const m = l.words.map((w) => { g.font = font(w); g.letterSpacing = track(w); return g.measureText(w.text).width; }), gap = EM * 0.2, total = m.reduce((a, b) => a + b, 0) + gap * (m.length - 1);
  c.width = Math.ceil(total + EM * 0.3); c.height = Math.ceil(EM * BOX); g = c.getContext("2d")!; let x = EM * 0.1;
  const leave = l.out === undefined ? 0 : Math.min(1, Math.max(0, (f - l.out) / 9)) ** 2;
  l.words.forEach((w, i) => { const k = 1 - (1 - Math.min(1, Math.max(0, (f - w.at + 3) / 13))) ** 4; g.font = font(w); g.letterSpacing = track(w); g.fillStyle = w.color ?? l.color; if (k > 0 && leave < 1) g.fillText(w.text, x, EM * (TOP + (1 - k) * BOX - leave * BOX)); x += m[i] + gap; });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return {t, w: c.width / EM, total: total / EM};
};
/** A sheet of paper: bowed and twisted, with light taken from the slope so the bend can be read. */
const paper = (p: Plane) => {
  const {curl, twist, phase} = p.bend!, g = new THREE.PlaneGeometry(p.w, p.h, 18, 22), a = g.attributes.position, z = (x: number, y: number) => curl * 0.32 * Math.sin((x / p.w) * 3.4 + phase) * p.w + curl * 0.16 * Math.sin((y / p.h) * 4.6 - phase * 0.7) * p.h + twist * x * y;
  const col = new Float32Array(a.count * 3), n = new THREE.Vector3(), light = new THREE.Vector3(-0.35, 0.55, 0.76).normalize(), d = 0.01;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setZ(i, z(x, y)); n.set(-(z(x + d, y) - z(x - d, y)) / (2 * d), -(z(x, y + d) - z(x, y - d)) / (2 * d), 1).normalize().applyQuaternion(p.quat); const flat = Math.min(1, curl * 4), k = 1 - flat + flat * (0.34 + 0.72 * Math.abs(n.dot(light))); col.fill(Math.min(1, k), i * 3, i * 3 + 3); }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); return g;
};
const ivory = () => { const t = new THREE.DataTexture(new Uint8Array([241, 237, 229, 255]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
type Kit = {gl: THREE.WebGLRenderer; aniso: number; tex: Record<string, THREE.Texture>};

/** Light falls off with distance from the viewer. No fog colour, no glow. */
const lit = (d: number) => THREE.MathUtils.clamp(1.16 - (d - 8) * 0.056, 0, 1);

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
      .then(async (e) => { await Promise.all([document.fonts.load('600 100px "Archivo"'), document.fonts.load('italic 400 100px "Source Serif 4"')]); setKit({gl, aniso, tex: {...Object.fromEntries(e), WHITE: ivory(), "THE MAN": await title("THE MAN", 2.02, 0.62), BEHIND: await title("BEHIND", 2.02, 0.7), "G. STUDIO": await title("G. STUDIO", 1.6, 0.345)}}); continueRender(boot); })
      .catch(cancelRender);
    return () => gl.dispose();
  }, [boot]);

  useEffect(() => {
    if (!kit) return;
    const h = delayRender(`world frame ${frame}`);
    let stale = false;
    const {planes, cam, bg} = sceneAt(frame);
    const seq = [...new Set(planes.map((p) => p.tex))].filter((k) => SEQ[k]).map(async (k) => {
      const s = SEQ[k], i = s.index ? s.index(frame) : Math.floor(((frame - s.start) * s.fps) / 60 + 1e-6), n = Math.min(s.count, Math.max(1, i + 1));
      return [k, await load(`intermediates/seq/${k}/${String(n).padStart(4, "0")}.jpg`, kit.aniso)] as const;
    });
    Promise.all(seq).then((entries) => {
      if (!stale) {
        const tex: Record<string, THREE.Texture> = {...kit.tex, ...Object.fromEntries(entries)};
        const camera = new THREE.PerspectiveCamera(cam.fov, VIEW.aspect, 0.1, 80), scene = new THREE.Scene(), trash: {dispose: () => void}[] = [];
        camera.position.copy(cam.p); camera.quaternion.copy(cam.q);
        kit.gl.setClearColor(bg ?? "#050505", 1);
        for (const q of planes) {
          let p = q, map: THREE.Texture | null = tex[q.tex] ?? null;
          if (q.label) {
            if (q.label.words.every((w) => frame < w.at - 3) || (q.label.out !== undefined && frame >= q.label.out + 9)) continue;
            const {t, w, total} = caption(q.label, frame), s = Math.min(q.h, q.label.max / total), dx = q.label.align === "left" ? w / 2 - 0.1 : q.label.align === "center" ? w / 2 - 0.1 - total / 2 : w / 2 - 0.1 - total;
            map = t; trash.push(t); p = {...q, w: w * s, h: BOX * s, pos: new THREE.Vector3(dx * s, (TOP - BOX / 2) * s, 0).applyQuaternion(q.quat).add(q.pos)};
          } else if (!map && !q.color) throw new Error(`no texture "${q.tex}" for ${q.id} at ${frame}`);
          const g = p.bend ? paper(p) : p.round ? new THREE.CircleGeometry(p.w / 2, 128) : new THREE.PlaneGeometry(p.w, p.h), l = (p.flat || p.id === "redwall" ? 1 : lit(p.pos.distanceTo(cam.p))) * (p.shade ?? 1);
          if (p.crop && p.round) { const [a, b, c, d] = p.crop, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, a + (c - a) * uv.getX(i), b + (d - b) * uv.getY(i)); } else if (p.crop) { const [a, b, c, d] = p.crop; g.setAttribute("uv", new THREE.Float32BufferAttribute([a, d, c, d, a, b, c, b], 2)); }
          const m = new THREE.MeshBasicMaterial({map, toneMapped: false, side: THREE.FrontSide, vertexColors: !!p.bend, transparent: !!p.transparent || p.dim !== undefined, opacity: p.dim ?? 1, depthWrite: !p.transparent});
          if (l <= 0) { g.dispose(); m.dispose(); continue; }
          if (p.color) m.color.set(p.color).multiplyScalar(l); else m.color.setRGB(l, l, l);
          // Works fall away into the room's own #050505, never to a blacker silhouette.
          m.onBeforeCompile = (s) => { s.uniforms.away = {value: (1 - l) * 0.0015176}; s.fragmentShader = "uniform float away;\n" + s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb += away;"); };
          const mesh = new THREE.Mesh(g, m); mesh.position.copy(p.pos); mesh.quaternion.copy(p.quat); mesh.renderOrder = p.order ?? 0;
          scene.add(mesh); trash.push(g, m);
          if (p.bend?.back) {
            const b = g.clone(), uv = b.attributes.uv, bm = m.clone(); for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
            bm.map = tex[p.bend.back]; bm.side = THREE.BackSide; bm.onBeforeCompile = m.onBeforeCompile; const back = new THREE.Mesh(b, bm); back.position.copy(p.pos); back.quaternion.copy(p.quat); scene.add(back); trash.push(b, bm);
          }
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
