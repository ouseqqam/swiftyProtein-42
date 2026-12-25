import { parseCif, type CifRow } from './cif';

export type Vec3 = readonly [x: number, y: number, z: number];

export type Atom = {
  /** Name within the ligand, e.g. "C12". */
  name: string;
  /** Element symbol in standard case, e.g. "Cl". */
  element: string;
  position: Vec3;
};

export type Bond = {
  /** Indexes into `Ligand.atoms`. */
  from: number;
  to: number;
  order: 1 | 2 | 3;
};

export type Ligand = {
  id: string;
  name: string;
  formula: string;
  atoms: Atom[];
  bonds: Bond[];
};

const IDEAL = ['pdbx_model_Cartn_x_ideal', 'pdbx_model_Cartn_y_ideal', 'pdbx_model_Cartn_z_ideal'];
const MODEL = ['model_Cartn_x', 'model_Cartn_y', 'model_Cartn_z'];
const BOND_ORDERS: Record<string, Bond['order']> = { DOUB: 2, TRIP: 3 };
const TIMEOUT_MS = 15_000;

const known = (value: string | undefined) => (value && value !== '?' && value !== '.' ? value : '');

/** Returns null unless every atom has a position. */
function readPositions(rows: CifRow[], keys: string[]): Vec3[] | null {
  const positions = rows.map((row) => keys.map((key) => parseFloat(row[key])));
  return positions.every((p) => p.every(Number.isFinite)) ? (positions as unknown as Vec3[]) : null;
}

/** Moves the molecule so that it rotates around the centre of its bounding box. */
function centre(positions: Vec3[]): Vec3[] {
  const middle = [0, 1, 2].map((axis) => {
    const values = positions.map((p) => p[axis]);
    return (Math.min(...values) + Math.max(...values)) / 2;
  });
  return positions.map(([x, y, z]) => [x - middle[0], y - middle[1], z - middle[2]]);
}

export function parseLigand(id: string, source: string): Ligand {
  const cif = parseCif(source);
  const info = cif.chem_comp?.[0] ?? {};
  const rows = cif.chem_comp_atom ?? [];
  if (rows.length === 0) throw new Error(`Ligand ${id} has no atoms`);

  // A few ligands have no idealised coordinates; those from a real structure still work.
  const positions = readPositions(rows, IDEAL) ?? readPositions(rows, MODEL);
  if (!positions) throw new Error(`Ligand ${id} has no complete coordinates`);

  const centred = centre(positions);
  const atoms = rows.map((row, i): Atom => {
    const symbol = row.type_symbol;
    return {
      name: row.atom_id,
      element: symbol[0].toUpperCase() + symbol.slice(1).toLowerCase(),
      position: centred[i],
    };
  });

  const indexes = new Map(atoms.map((atom, i) => [atom.name, i]));
  const bonds = (cif.chem_comp_bond ?? []).flatMap((row): Bond[] => {
    const from = indexes.get(row.atom_id_1);
    const to = indexes.get(row.atom_id_2);
    if (from === undefined || to === undefined) return [];
    return [{ from, to, order: BOND_ORDERS[row.value_order?.toUpperCase()] ?? 1 }];
  });

  return { id, name: known(info.name), formula: known(info.formula), atoms, bonds };
}

export const ligandUrl = (id: string) =>
  `https://files.rcsb.org/ligands/download/${encodeURIComponent(id)}.cif`;

const cache = new Map<string, Ligand>();

/** Downloads a ligand. Results are kept in memory until the app closes. */
export async function fetchLigand(id: string, signal?: AbortSignal): Promise<Ligand> {
  const cached = cache.get(id);
  if (cached) return cached;

  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, TIMEOUT_MS);
  if (signal?.aborted) abort();
  signal?.addEventListener('abort', abort);

  try {
    const response = await fetch(ligandUrl(id), { signal: controller.signal });
    if (!response.ok) throw new Error(`RCSB answered with status ${response.status}`);
    const ligand = parseLigand(id, await response.text());
    cache.set(id, ligand);
    return ligand;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}
