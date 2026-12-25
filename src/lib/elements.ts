import palette from '../data/cpkColors.json';

export type ColorScheme = 'jmol' | 'rasmol';

/** Used for elements outside the table, such as "X" (unknown atom). */
const FALLBACK = 'FF1493';

const table: Record<string, { jmol?: string; rasmol?: string } | undefined> = palette;

export function elementColor(element: string, scheme: ColorScheme): string {
  return `#${table[element]?.[scheme] || FALLBACK}`;
}

/** Elements as told apart in the flat drawings. L is a halogen, M a metal, X anything else. */
export type ElementGroup = 'C' | 'H' | 'N' | 'O' | 'S' | 'P' | 'L' | 'M' | 'X';

const GROUPS: Record<string, ElementGroup> = {
  C: 'C', H: 'H', D: 'H', N: 'N', O: 'O', S: 'S', P: 'P',
  F: 'L', Cl: 'L', Br: 'L', I: 'L',
  B: 'X', Si: 'X', As: 'X', Se: 'X', Te: 'X', Xe: 'X', X: 'X',
};

export const elementGroup = (element: string): ElementGroup => GROUPS[element] ?? 'M';

const NAMES: Record<string, string> = {
  H: 'Hydrogen', D: 'Deuterium', Li: 'Lithium', Be: 'Beryllium', B: 'Boron', C: 'Carbon',
  N: 'Nitrogen', O: 'Oxygen', F: 'Fluorine', Na: 'Sodium', Mg: 'Magnesium', Al: 'Aluminium',
  Si: 'Silicon', P: 'Phosphorus', S: 'Sulfur', Cl: 'Chlorine', K: 'Potassium', Ca: 'Calcium',
  V: 'Vanadium', Cr: 'Chromium', Mn: 'Manganese', Fe: 'Iron', Co: 'Cobalt', Ni: 'Nickel',
  Cu: 'Copper', Zn: 'Zinc', Ga: 'Gallium', As: 'Arsenic', Se: 'Selenium', Br: 'Bromine',
  Rb: 'Rubidium', Sr: 'Strontium', Y: 'Yttrium', Mo: 'Molybdenum', Ru: 'Ruthenium',
  Rh: 'Rhodium', Pd: 'Palladium', Ag: 'Silver', Cd: 'Cadmium', Sn: 'Tin', Sb: 'Antimony',
  Te: 'Tellurium', I: 'Iodine', Xe: 'Xenon', Cs: 'Caesium', Ba: 'Barium', La: 'Lanthanum',
  Sm: 'Samarium', Eu: 'Europium', Gd: 'Gadolinium', Tb: 'Terbium', Ho: 'Holmium',
  Yb: 'Ytterbium', Lu: 'Lutetium', W: 'Tungsten', Re: 'Rhenium', Os: 'Osmium', Ir: 'Iridium',
  Pt: 'Platinum', Au: 'Gold', Hg: 'Mercury', Tl: 'Thallium', Pb: 'Lead', Bi: 'Bismuth',
  U: 'Uranium', X: 'Unknown element',
};

export const elementName = (element: string): string => NAMES[element] ?? element;
