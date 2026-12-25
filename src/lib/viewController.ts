import {
  MathUtils,
  Quaternion,
  Raycaster,
  Sphere,
  Vector2,
  Vector3,
  type Object3D,
  type PerspectiveCamera,
} from 'three';

import { ATOM_RADIUS } from './geometry';
import type { Atom } from './ligand';

const ROTATE_SPEED = 0.008; // radians per pixel
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 6;
/** Slightly larger than the drawn atom, because fingers are not precise. */
const PICK_RADIUS = ATOM_RADIUS * 1.3;

/** The molecule turns into place when it appears. */
const INTRO_SECONDS = 1.1;
const INTRO_ANGLE = -1.4;

type Size = { width: number; height: number };

/** Holds how the molecule is turned, moved and zoomed, independently of React. */
export class ViewController {
  private invalidate: (() => void) | null = null;
  private rotation = new Quaternion();
  private pan = new Vector2();
  private zoom = 1;
  private intro = 0;
  private worldPerPixel = 0;
  private scene: { camera: PerspectiveCamera; model: Object3D; size: Size } | null = null;

  /** `invalidate` asks the scene for one new frame. Returns a function that disconnects it. */
  connect(invalidate: () => void) {
    this.invalidate = invalidate;
    return () => {
      this.invalidate = null;
    };
  }

  /** Shows the final position at once, for people who prefer less motion. */
  skipIntro() {
    this.intro = INTRO_SECONDS;
    this.invalidate?.();
  }

  /** Moves the opening turn forward. Returns whether another frame is needed. */
  advance(seconds: number): boolean {
    // The first frame can arrive late; without a limit the turn would jump.
    this.intro = Math.min(INTRO_SECONDS, this.intro + Math.min(seconds, 1 / 30));
    return this.intro < INTRO_SECONDS;
  }

  rotateBy(dx: number, dy: number) {
    const turn = new Quaternion().setFromAxisAngle(
      new Vector3(dy, dx, 0).normalize(),
      Math.hypot(dx, dy) * ROTATE_SPEED
    );
    this.rotation.premultiply(turn).normalize();
    this.invalidate?.();
  }

  zoomBy(factor: number) {
    this.zoom = MathUtils.clamp(this.zoom * factor, MIN_ZOOM, MAX_ZOOM);
    this.invalidate?.();
  }

  panBy(dx: number, dy: number) {
    this.pan.x += dx * this.worldPerPixel;
    this.pan.y -= dy * this.worldPerPixel;
    this.invalidate?.();
  }

  /** Writes the current view to the scene. `radius` is the size of the molecule. */
  apply(camera: PerspectiveCamera, model: Object3D, size: Size, radius: number) {
    const halfFov = MathUtils.degToRad(camera.fov / 2);
    const aspect = size.width / size.height;
    // Fit the whole molecule in the narrower screen direction.
    const halfAngle = Math.min(halfFov, Math.atan(Math.tan(halfFov) * aspect));
    const distance = (Math.max(radius, 1.5) * 1.1) / Math.sin(halfAngle) / this.zoom;

    camera.position.set(0, 0, distance);
    camera.near = Math.max(0.1, distance - radius * 4);
    camera.far = distance + radius * 4 + 10;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    const left = (1 - this.intro / INTRO_SECONDS) ** 3;
    model.quaternion
      .setFromAxisAngle(new Vector3(0, 1, 0), INTRO_ANGLE * left)
      .multiply(this.rotation);
    model.position.set(this.pan.x, this.pan.y, 0);
    model.updateMatrixWorld();

    this.worldPerPixel = (2 * distance * Math.tan(halfFov)) / size.height;
    this.scene = { camera, model, size };
  }

  /** Index of the front-most atom under a point of the view, or null. */
  pick(x: number, y: number, atoms: readonly Atom[]): number | null {
    if (!this.scene) return null;
    const { camera, model, size } = this.scene;

    const raycaster = new Raycaster();
    raycaster.setFromCamera(
      new Vector2((x / size.width) * 2 - 1, 1 - (y / size.height) * 2),
      camera
    );
    const ray = raycaster.ray.applyMatrix4(model.matrixWorld.clone().invert());

    let nearest: number | null = null;
    let nearestDistance = Infinity;
    atoms.forEach(({ position }, index) => {
      const hit = ray.intersectSphere(new Sphere(new Vector3(...position), PICK_RADIUS), new Vector3());
      const distance = hit ? hit.distanceTo(ray.origin) : Infinity;
      if (distance < nearestDistance) {
        nearest = index;
        nearestDistance = distance;
      }
    });
    return nearest;
  }
}
