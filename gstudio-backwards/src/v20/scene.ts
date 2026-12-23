// Which 3D scene a frame belongs to.
import * as THREE from "three";
import {breath, cameraAt, FOV, finaleCam, finalePlanes, full, planesAt, v, yaw} from "./path.ts";
import type {Plane} from "./path.ts";

type Scene = {planes: Plane[]; cam: {fov: number; p: THREE.Vector3; q: THREE.Quaternion}};
const still = (z: number, y = 0) => ({fov: FOV, p: v(0, y, full * z), q: yaw(0)});
const fill = (tex: string, more: Partial<Plane> = {}): Plane => ({id: tex, tex, w: 2.25, h: 4, pos: v(0, 0, 0), quat: yaw(0), ...more});

const opening = (): Scene => ({planes: [fill("open")], cam: still(1)});

/** The two ends of the film and everything the travelling camera sees. The flat scenes in src/v23 cover the rest. */
export const sceneAt = (f: number): Scene => f < 600 ? opening() : f >= 4434 ? {planes: f < 4770 ? finalePlanes(f) : [], cam: finaleCam(f)} : f >= 4268 ? breath(f) : {planes: planesAt(f), cam: cameraAt(f)};
