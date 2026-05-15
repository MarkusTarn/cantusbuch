const CHORD_ROOT_PATTERN = '[A-G](?:#|b)?';
const CHORD_SUFFIX_PATTERN =
  '(?:(?:maj|min|dim|aug|sus|add|m|M)|[0-9]|[#b]|\\+|-|°|ø|\\([^)]*\\))*';
const CHORD_TOKEN_PATTERN = `${CHORD_ROOT_PATTERN}${CHORD_SUFFIX_PATTERN}(?:/${CHORD_ROOT_PATTERN})?`;
const chordTokenRegex = new RegExp(`^${CHORD_TOKEN_PATTERN}$`);

const noteChroma: Record<string, number> = {
  C: 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
};
const sharpNotes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const flatNotes = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const flatKeys = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb']);

export const normalizeTransposeSteps = (steps: number) => {
  if (steps === 0) return 0;

  const normalized = steps % 12;
  if (normalized > 6) return normalized - 12;
  if (normalized < -6) return normalized + 12;

  return normalized;
};

export const isChordToken = (value: string) => chordTokenRegex.test(value);

export const isChordLine = (line: string) => {
  const tokens = line.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return false;

  return tokens.every(isChordToken);
};

const prefersFlats = (root: string, originalKey?: string) =>
  root.includes('b') || Boolean(originalKey && flatKeys.has(originalKey));

const transposeRoot = (root: string, steps: number, originalKey?: string) => {
  const chroma = noteChroma[root];
  if (chroma === undefined) return root;

  const transposedChroma = (chroma + steps + 120) % 12;
  const scale = prefersFlats(root, originalKey) ? flatNotes : sharpNotes;

  return scale[transposedChroma];
};

export const transposeChord = (chord: string, steps: number, originalKey?: string) => {
  if (steps === 0) return chord;

  const match = chord.match(/^([A-G](?:#|b)?)(.*?)(?:\/([A-G](?:#|b)?))?$/);
  if (!match) return chord;

  const [, root, suffix, bass] = match;
  const transposedRoot = transposeRoot(root, steps, originalKey);
  const transposedBass = bass ? `/${transposeRoot(bass, steps, originalKey)}` : '';

  return `${transposedRoot}${suffix}${transposedBass}`;
};

export const transposeChordLine = (line: string, steps: number, originalKey?: string) => {
  if (!isChordLine(line)) return line;

  return line.replace(/\S+/g, (token) => {
    const transposed = transposeChord(token, steps, originalKey);
    return transposed.length < token.length ? transposed.padEnd(token.length, ' ') : transposed;
  });
};

export const transposeChordSheet = (lyrics: string, steps: number, originalKey?: string) => {
  const normalizedSteps = normalizeTransposeSteps(steps);
  if (normalizedSteps === 0) return lyrics;

  return lyrics
    .split('\n')
    .map((line) => transposeChordLine(line, normalizedSteps, originalKey))
    .join('\n');
};

export const getFormattedLyricsKey = (formattedLyrics?: string) => {
  if (!formattedLyrics) return undefined;

  return formattedLyrics.match(/data-key="([^"]+)"/)?.[1];
};
