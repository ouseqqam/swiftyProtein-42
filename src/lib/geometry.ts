import { Vector3 } from 'three';

import type { Ligand } from './ligand';

export const ATOM_RADIUS = 0.3;
const BOND_RADIUS = { 1: 0.1, 2: 0.07, 3: 0.05 } as const;
const BOND_GAP = { 1: 0, 2: 0.22, 3: 0.17 } as const;

/** Half of a bond line, coloured like the atom it touches. */
export type Stick = { start: Vector3; end: Vector3; radius: number; atom: number };

/** Distance from the centre to the outermost atom surface. */
export function moleculeRadius(ligand: Ligand): number {
  return Math.max(...ligand.atoms.map(({ position }) => Math.hypot(...position))) + ATOM_RADIUS;
}

/** Turns each bond into one, two or three parallel lines, each split at its middle. */
export function buildSticks(ligand: Ligand): Stick[] {
  const points = ligand.atoms.map(({ position }) => new Vector3(...position));
  const neighbours: number[][] = points.map(() => []);
  for (const { from, to } of ligand.bonds) {
    neighbours[from].push(to);
    neighbours[to].push(from);
  }

  return ligand.bonds.flatMap(({ from, to, order }) => {
    const a = points[from];
    const b = points[to];
    const direction = b.clone().sub(a).normalize();

    const side = new Vector3();
    if (order > 1) {
      // Spread the lines within the plane of the neighbouring atoms, so rings look flat.
      const candidates = [
        ...neighbours[from].filter((i) => i !== to).map((i) => points[i].clone().sub(a)),
        ...neighbours[to].filter((i) => i !== from).map((i) => points[i].clone().sub(b)),
        new Vector3(0, 0, 1),
        new Vector3(0, 1, 0),
      ];
      for (const candidate of candidates) {
        side.copy(candidate).addScaledVector(direction, -candidate.dot(direction));
        if (side.length() > 0.1) break;
      }
      side.normalize();
    }

    return Array.from({ length: order }, (_, line) => {
      const offset = side.clone().multiplyScalar((line - (order - 1) / 2) * BOND_GAP[order]);
      const start = a.clone().add(offset);
      const end = b.clone().add(offset);
      const middle = start.clone().lerp(end, 0.5);
      const radius = BOND_RADIUS[order];
      return [
        { start, end: middle, radius, atom: from },
        { start: middle, end, radius, atom: to },
      ];
    }).flat();
  });
}
