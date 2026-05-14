import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAsyncStorage } from '@react-native-async-storage/async-storage';

import songData from '../../../assets/songs.json';
import type { Song, SongWithBookmark, UseSongsResult } from './songTypes';

export const BOOKMARKED_STORAGE_KEY = '@bookmarked';

const baseSongs = songData as Song[];

const getDefaultFavouriteSlugs = () =>
  baseSongs.filter(({ category }) => category === 'ametlikud-laulud').map(({ slug }) => slug);

const parseFavouriteSlugs = (storedFavourites: string | null): string[] | null => {
  if (!storedFavourites) return null;

  try {
    const parsed = JSON.parse(storedFavourites);
    return Array.isArray(parsed) ? parsed.filter((value) => typeof value === 'string') : null;
  } catch {
    return null;
  }
};

const useSongs = (): UseSongsResult => {
  const [favourites, setFavourites] = useState<string[]>([]);
  const { getItem, setItem } = useAsyncStorage(BOOKMARKED_STORAGE_KEY);

  const writeFavouritesToStorage = useCallback(
    async (newFavourites: string[]) => {
      await setItem(JSON.stringify(newFavourites));
      setFavourites(newFavourites);
    },
    [setItem],
  );

  useEffect(() => {
    let isMounted = true;

    const readFavouritesFromStorage = async () => {
      const storedFavourites = await getItem();
      const parsedFavourites = parseFavouriteSlugs(storedFavourites);
      const nextFavourites = parsedFavourites ?? getDefaultFavouriteSlugs();

      if (!parsedFavourites) {
        await setItem(JSON.stringify(nextFavourites));
      }

      if (isMounted) {
        setFavourites(nextFavourites);
      }
    };

    readFavouritesFromStorage();

    return () => {
      isMounted = false;
    };
  }, [getItem, setItem]);

  const songs = useMemo<SongWithBookmark[]>(
    () =>
      baseSongs.map((song) => ({
        ...song,
        bookmarked: favourites.includes(song.slug),
      })),
    [favourites],
  );

  const getSongData = useCallback(
    (songSlug: string) => songs.find(({ slug }) => slug === songSlug),
    [songs],
  );

  const toggleFavourite = useCallback(
    async (songSlug: string) => {
      if (favourites.includes(songSlug)) {
        await writeFavouritesToStorage(favourites.filter((slug) => slug !== songSlug));
        return;
      }

      await writeFavouritesToStorage([...favourites, songSlug]);
    },
    [favourites, writeFavouritesToStorage],
  );

  return { songs, getSongData, toggleFavourite };
};

export default useSongs;
