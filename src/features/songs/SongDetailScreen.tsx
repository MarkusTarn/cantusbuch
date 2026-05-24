import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Poppins_500Medium, Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import * as SplashScreen from 'expo-splash-screen';

import EmptyState from '../../components/EmptyState';
import { useBroadcasts } from '../broadcasts/BroadcastContext';
import type { RootStackParamList } from '../../navigation/types';
import {
  getFormattedLyricsKey,
  isChordLine,
  normalizeTransposeSteps,
  transposeChord,
  transposeChordSheet,
} from './chords';
import useSongs from './useSongs';

type SongDetailScreenProps = NativeStackScreenProps<RootStackParamList, 'Song'>;

const SongDetailScreen = ({ navigation, route }: SongDetailScreenProps) => {
  const { getSongData, toggleFavourite } = useSongs();
  const { broadcastSong, transportError } = useBroadcasts();
  const { slug } = route.params;
  const song = getSongData(slug);
  const [transposeSteps, setTransposeSteps] = useState(0);

  useEffect(() => {
    setTransposeSteps(0);
  }, [slug]);

  const originalKey = song?.chords ? getFormattedLyricsKey(song.formatedLyrics) : undefined;
  const currentKey = originalKey
    ? transposeChord(originalKey, transposeSteps, originalKey)
    : undefined;
  const transposeStepLabel = `${transposeSteps > 0 ? '+' : ''}${transposeSteps}`;
  const transposeDisplayLabel = currentKey
    ? transposeSteps === 0
      ? currentKey
      : `${currentKey} (${transposeStepLabel})`
    : transposeSteps === 0
      ? ''
      : transposeStepLabel;
  const displayedLyrics = useMemo(
    () => (song?.chords ? transposeChordSheet(song.lyrics, transposeSteps, originalKey) : song?.lyrics),
    [originalKey, song, transposeSteps],
  );
  const displayedLyricsLines = useMemo(() => displayedLyrics?.split('\n') ?? [], [displayedLyrics]);

  const sendBroadcast = useCallback(async () => {
    if (!song) return;

    const sent = await broadcastSong({ slug, title: song.title });
    if (sent) {
      Alert.alert('Broadcast sent', song.title);
      return;
    }

    Alert.alert('Broadcast failed', transportError ?? 'Nearby broadcast is unavailable.');
  }, [broadcastSong, slug, song, transportError]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: '',
      headerLeft: () => (
        <TouchableOpacity style={styles.navigationButton} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={32} />
        </TouchableOpacity>
      ),
      headerRight: () =>
        song ? (
          <View style={styles.navigationButtons}>
            {Platform.OS !== 'web' ? (
              <TouchableOpacity style={styles.navigationButton} onPress={sendBroadcast}>
                <Icon name="broadcast" size={32} />
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity style={styles.navigationButton} onPress={() => toggleFavourite(slug)}>
              <Icon name={song.bookmarked ? 'bookmark-remove' : 'bookmark-plus'} size={32} />
            </TouchableOpacity>
          </View>
        ) : null,
    });
  }, [navigation, sendBroadcast, slug, song, toggleFavourite]);

  const [fontsLoaded] = useFonts({ Poppins_500Medium, Poppins_600SemiBold, Inter_600SemiBold });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) await SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  if (!song) {
    return (
      <View style={styles.notFoundContainer} onLayout={onLayoutRootView}>
        <EmptyState title="Laulu ei leitud" message="See link ei vasta ühelegi laulikusse salvestatud laulule." />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.containerContent}
      onLayout={onLayoutRootView}
    >
      <Text style={styles.title}>{song.title}</Text>
      {song.author ? <Text style={styles.author}>{song.author}</Text> : null}
      {song.chords ? (
        <View style={styles.transposeControls}>
          <TouchableOpacity
            accessibilityLabel="Transpose down"
            style={styles.transposeButton}
            onPress={() => setTransposeSteps((steps) => normalizeTransposeSteps(steps - 1))}
          >
            <Icon name="minus" size={22} color="#16324F" />
          </TouchableOpacity>
          <View style={styles.transposeStatus}>
            <Text style={styles.transposeLabel}>{transposeDisplayLabel}</Text>
          </View>
          <TouchableOpacity
            accessibilityLabel="Reset transposition"
            style={styles.transposeButton}
            onPress={() => setTransposeSteps(0)}
          >
            <Icon name="restore" size={22} color="#16324F" />
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityLabel="Transpose up"
            style={styles.transposeButton}
            onPress={() => setTransposeSteps((steps) => normalizeTransposeSteps(steps + 1))}
          >
            <Icon name="plus" size={22} color="#16324F" />
          </TouchableOpacity>
        </View>
      ) : null}
      {song.chords ? (
        <ScrollView
          horizontal
          style={styles.lyricsScroller}
          contentContainerStyle={styles.lyricsScrollerContent}
        >
          <View>
            {displayedLyricsLines.map((line, index) => (
              <Text
                // Lyrics can contain duplicate blank lines, so the index is the stable line identity here.
                key={`${index}-${line}`}
                style={[styles.chordLyrics, isChordLine(line) ? styles.chordLine : null]}
              >
                {line || ' '}
              </Text>
            ))}
          </View>
        </ScrollView>
      ) : (
        <Text style={styles.lyrics}>{displayedLyrics}</Text>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  navigationButtons: {
    display: 'flex',
    flexDirection: 'row',
    gap: 4,
  },
  navigationButton: {
    paddingHorizontal: 10,
    color: '#16324F',
  },
  container: {
    paddingHorizontal: 32,
    paddingVertical: 32,
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    backgroundColor: '#FFFFFF',
  },
  containerContent: {
    paddingBottom: 96,
  },
  notFoundContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 20,
    fontFamily: 'Poppins_600SemiBold',
    color: '#8E7CC3',
  },
  author: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_600SemiBold',
    color: '#666666',
  },
  transposeControls: {
    marginTop: 24,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  transposeButton: {
    width: 40,
    height: 40,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D8DEE8',
    borderRadius: 5,
    backgroundColor: '#F2F5FA',
  },
  transposeStatus: {
    minWidth: 112,
    height: 40,
    paddingHorizontal: 12,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D8DEE8',
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  transposeLabel: {
    fontSize: 14,
    lineHeight: 18,
    fontFamily: 'Inter_600SemiBold',
    color: '#16324F',
  },
  lyricsScroller: {
    marginTop: 24,
  },
  lyricsScrollerContent: {
    paddingRight: 32,
  },
  chordLyrics: {
    fontSize: 15,
    lineHeight: 23,
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    color: '#111111',
  },
  chordLine: {
    color: '#8E7CC3',
  },
  lyrics: {
    marginTop: 32,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'Poppins_500Medium',
  },
});

export default SongDetailScreen;
