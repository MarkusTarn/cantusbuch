export type SongCategory =
  | 'ametlikud-laulud'
  | 'hümnid'
  | 'eestikeelsed-laulud'
  | 'võõrkeelsed-laulud'
  | 'jõulu--ja-kirikulaulud';

export type SongFilterCategory = SongCategory | 'kõik' | 'lemmikud' | 'akordidega';

export type Song = {
  title: string;
  slug: string;
  author?: string;
  lyrics: string;
  formatedLyrics?: string;
  chords: boolean;
  category: SongCategory;
  bookmarked?: boolean;
};

export type SongWithBookmark = Song & {
  bookmarked: boolean;
};

export type UseSongsResult = {
  songs: SongWithBookmark[];
  getSongData: (songSlug: string) => SongWithBookmark | undefined;
  toggleFavourite: (songSlug: string) => Promise<void>;
};
