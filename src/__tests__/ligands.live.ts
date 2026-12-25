import palette from '../data/cpkColors.json';
import { ligands } from '../data/ligands';
import { ligandUrl, parseLigand } from '../lib/ligand';

const CONNECTIONS = 12;

test('every listed ligand can be downloaded and read', async () => {
  const queue = [...ligands];
  const problems: string[] = [];
  const uncoloured = new Set<string>();

  const work = async () => {
    for (let id = queue.pop(); id; id = queue.pop()) {
      try {
        const response = await fetch(ligandUrl(id), { signal: AbortSignal.timeout(15_000) });
        if (!response.ok) throw new Error(`status ${response.status}`);
        const { atoms, bonds, name, formula } = parseLigand(id, await response.text());
        if (!name || !formula) problems.push(`${id}: no name or formula`);
        if (atoms.length > 1 && bonds.length === 0) problems.push(`${id}: no bonds`);
        const places = new Set(atoms.map(({ position }) => position.join()));
        if (places.size !== atoms.length) problems.push(`${id}: atoms share a position`);
        atoms.filter(({ element }) => !(element in palette)).forEach((a) => uncoloured.add(a.element));
      } catch (error) {
        problems.push(`${id}: ${error instanceof Error ? error.message : error}`);
      }
    }
  };
  await Promise.all(Array.from({ length: CONNECTIONS }, work));

  expect(problems).toEqual([]);
  // "X" is the unknown atom, drawn with the fallback colour.
  expect([...uncoloured]).toEqual(['X']);
}, 180_000);
