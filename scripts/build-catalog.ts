/**
 * Writes src/data/catalog.json: the name, formula and flat drawing of every ligand in
 * src/data/ligands.ts. Run `npm run build:catalog` after changing that list.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { CatalogEntry } from '../src/data/catalog';
import { ligands } from '../src/data/ligands';
import { elementGroup } from '../src/lib/elements';
import { ligandUrl, parseLigand } from '../src/lib/ligand';
import { readableFormula, readableName } from '../src/lib/text';

const CONNECTIONS = 12;

async function build(id: string): Promise<CatalogEntry> {
  const response = await fetch(ligandUrl(id), { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${id}: status ${response.status}`);
  const { name, formula, atoms, bonds } = parseLigand(id, await response.text());

  // Like in textbooks, hydrogen is left out unless there is nothing else.
  const heavy = atoms.flatMap(({ element }, i) => (element === 'H' || element === 'D' ? [] : [i]));
  const drawn = heavy.length > 0 ? heavy : atoms.map((_, i) => i);
  const place = new Map(drawn.map((atom, i) => [atom, i]));

  return {
    id,
    name: readableName(name),
    formula: readableFormula(formula),
    groups: drawn.map((i) => elementGroup(atoms[i].element)).join(''),
    // Tenths of an ångström; screens count y downwards.
    points: drawn.flatMap((i) => [
      Math.round(atoms[i].position[0] * 10),
      Math.round(-atoms[i].position[1] * 10),
    ]),
    bonds: bonds.flatMap(({ from, to }) => {
      const a = place.get(from);
      const b = place.get(to);
      return a === undefined || b === undefined ? [] : [a, b];
    }),
  };
}

async function main() {
  const entries: CatalogEntry[] = new Array(ligands.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: CONNECTIONS }, async () => {
      while (next < ligands.length) {
        const index = next++;
        entries[index] = await build(ligands[index]);
      }
    })
  );
  const file = join(__dirname, '../src/data/catalog.json');
  writeFileSync(file, `[\n${entries.map((entry) => JSON.stringify(entry)).join(',\n')}\n]\n`);
  console.log(`Wrote ${entries.length} ligands`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
