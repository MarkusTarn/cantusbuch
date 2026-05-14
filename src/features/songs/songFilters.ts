import type { SongFilterCategory, SongWithBookmark } from './songTypes';

export const filterSongs = (
  songs: SongWithBookmark[],
  search: string,
  category: SongFilterCategory,
): SongWithBookmark[] => {
  const normalizedSearch = search.trim().toLowerCase();

  return songs
    .filter((song) => {
      if (!normalizedSearch) return true;

      return (
        song.title.toLowerCase().includes(normalizedSearch) ||
        song.lyrics.toLowerCase().includes(normalizedSearch)
      );
    })
    .filter((song) => {
      if (category === 'kõik') return true;
      if (category === 'lemmikud') return song.bookmarked;
      if (category === 'akordidega') return song.chords;

      return song.category === category;
    });
};
