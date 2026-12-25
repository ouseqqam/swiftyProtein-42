import type { Vec3 } from './ligand';

const dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Eigenvectors of a symmetric 3x3 matrix, largest eigenvalue first (Jacobi method). */
function principalAxes(matrix: number[][]): number[][] {
  const m = matrix.map((row) => [...row]);
  const v = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  for (let sweep = 0; sweep < 30; sweep++) {
    for (const [p, q] of [
      [0, 1],
      [0, 2],
      [1, 2],
    ]) {
      if (Math.abs(m[p][q]) < 1e-10) continue;
      const angle = 0.5 * Math.atan2(2 * m[p][q], m[q][q] - m[p][p]);
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      for (let k = 0; k < 3; k++) {
        [m[k][p], m[k][q]] = [c * m[k][p] - s * m[k][q], s * m[k][p] + c * m[k][q]];
      }
      for (let k = 0; k < 3; k++) {
        [m[p][k], m[q][k]] = [c * m[p][k] - s * m[q][k], s * m[p][k] + c * m[q][k]];
        [v[k][p], v[k][q]] = [c * v[k][p] - s * v[k][q], s * v[k][p] + c * v[k][q]];
      }
    }
  }
  return [0, 1, 2]
    .sort((a, b) => m[b][b] - m[a][a])
    .map((column) => [v[0][column], v[1][column], v[2][column]]);
}

/**
 * Turns a molecule so that its broadest side faces the viewer, with its length from left to
 * right, and moves its middle to the origin. `weights` decides which atoms count for the turn.
 */
export function faceViewer(positions: readonly Vec3[], weights: readonly number[]): Vec3[] {
  const total = weights.reduce((sum, w) => sum + w, 0);
  const mean = [0, 1, 2].map(
    (axis) => positions.reduce((sum, p, i) => sum + p[axis] * weights[i], 0) / total
  );
  const spread = [0, 1, 2].map((a) =>
    [0, 1, 2].map((b) =>
      positions.reduce((sum, p, i) => sum + weights[i] * (p[a] - mean[a]) * (p[b] - mean[b]), 0)
    )
  );

  const [x, y] = principalAxes(spread);
  // The third axis follows from the other two, so the molecule is never mirrored.
  const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const turned = positions.map((p) => [dot(p, x), dot(p, y), dot(p, z)]);

  const middle = [0, 1, 2].map((axis) => {
    const values = turned.map((p) => p[axis]);
    return (Math.min(...values) + Math.max(...values)) / 2;
  });
  return turned.map((p): Vec3 => [p[0] - middle[0], p[1] - middle[1], p[2] - middle[2]]);
}
