// The BuildQuote wordmark (x 93-671 of 1672 in the source) must stay inside the frame from its arrival to the hold.
import * as THREE from "three";
import {VIEW, cameraAt, planesAt} from "../../src/v20/path.ts";
let min = 9, at = 0;
for (let f = 3696; f <= 3749; f++) { const c = cameraAt(f), cam = new THREE.PerspectiveCamera(c.fov, VIEW.aspect, 0.1, 80); cam.position.copy(c.p); cam.quaternion.copy(c.q); cam.updateMatrixWorld(true); const p = planesAt(f).find((q) => q.id === "bq-type");
  for (const x of [93, 671]) for (const y of [346, 490]) { const v = new THREE.Vector3((x / 1672 - 0.5) * p.w, (0.5 - y / 941) * p.h, 0).applyQuaternion(p.quat).add(p.pos).project(cam), m = (1 - Math.abs(v.x)) * 540; if (m < min || at === 0) { min = m; at = f; } } }
console.log(`closest to edge: ${min.toFixed(0)}px at ${at}`); if (min < 24) process.exit(1);
