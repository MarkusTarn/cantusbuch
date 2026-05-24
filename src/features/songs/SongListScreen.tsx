import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import * as SplashScreen from 'expo-splash-screen';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import EmptyState from '../../components/EmptyState';
import FilterChip from '../../components/FilterChip';
import GlassSurface from '../../components/GlassSurface';
import ActiveBroadcastList from '../broadcasts/ActiveBroadcastList';
import type { RootStackParamList } from '../../navigation/types';
import { palette, radii, spacing, typography } from '../../theme/tokens';
import { CATEGORY_ORDER, getCategoryMeta } from './categoryMeta';
import { filterSongs } from './songFilters';
import SongRow from './SongRow';
import type { SongCategory, SongFilterCategory, SongWithBookmark } from './songTypes';
import useSongs from './useSongs';

type SongListScreenProps = NativeStackScreenProps<RootStackParamList, 'Cantusbuch'>;

type FilterOption = {
  value: SongFilterCategory;
  label: string;
  icon?: string;
};

const FILTERS: FilterOption[] = [
  { value: 'kõik', label: 'Kõik' },
  { value: 'lemmikud', label: 'Lemmikud', icon: 'heart' },
  { value: 'akordidega', label: 'Akordidega', icon: 'guitar-acoustic' },
  { value: 'ametlikud-laulud', label: 'Ametlikud' },
  { value: 'hümnid', label: 'Hümnid' },
  { value: 'eestikeelsed-laulud', label: 'Eestikeelsed' },
  { value: 'võõrkeelsed-laulud', label: 'Võõrkeelsed' },
  { value: 'jõulu--ja-kirikulaulud', label: 'Jõulu' },
];

type Section = { category: SongCategory | null; data: SongWithBookmark[] };

const SongListScreen = ({ navigation }: SongListScreenProps) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<SongFilterCategory>('kõik');
  const { songs } = useSongs();
  const insets = useSafeAreaInsets();

  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false, headerTitle: '' });
  }, [navigation]);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Poppins_600SemiBold,
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) await SplashScreen.hideAsync();
  }, [fontsLoaded]);

  const filteredSongs = useMemo(
    () => filterSongs(songs, search, filter),
    [songs, search, filter],
  );

  const isSearching = search.trim().length > 0;

  const sections = useMemo<Section[]>(() => {
    if (filter !== 'kõik' || isSearching) {
      return [{ category: null, data: filteredSongs }];
    }
    return CATEGORY_ORDER.map<Section>((category) => ({
      category,
      data: filteredSongs.filter((song) => song.category === category),
    })).filter((section) => section.data.length > 0);
  }, [filteredSongs, filter, isSearching]);

  const resultLabel = filteredSongs.length === 1 ? 'laul' : 'laulu';

  const emptyMessage = (() => {
    const hasSearch = search.trim().length > 0;
    const hasCategoryFilter = filter !== 'kõik';
    if (hasSearch && hasCategoryFilter) return 'Muuda otsingut või vali teine kategooria.';
    if (hasSearch) return 'Muuda otsingut.';
    if (hasCategoryFilter) return 'Vali teine kategooria.';
    return undefined;
  })();

  if (!fontsLoaded) return null;

  const ListHeader = (
    <View style={styles.headerContainer}>
      <Text style={[styles.title, { marginTop: insets.top + spacing(2) }]}>Cantusbuch</Text>

      <GlassSurface intensity="regular" radius={radii.pill} style={styles.searchGlass}>
        <View style={styles.searchInner}>
          <Icon name="magnify" size={18} color={palette.text.secondary} />
          <TextInput
            style={styles.searchInput}
            onChangeText={setSearch}
            value={search}
            placeholder="Otsi laulu..."
            placeholderTextColor={palette.text.tertiary}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            clearButtonMode="while-editing"
          />
          {search && Platform.OS !== 'ios' ? (
            <Pressable
              onPress={() => setSearch('')}
              accessibilityRole="button"
              accessibilityLabel="Tühista otsing"
              hitSlop={8}
            >
              <Icon name="close-circle" size={18} color={palette.text.tertiary} />
            </Pressable>
          ) : null}
        </View>
      </GlassSurface>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
        style={styles.chipScroll}
      >
        {FILTERS.map((option) => (
          <FilterChip
            key={option.value}
            label={option.label}
            icon={option.icon}
            selected={filter === option.value}
            onPress={() => setFilter(option.value)}
          />
        ))}
      </ScrollView>

      <Text style={styles.resultCount}>
        {filteredSongs.length} {resultLabel}
      </Text>

      <ActiveBroadcastList />
    </View>
  );

  return (
    <View style={styles.container} onLayout={onLayoutRootView}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.slug}
        renderItem={({ item }) => (
          <SongRow
            song={item}
            onPress={() => navigation.navigate('Song', { slug: item.slug })}
          />
        )}
        renderSectionHeader={({ section }) =>
          section.category ? (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>
                {getCategoryMeta(section.category).label}
              </Text>
            </View>
          ) : null
        }
        stickySectionHeadersEnabled={filter === 'kõik' && !isSearching}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={<EmptyState title="Laule ei leitud" message={emptyMessage} />}
        contentContainerStyle={{ paddingBottom: spacing(4) + insets.bottom }}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background.primary,
  },
  headerContainer: {
    paddingBottom: spacing(1),
  },
  title: {
    fontFamily: typography.display.family,
    fontSize: typography.display.size,
    lineHeight: typography.display.lineHeight,
    color: palette.text.primary,
    paddingHorizontal: spacing(2.5),
    marginBottom: spacing(2),
  },
  searchGlass: {
    marginHorizontal: spacing(2),
    marginBottom: spacing(1.5),
  },
  searchInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.25),
    gap: spacing(1),
  },
  searchInput: {
    flex: 1,
    fontFamily: typography.body.family,
    fontSize: typography.body.size,
    color: palette.text.primary,
    padding: 0,
  },
  chipScroll: {
    overflow: 'visible',
  },
  chipRow: {
    paddingHorizontal: spacing(2),
    paddingTop: spacing(1),
    paddingBottom: spacing(2.5),
    gap: spacing(1),
  },
  resultCount: {
    paddingHorizontal: spacing(2.5),
    paddingTop: spacing(0.5),
    paddingBottom: spacing(1),
    fontFamily: typography.caption.family,
    fontSize: typography.caption.size,
    lineHeight: typography.caption.lineHeight,
    color: palette.text.tertiary,
  },
  sectionHeader: {
    paddingHorizontal: spacing(2.5),
    paddingTop: spacing(1.5),
    paddingBottom: spacing(1),
    backgroundColor: palette.background.primary,
  },
  sectionLabel: {
    fontFamily: typography.caption.family,
    fontSize: typography.caption.size,
    lineHeight: typography.caption.lineHeight,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: palette.text.secondary,
  },
});

export default SongListScreen;
