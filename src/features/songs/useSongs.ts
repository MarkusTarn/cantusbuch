import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
  const contextValue = useContext(SongContext);
  if (!contextValue) {
    throw new Error('useSongs must be used inside SongProvider.');
  }

  return contextValue;
};

const SongContext = createContext<UseSongsResult | null>(null);

export const SongProvider = ({ children }: PropsWithChildren) => {
  const [favourites, setFavourites] = useState<string[]>([]);

  const writeFavouritesToStorage = useCallback(
    async (newFavourites: string[]) => {
      await AsyncStorage.setItem(BOOKMARKED_STORAGE_KEY, JSON.stringify(newFavourites));
      setFavourites(newFavourites);
    },
    [],
  );

  useEffect(() => {
    let isMounted = true;

    const readFavouritesFromStorage = async () => {
      const storedFavourites = await AsyncStorage.getItem(BOOKMARKED_STORAGE_KEY);
      const parsedFavourites = parseFavouriteSlugs(storedFavourites);
      const nextFavourites = parsedFavourites ?? getDefaultFavouriteSlugs();

      if (!parsedFavourites) {
        await AsyncStorage.setItem(BOOKMARKED_STORAGE_KEY, JSON.stringify(nextFavourites));
      }

      if (isMounted) {
        setFavourites(nextFavourites);
      }
    };

    readFavouritesFromStorage();

    return () => {
      isMounted = false;
    };
  }, []);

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

  const contextValue = useMemo<UseSongsResult>(
    () => ({ songs, getSongData, toggleFavourite }),
    [getSongData, songs, toggleFavourite],
  );

  return createElement(SongContext.Provider, { value: contextValue }, children);
};

export default useSongs;
