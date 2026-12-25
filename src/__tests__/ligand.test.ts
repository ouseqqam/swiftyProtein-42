import { catalog, searchCatalog } from '../data/catalog';
import { ligands } from '../data/ligands';
import { parseCif } from '../lib/cif';
import { elementColor } from '../lib/elements';
import { fetchLigand, parseLigand } from '../lib/ligand';
import { readableFormula, readableName } from '../lib/text';
import { readFixture } from './fixtures';

describe('parseCif', () => {
  it('reads quotes, text blocks, comments and tables', () => {
    const data = parseCif(
      ['data_X', '_a.x 1 # note', "_a.y 'two words'", '_a.z', ';line 1', 'line 2', ';', '#']
        .concat(['loop_', '_b.id', '_b.name', `1 "O5'"`, '2 _c', "3 '_d'", '_e.f ?'])
        .join('\r\n')
        .replace('2 _c', '2 "_c"')
    );
    expect(data.a).toEqual([{ x: '1', y: 'two words', z: 'line 1\nline 2' }]);
    expect(data.b.map((row) => row.name)).toEqual(["O5'", '_c', '_d']);
    expect(data.e).toEqual([{ f: '?' }]);
  });
});

describe('parseLigand', () => {
  it('reads atoms, bonds and bond orders', () => {
    const atp = parseLigand('ATP', readFixture('ATP'));
    expect(atp.name).toBe("ADENOSINE-5'-TRIPHOSPHATE");
    expect(atp.formula).toBe('C10 H16 N5 O13 P3');
    expect(atp.atoms).toHaveLength(47);
    expect(atp.bonds).toHaveLength(49);

    const first = atp.bonds[0];
    expect([atp.atoms[first.from].name, atp.atoms[first.to].name, first.order]).toEqual([
      'PG',
      'O1G',
      2,
    ]);
    expect(atp.atoms.some(({ name }) => name === "O5'")).toBe(true);
  });

  it('uses the model coordinates when the ideal ones are missing', () => {
    const { atoms } = parseLigand('BCR', readFixture('BCR'));
    expect(atoms).toHaveLength(96);
    expect(new Set(atoms.map(({ position }) => position.join())).size).toBe(96);
    const xs = atoms.map(({ position }) => position[0]);
    expect(Math.min(...xs) + Math.max(...xs)).toBeCloseTo(0);
  });

  it('reads a single atom without bonds', () => {
    const zinc = parseLigand('ZN', readFixture('ZN'));
    expect(zinc.atoms).toEqual([{ name: 'ZN', element: 'Zn', position: [0, 0, 0] }]);
    expect(zinc.bonds).toEqual([]);
  });

  it('rejects a file without atoms', () => {
    expect(() => parseLigand('UNL', 'data_UNL')).toThrow('no atoms');
  });
});

describe('fetchLigand', () => {
  const realFetch = global.fetch;
  afterEach(() => {
    global.fetch = realFetch;
  });

  it('fails on an error status, then downloads once and reuses the result', async () => {
    const mock = jest.fn().mockResolvedValueOnce({ ok: false, status: 404 });
    global.fetch = mock;
    await expect(fetchLigand('ATP')).rejects.toThrow('404');

    mock.mockResolvedValue({ ok: true, text: async () => readFixture('ATP') });
    const first = await fetchLigand('ATP');
    expect(await fetchLigand('ATP')).toBe(first);
    expect(mock).toHaveBeenCalledTimes(2);
    expect(mock.mock.calls[1][0]).toBe('https://files.rcsb.org/ligands/download/ATP.cif');
  });
});

it('has a colour for every element, known or not', () => {
  expect(elementColor('C', 'jmol')).toBe('#909090');
  expect(elementColor('Cl', 'rasmol')).toMatch(/^#[0-9A-F]{6}$/i);
  expect(elementColor('X', 'jmol')).toBe('#FF1493');
});

it('writes names and formulas for people', () => {
  expect(readableName("ADENOSINE-5'-TRIPHOSPHATE")).toBe("Adenosine-5'-triphosphate");
  expect(readableName('N-(2S)-BUTYL ACID')).toBe('N-(2S)-Butyl acid');
  expect(readableName('PROTOPORPHYRIN IX CONTAINING FE')).toBe('Protoporphyrin IX containing Fe');
  expect(readableName('hexylbenzene')).toBe('hexylbenzene');
  expect(readableFormula('C10 H16 N5 O13 P3')).toBe('C₁₀H₁₆N₅O₁₃P₃');
});

it('has a drawing for every ligand', () => {
  expect(catalog.map(({ id }) => id)).toEqual(ligands);
  for (const { groups, points, bonds } of catalog) {
    expect(points).toHaveLength(groups.length * 2);
    expect(Math.max(-1, ...bonds)).toBeLessThan(groups.length);
  }
});

it('finds codes before names', () => {
  const results = searchCatalog('atp').map(({ id }) => id);
  expect(results[0]).toBe('ATP');
  expect(searchCatalog('zinc').map(({ id }) => id)).toContain('ZN');
  expect(searchCatalog(' ')).toBe(catalog);
});

it('lists each ligand once and leaves out UNL', () => {
  expect(ligands).toHaveLength(1242);
  expect(new Set(ligands).size).toBe(1242);
  expect(ligands).not.toContain('UNL');
});
