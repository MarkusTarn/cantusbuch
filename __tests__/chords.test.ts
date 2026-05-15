import {
  getFormattedLyricsKey,
  isChordLine,
  normalizeTransposeSteps,
  transposeChord,
  transposeChordSheet,
} from '../src/features/songs/chords';

describe('chord utilities', () => {
  it('detects chord-only lines without treating uppercase lyrics as chords', () => {
    expect(isChordLine('C         F     G7')).toBe(true);
    expect(isChordLine('C/E F#m7 Bb')).toBe(true);
    expect(isChordLine('Aasta siis oli kuuskümmend viis')).toBe(false);
    expect(isChordLine('EI OLE ÜKSI')).toBe(false);
  });

  it('transposes chord roots and bass notes', () => {
    expect(transposeChord('C', 2, 'C')).toBe('D');
    expect(transposeChord('Am', 2, 'C')).toBe('Bm');
    expect(transposeChord('C/E', 2, 'C')).toBe('D/F#');
    expect(transposeChord('Bb', 2, 'F')).toBe('C');
  });

  it('transposes only detected chord lines in a song sheet', () => {
    const lyrics = ['C       F', 'Gaudeamus igitur', 'G7      C/E'].join('\n');

    expect(transposeChordSheet(lyrics, 2, 'C')).toBe(
      ['D       G', 'Gaudeamus igitur', 'A7      D/F#'].join('\n'),
    );
  });

  it('reads source key metadata from formatted lyrics', () => {
    expect(getFormattedLyricsKey('<pre id="transp" data-key="C">C</pre>')).toBe('C');
    expect(getFormattedLyricsKey('<pre>C</pre>')).toBeUndefined();
  });

  it('normalizes transposition steps to a single octave range', () => {
    expect(normalizeTransposeSteps(7)).toBe(-5);
    expect(normalizeTransposeSteps(-7)).toBe(5);
    expect(normalizeTransposeSteps(14)).toBe(2);
  });
});
