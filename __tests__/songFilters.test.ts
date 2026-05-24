import { filterSongs } from '../src/features/songs/songFilters';
import type { SongWithBookmark } from '../src/features/songs/songTypes';

const songs: SongWithBookmark[] = [
  {
    title: 'Gaudeamus igitur',
    slug: 'gaudeamus-igitur',
    author: '',
    lyrics: 'Juvenes dum sumus',
    chords: true,
    category: 'ametlikud-laulud',
    bookmarked: true,
  },
  {
    title: 'Eesti hümn',
    slug: 'eesti-humn',
    author: '',
    lyrics: 'Mu isamaa',
    chords: false,
    category: 'hümnid',
    bookmarked: false,
  },
  {
    title: 'Püha öö',
    slug: 'puha-oo',
    author: '',
    lyrics: 'Vaikne öö',
    chords: false,
    category: 'jõulu--ja-kirikulaulud',
    bookmarked: true,
  },
];

describe('filterSongs', () => {
  it('searches title and lyrics case-insensitively', () => {
    expect(filterSongs(songs, 'ISAMAA', 'kõik').map((song) => song.slug)).toEqual(['eesti-humn']);
  });

  it('searches diacritic-insensitively (humn matches hümn)', () => {
    expect(filterSongs(songs, 'humn', 'kõik').map((song) => song.slug)).toEqual(['eesti-humn']);
  });

  it('matches songs whose title contains diacritics from an unaccented query', () => {
    expect(filterSongs(songs, 'puha', 'kõik').map((song) => song.slug)).toEqual(['puha-oo']);
  });

  it('still matches when the query itself contains diacritics', () => {
    expect(filterSongs(songs, 'Püha', 'kõik').map((song) => song.slug)).toEqual(['puha-oo']);
  });

  it('matches with a single-character typo (gaudeamos -> Gaudeamus)', () => {
    expect(filterSongs(songs, 'gaudeamos', 'kõik').map((song) => song.slug)).toContain(
      'gaudeamus-igitur',
    );
  });

  it('matches with missing diacritics and a typo combined (eesi humn)', () => {
    expect(filterSongs(songs, 'eesi humn', 'kõik').map((song) => song.slug)).toContain(
      'eesti-humn',
    );
  });

  it('returns no results for unrelated query', () => {
    expect(filterSongs(songs, 'xyzqwerty', 'kõik')).toEqual([]);
  });

  it('filters by normal song categories', () => {
    expect(filterSongs(songs, '', 'hümnid').map((song) => song.slug)).toEqual(['eesti-humn']);
  });

  it('filters bookmarked songs', () => {
    expect(filterSongs(songs, '', 'lemmikud').map((song) => song.slug)).toEqual([
      'gaudeamus-igitur',
      'puha-oo',
    ]);
  });

  it('filters songs with chords', () => {
    expect(filterSongs(songs, '', 'akordidega').map((song) => song.slug)).toEqual([
      'gaudeamus-igitur',
    ]);
  });
});
