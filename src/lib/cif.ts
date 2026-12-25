/** One row of a CIF category, keyed by item name (e.g. `atom_id`). */
export type CifRow = Record<string, string>;
export type CifData = Record<string, CifRow[]>;

type Token = { text: string; quoted: boolean };

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  const lines = source.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // A line starting with ";" opens a text block that runs to the next such line.
    if (line.startsWith(';')) {
      const block = [line.slice(1)];
      while (++i < lines.length && !lines[i].startsWith(';')) block.push(lines[i]);
      tokens.push({ text: block.join('\n').trim(), quoted: true });
      continue;
    }

    // A quote only closes when followed by whitespace, so "O5'" and 'a'b' stay whole.
    const pattern = /'(.*?)'(?=\s|$)|"(.*?)"(?=\s|$)|(\S+)/g;
    for (let match = pattern.exec(line); match; match = pattern.exec(line)) {
      const bare = match[3];
      if (bare === undefined) {
        tokens.push({ text: match[1] ?? match[2], quoted: true });
      } else if (bare.startsWith('#')) {
        break;
      } else {
        tokens.push({ text: bare, quoted: false });
      }
    }
  }
  return tokens;
}

const isTag = (token?: Token) => !!token && !token.quoted && token.text.startsWith('_');
const isKeyword = (token: Token) => !token.quoted && /^(loop_|data_.*)$/i.test(token.text);

function splitTag(tag: string): [category: string, item: string] {
  const dot = tag.indexOf('.');
  return dot < 0 ? [tag.slice(1), ''] : [tag.slice(1, dot), tag.slice(dot + 1)];
}

/** Parses the subset of CIF used by the PDB chemical component files. */
export function parseCif(source: string): CifData {
  const tokens = tokenize(source);
  const data: CifData = {};
  let i = 0;

  while (i < tokens.length) {
    const token = tokens[i];

    if (!token.quoted && token.text.toLowerCase() === 'loop_') {
      i++;
      const tags: [string, string][] = [];
      while (isTag(tokens[i])) tags.push(splitTag(tokens[i++].text));
      if (tags.length === 0) continue;

      const rows = (data[tags[0][0]] ??= []);
      while (i < tokens.length && !isTag(tokens[i]) && !isKeyword(tokens[i])) {
        const row: CifRow = {};
        for (const [, item] of tags) row[item] = tokens[i++]?.text ?? '?';
        rows.push(row);
      }
    } else if (isTag(token)) {
      const [category, item] = splitTag(token.text);
      const rows = (data[category] ??= [{}]);
      rows[0][item] = tokens[i + 1]?.text ?? '?';
      i += 2;
    } else {
      i++;
    }
  }
  return data;
}
