const ACRONYMS = new Set(
  'NAD NADH NADP NADPH FAD FADH FMN AMP ADP ATP GMP GDP GTP CMP CDP CTP UMP UDP UTP TMP TDP TTP DNA RNA'.split(' ')
);
const METALS = new Set(['FE', 'ZN', 'MG', 'CU', 'MN', 'NI']);
const SHORT_WORDS = new Set(['OF', 'OR', 'AN', 'TO', 'IN', 'DI', 'YL', 'EN', 'YN', 'OL']);

/**
 * The PDB writes most names in capitals. This lowers whole words, but leaves short groups
 * alone, because in "N-(2S)-..." the case of a letter carries meaning.
 */
export function readableName(raw: string): string {
  const name = raw.replace(/\s+/g, ' ');
  if (/[a-z]/.test(name)) return name;
  const lowered = name.replace(/[A-Z]+/g, (word) => {
    if (ACRONYMS.has(word) || /^[IVX]+$/.test(word)) return word;
    if (METALS.has(word)) return word[0] + word[1].toLowerCase();
    return word.length > 2 || SHORT_WORDS.has(word) ? word.toLowerCase() : word;
  });
  return lowered.replace(/[a-z]{3,}/, (word) => word[0].toUpperCase() + word.slice(1));
}

/** "C10 H16 N5" becomes "C₁₀H₁₆N₅". */
export function readableFormula(formula: string): string {
  return formula
    .split(' ')
    .map((part) =>
      /^[A-Z][a-z]?\d+$/.test(part)
        ? part.replace(/\d/g, (digit) => String.fromCharCode(0x2080 + Number(digit)))
        : part
    )
    .join('');
}
