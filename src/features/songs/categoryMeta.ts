import type { SongCategory } from './songTypes';

export type CategoryMeta = {
  label: string;
};

const CATEGORY_META: Record<SongCategory, CategoryMeta> = {
  'ametlikud-laulud': { label: 'Ametlikud laulud' },
  'hümnid': { label: 'Hümnid' },
  'eestikeelsed-laulud': { label: 'Eestikeelsed laulud' },
  'võõrkeelsed-laulud': { label: 'Võõrkeelsed laulud' },
  'jõulu--ja-kirikulaulud': { label: 'Jõulu- ja kirikulaulud' },
};

export const getCategoryMeta = (category: SongCategory): CategoryMeta => CATEGORY_META[category];

export const CATEGORY_ORDER: SongCategory[] = [
  'ametlikud-laulud',
  'hümnid',
  'eestikeelsed-laulud',
  'võõrkeelsed-laulud',
  'jõulu--ja-kirikulaulud',
];
