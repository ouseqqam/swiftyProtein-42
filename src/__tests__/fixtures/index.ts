import { readFileSync } from 'fs';
import { join } from 'path';

/** Real files from files.rcsb.org. */
export const readFixture = (id: string) => readFileSync(join(__dirname, `${id}.cif`), 'utf8');
