import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Poppins_500Medium, Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import * as SplashScreen from 'expo-splash-screen';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import EmptyState from '../../components/EmptyState';
import GlassSurface from '../../components/GlassSurface';
import { useBroadcasts } from '../broadcasts/BroadcastContext';
import type { RootStackParamList } from '../../navigation/types';
import { palette, radii, spacing, typography } from '../../theme/tokens';
import {
  getFormattedLyricsKey,
  isChordLine,
  normalizeTransposeSteps,
  transposeChord,
  transposeChordSheet,
} from './chords';
import useSongs from './useSongs';

type SongDetailScreenProps = NativeStackScreenProps<RootStackParamList, 'Song'>;

type Feedback = { kind: 'success' | 'error'; message: string };

const TOAST_VISIBLE_MS = 2400;
const AUTO_SCROLL_SPEED_PX_PER_SECOND = 8.5;

const SongDetailScreen = ({ navigation, route }: SongDetailScreenProps) => {
  const { getSongData, toggleFavourite } = useSongs();
  const { broadcastSong, transportError } = useBroadcasts();
  const { slug } = route.params;
  const song = getSongData(slug);
  const [transposeSteps, setTransposeSteps] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const insets = useSafeAreaInsets();
  const feedbackTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRef = useRef<ScrollView | null>(null);
  const autoScrollFrameRef = useRef<number | null>(null);
  const autoScrollLastFrameTimeRef = useRef<number | null>(null);
  const scrollOffsetRef = useRef(0);
  const autoScrollTargetOffsetRef = useRef(0);
  const scrollContentHeightRef = useRef(0);
  const scrollViewportHeightRef = useRef(0);
  const isUserControllingScrollRef = useRef(false);

  const stopAutoScroll = useCallback(() => {
    setIsAutoScrolling(false);
    autoScrollTargetOffsetRef.current = scrollOffsetRef.current;
    autoScrollLastFrameTimeRef.current = null;
    isUserControllingScrollRef.current = false;
    if (autoScrollFrameRef.current !== null) {
      cancelAnimationFrame(autoScrollFrameRef.current);
      autoScrollFrameRef.current = null;
    }
  }, []);

  useEffect(() => {
    setTransposeSteps(0);
    stopAutoScroll();
    scrollOffsetRef.current = 0;
    autoScrollTargetOffsetRef.current = 0;
  }, [slug, stopAutoScroll]);

  useEffect(() => {
    return () => {
      if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
      if (autoScrollFrameRef.current !== null) cancelAnimationFrame(autoScrollFrameRef.current);
    };
  }, []);

  const showFeedback = useCallback((next: Feedback) => {
    setFeedback(next);
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    feedbackTimeoutRef.current = setTimeout(() => setFeedback(null), TOAST_VISIBLE_MS);
  }, []);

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
    () =>
      song?.chords ? transposeChordSheet(song.lyrics, transposeSteps, originalKey) : song?.lyrics,
    [originalKey, song, transposeSteps],
  );
  const displayedLyricsLines = useMemo(
    () => displayedLyrics?.split('\n') ?? [],
    [displayedLyrics],
  );

  const sendBroadcast = useCallback(async () => {
    if (!song) return;
    const sent = await broadcastSong({ slug, title: song.title });
    showFeedback(
      sent
        ? { kind: 'success', message: `Saadetud: ${song.title}` }
        : { kind: 'error', message: transportError ?? 'Saatmine ebaõnnestus' },
    );
  }, [broadcastSong, showFeedback, slug, song, transportError]);

  const startAutoScroll = useCallback(() => {
    if (autoScrollFrameRef.current !== null) return;

    setIsAutoScrolling(true);
    isUserControllingScrollRef.current = false;
    autoScrollTargetOffsetRef.current = scrollOffsetRef.current;
    const scrollNextFrame = (timestamp: number) => {
      if (isUserControllingScrollRef.current) {
        autoScrollTargetOffsetRef.current = scrollOffsetRef.current;
        autoScrollLastFrameTimeRef.current = null;
        autoScrollFrameRef.current = requestAnimationFrame(scrollNextFrame);
        return;
      }

      const maxOffset = Math.max(
        scrollContentHeightRef.current - scrollViewportHeightRef.current,
        0,
      );

      if (autoScrollTargetOffsetRef.current >= maxOffset) {
        stopAutoScroll();
        return;
      }

      const lastTimestamp = autoScrollLastFrameTimeRef.current ?? timestamp;
      const elapsedMs = timestamp - lastTimestamp;
      autoScrollLastFrameTimeRef.current = timestamp;

      const nextOffset = Math.min(
        autoScrollTargetOffsetRef.current +
          (AUTO_SCROLL_SPEED_PX_PER_SECOND * elapsedMs) / 1000,
        maxOffset,
      );
      autoScrollTargetOffsetRef.current = nextOffset;
      scrollRef.current?.scrollTo({ y: nextOffset, animated: false });
      autoScrollFrameRef.current = requestAnimationFrame(scrollNextFrame);
    };

    autoScrollFrameRef.current = requestAnimationFrame(scrollNextFrame);
  }, [stopAutoScroll]);

  const holdAutoScrollForUserScroll = useCallback(() => {
    isUserControllingScrollRef.current = true;
    autoScrollTargetOffsetRef.current = scrollOffsetRef.current;
    autoScrollLastFrameTimeRef.current = null;
  }, []);

  const resumeAutoScrollAfterUserScroll = useCallback(() => {
    isUserControllingScrollRef.current = false;
    autoScrollTargetOffsetRef.current = scrollOffsetRef.current;
    autoScrollLastFrameTimeRef.current = null;
  }, []);

  const toggleAutoScroll = useCallback(() => {
    if (isAutoScrolling) {
      stopAutoScroll();
      return;
    }

    startAutoScroll();
  }, [isAutoScrolling, startAutoScroll, stopAutoScroll]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: '',
      headerShadowVisible: false,
      headerStyle: { backgroundColor: palette.background.primary },
      headerTintColor: palette.text.primary,
      headerLeft: () => (
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={8}
          accessibilityLabel="Tagasi"
          style={styles.headerButton}
        >
          <Icon
            name={Platform.OS === 'ios' ? 'chevron-left' : 'arrow-left'}
            size={28}
            color={palette.text.primary}
          />
        </Pressable>
      ),
      headerRight: () =>
        song ? (
          <View style={styles.headerActions}>
            <Pressable
              onPress={toggleAutoScroll}
              hitSlop={8}
              accessibilityLabel={isAutoScrolling ? 'Peata automaatne kerimine' : 'Käivita automaatne kerimine'}
              accessibilityRole="button"
              accessibilityState={{ selected: isAutoScrolling }}
              style={styles.headerButton}
            >
              <Icon
                name={isAutoScrolling ? 'pause' : 'play'}
                size={24}
                color={palette.brand.primary}
              />
            </Pressable>
            {Platform.OS !== 'web' ? (
              <Pressable
                onPress={sendBroadcast}
                hitSlop={8}
                accessibilityLabel="Saada lähedalolijatele"
                style={styles.headerButton}
              >
                <Icon name="broadcast" size={24} color={palette.brand.primary} />
              </Pressable>
            ) : null}
            <Pressable
              onPress={() => toggleFavourite(slug)}
              hitSlop={8}
              accessibilityLabel={song.bookmarked ? 'Eemalda lemmikutest' : 'Lisa lemmikutesse'}
              style={styles.headerButton}
            >
              <Icon
                name={song.bookmarked ? 'heart' : 'heart-outline'}
                size={24}
                color={palette.brand.primary}
              />
            </Pressable>
          </View>
        ) : null,
    });
  }, [isAutoScrolling, navigation, sendBroadcast, slug, song, toggleAutoScroll, toggleFavourite]);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Poppins_500Medium,
    Poppins_600SemiBold,
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) await SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  if (!song) {
    return (
      <View style={styles.notFoundContainer} onLayout={onLayoutRootView}>
        <EmptyState
          title="Laulu ei leitud"
          message="See link ei vasta ühelegi laulikusse salvestatud laulule."
        />
      </View>
    );
  }

  return (
    <View style={styles.container} onLayout={onLayoutRootView}>
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: spacing(8) + insets.bottom },
        ]}
        onContentSizeChange={(_, height) => {
          scrollContentHeightRef.current = height;
        }}
        onLayout={(event) => {
          scrollViewportHeightRef.current = event.nativeEvent.layout.height;
        }}
        onScroll={(event) => {
          scrollOffsetRef.current = event.nativeEvent.contentOffset.y;
          if (autoScrollFrameRef.current === null || isUserControllingScrollRef.current) {
            autoScrollTargetOffsetRef.current = event.nativeEvent.contentOffset.y;
          }
        }}
        onScrollBeginDrag={holdAutoScrollForUserScroll}
        onScrollEndDrag={resumeAutoScrollAfterUserScroll}
        scrollEventThrottle={16}
      >
        <Text style={styles.title}>{song.title}</Text>
        {song.author ? <Text style={styles.author}>{song.author}</Text> : null}

        {song.chords ? (
          <GlassSurface intensity="regular" radius={radii.pill} style={styles.transposePill}>
            <View style={styles.transposeInner}>
              <Pressable
                onPress={() => setTransposeSteps((s) => normalizeTransposeSteps(s - 1))}
                hitSlop={8}
                accessibilityLabel="Transponeeri allapoole"
                style={styles.transposeButton}
              >
                <Icon name="minus" size={20} color={palette.brand.primary} />
              </Pressable>
              <Pressable
                onPress={() => setTransposeSteps(0)}
                hitSlop={8}
                accessibilityLabel="Lähtesta transponeerimine"
                style={styles.transposeKey}
              >
                <Text style={styles.transposeKeyLabel}>{transposeDisplayLabel}</Text>
              </Pressable>
              <Pressable
                onPress={() => setTransposeSteps((s) => normalizeTransposeSteps(s + 1))}
                hitSlop={8}
                accessibilityLabel="Transponeeri ülespoole"
                style={styles.transposeButton}
              >
                <Icon name="plus" size={20} color={palette.brand.primary} />
              </Pressable>
            </View>
          </GlassSurface>
        ) : null}

        {song.chords ? (
          <ScrollView
            horizontal
            style={styles.lyricsScroller}
            contentContainerStyle={styles.lyricsScrollerContent}
            showsHorizontalScrollIndicator={false}
          >
            <View>
              {displayedLyricsLines.map((line, index) => (
                <Text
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

      {feedback ? (
        <GlassSurface
          intensity="thick"
          radius={radii.lg}
          style={[styles.toast, { bottom: insets.bottom + spacing(2) }]}
        >
          <View style={styles.toastInner}>
            <Icon
              name={feedback.kind === 'success' ? 'check-circle' : 'alert-circle'}
              size={18}
              color={
                feedback.kind === 'success' ? palette.brand.primary : palette.text.secondary
              }
            />
            <Text style={styles.toastText} numberOfLines={2}>
              {feedback.message}
            </Text>
          </View>
        </GlassSurface>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background.primary,
  },
  notFoundContainer: {
    flex: 1,
    backgroundColor: palette.background.primary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing(3),
    paddingTop: spacing(2),
  },
  headerButton: {
    paddingHorizontal: spacing(0.75),
    paddingVertical: spacing(0.5),
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(0.5),
  },
  title: {
    fontFamily: typography.title1.family,
    fontSize: typography.title1.size,
    lineHeight: typography.title1.lineHeight,
    color: palette.brand.primary,
  },
  author: {
    marginTop: spacing(0.5),
    fontFamily: typography.subhead.family,
    fontSize: typography.subhead.size,
    lineHeight: typography.subhead.lineHeight,
    color: palette.text.secondary,
  },
  transposePill: {
    alignSelf: 'flex-start',
    marginTop: spacing(2.5),
  },
  transposeInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing(0.5),
  },
  transposeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transposeKey: {
    minWidth: 80,
    height: 40,
    paddingHorizontal: spacing(1.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  transposeKeyLabel: {
    fontFamily: typography.title2.family,
    fontSize: typography.title2.size,
    lineHeight: typography.title2.lineHeight,
    color: palette.text.primary,
  },
  lyricsScroller: {
    marginTop: spacing(3),
  },
  lyricsScrollerContent: {
    paddingRight: spacing(4),
  },
  chordLyrics: {
    fontSize: 15,
    lineHeight: 24,
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    color: palette.text.primary,
  },
  chordLine: {
    color: palette.brand.primary,
    fontFamily: Platform.select({ ios: 'Menlo-Bold', android: 'monospace', default: 'monospace' }),
  },
  lyrics: {
    marginTop: spacing(3),
    fontFamily: 'Poppins_500Medium',
    fontSize: 17,
    lineHeight: 28,
    color: palette.text.primary,
  },
  toast: {
    position: 'absolute',
    left: spacing(2),
    right: spacing(2),
    shadowColor: '#1C1B22',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  toastInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
    padding: spacing(2),
  },
  toastText: {
    flex: 1,
    fontFamily: typography.body.family,
    fontSize: typography.body.size,
    lineHeight: typography.body.lineHeight,
    color: palette.text.primary,
  },
});

export default SongDetailScreen;
