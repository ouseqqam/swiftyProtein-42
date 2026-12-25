import { memo, useMemo } from 'react';
import Svg, { Path } from 'react-native-svg';

import type { CatalogEntry, ElementGroup } from '../data/catalog';
import { colors } from '../theme';

/** Carbon has no dot, as in textbook drawings: it sits where the lines meet. */
const GROUP_COLORS: Record<Exclude<ElementGroup, 'C'>, string> = {
  H: '#9aa9c4',
  N: '#3b6fe0',
  O: '#e2453f',
  S: '#dba800',
  P: '#ee7d1b',
  L: '#25a065',
  M: '#7d5bd0',
  X: '#7987a3',
};

type Props = {
  entry: CatalogEntry;
  width: number;
  height: number;
  /** Colour of the bonds. */
  line?: string;
  /** Draws everything, atoms included, in the bond colour. */
  plain?: boolean;
  /** Thickness of a bond on screen. */
  weight?: number;
};

const dot = (x: number, y: number, r: number) =>
  `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

/** Fits the molecule in the given box. Everything of one colour is a single path. */
function buildPaths({ points, bonds, groups }: CatalogEntry, width: number, height: number, weight: number) {
  const xs = points.filter((_, i) => i % 2 === 0);
  const ys = points.filter((_, i) => i % 2 === 1);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const radius = weight * 2;
  const scale = Math.min(
    (width - radius * 2) / Math.max(right - left, 1),
    (height - radius * 2) / Math.max(bottom - top, 1),
    // Without a limit, a molecule of three atoms would look like a giant.
    weight * 0.95
  );
  const px = xs.map((x) => width / 2 + (x - (left + right) / 2) * scale);
  const py = ys.map((y) => height / 2 + (y - (top + bottom) / 2) * scale);

  let lines = '';
  for (let i = 0; i < bonds.length; i += 2) {
    const [a, b] = [bonds[i], bonds[i + 1]];
    lines += `M${px[a].toFixed(1)} ${py[a].toFixed(1)}L${px[b].toFixed(1)} ${py[b].toFixed(1)}`;
  }

  const lone = groups.length === 1;
  const size = lone ? radius * 3 : Math.min(radius, Math.max(weight * 1.1, scale * 4.5));
  const dots: Partial<Record<ElementGroup, string>> = {};
  [...groups].forEach((letter, i) => {
    const group = letter as ElementGroup;
    if (group === 'C' && !lone) return;
    dots[group] = (dots[group] ?? '') + dot(px[i], py[i], Number(size.toFixed(1)));
  });
  return { lines, dots: Object.entries(dots) as [ElementGroup, string][] };
}

function MoleculeDrawing({
  entry,
  width,
  height,
  line = colors.ink,
  plain = false,
  weight = 2,
}: Props) {
  const { lines, dots } = useMemo(
    () => buildPaths(entry, width, height, weight),
    [entry, width, height, weight]
  );
  return (
    <Svg height={height} width={width}>
      <Path d={lines} fill="none" stroke={line} strokeLinecap="round" strokeWidth={weight} />
      {dots.map(([group, path]) => (
        <Path key={group} d={path} fill={plain || group === 'C' ? line : GROUP_COLORS[group]} />
      ))}
    </Svg>
  );
}

export default memo(MoleculeDrawing);
