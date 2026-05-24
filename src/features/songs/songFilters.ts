import Fuse from 'fuse.js';

import type { SongFilterCategory, SongWithBookmark } from './songTypes';

const normalizeForSearch = (input: string): string =>
  input.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

type FuseEntry = {
  song: SongWithBookmark;
  normalizedTitle: string;
  normalizedLyrics: string;
};

let cachedIndex: { songsRef: SongWithBookmark[]; fuse: Fuse<FuseEntry> } | null = null;

const getFuse = (songs: SongWithBookmark[]): Fuse<FuseEntry> => {
  if (cachedIndex && cachedIndex.songsRef === songs) return cachedIndex.fuse;

  const entries: FuseEntry[] = songs.map((song) => ({
    song,
    normalizedTitle: normalizeForSearch(song.title),
    normalizedLyrics: normalizeForSearch(song.lyrics),
  }));

  const fuse = new Fuse(entries, {
    keys: [
      { name: 'normalizedTitle', weight: 3 },
      { name: 'normalizedLyrics', weight: 1 },
    ],
    threshold: 0.35,
    ignoreLocation: true,
    minMatchCharLength: 2,
    isCaseSensitive: false,
    shouldSort: true,
  });

  cachedIndex = { songsRef: songs, fuse };
  return fuse;
};

const applyCategoryFilter = (
  songs: SongWithBookmark[],
  category: SongFilterCategory,
): SongWithBookmark[] =>
  songs.filter((song) => {
    if (category === 'kõik') return true;
    if (category === 'lemmikud') return song.bookmarked;
    if (category === 'akordidega') return song.chords;
    return song.category === category;
  });

export const filterSongs = (
  songs: SongWithBookmark[],
  search: string,
  category: SongFilterCategory,
): SongWithBookmark[] => {
  const normalizedSearch = normalizeForSearch(search.trim());

  if (!normalizedSearch) return applyCategoryFilter(songs, category);

  const fuse = getFuse(songs);
  const matchedSongs = fuse.search(normalizedSearch).map((result) => result.item.song);
  return applyCategoryFilter(matchedSongs, category);
};
