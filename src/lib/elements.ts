import palette from '../data/cpkColors.json';

export type ColorScheme = 'jmol' | 'rasmol';

/** Used for elements outside the table, such as "X" (unknown atom). */
const FALLBACK = 'FF1493';

const table: Record<string, { jmol?: string; rasmol?: string } | undefined> = palette;

export function elementColor(element: string, scheme: ColorScheme): string {
  return `#${table[element]?.[scheme] || FALLBACK}`;
}
