import type { SongFilterCategory } from './songTypes';

export type SongCategoryOption = {
  label: string;
  value: SongFilterCategory;
};

export const songCategories: SongCategoryOption[] = [
  { label: 'Kõik laulud', value: 'kõik' },
  { label: 'Ametlikud laulud', value: 'ametlikud-laulud' },
  { label: 'Hümnid', value: 'hümnid' },
  { label: 'Eestikeelsed laulud', value: 'eestikeelsed-laulud' },
  { label: 'Võõrkeelsed laulud', value: 'võõrkeelsed-laulud' },
  { label: 'Jõulu- ja kirikulaulud', value: 'jõulu--ja-kirikulaulud' },
  { label: 'Akordidega', value: 'akordidega' },
  { label: 'Lemmikud', value: 'lemmikud' },
];
