import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';

import { palette, radii, spacing, typography } from '../../theme/tokens';
import type { SongWithBookmark } from './songTypes';

type SongRowProps = {
  song: SongWithBookmark;
  onPress: () => void;
};

const SongRow = ({ song, onPress }: SongRowProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={song.title}
    style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
  >
    <Text style={styles.title} numberOfLines={1}>
      {song.title}
    </Text>
    <View style={styles.accessories}>
      {song.chords ? (
        <View style={styles.chordChip} accessibilityLabel="Akordidega">
          <Icon name="music-clef-treble" size={12} color={palette.brand.primary} />
        </View>
      ) : null}
      {song.bookmarked ? (
        <Icon name="heart" size={18} color={palette.brand.primary} accessibilityLabel="Lemmik" />
      ) : null}
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(2),
    backgroundColor: palette.background.elevated,
    borderRadius: radii.md,
    marginHorizontal: spacing(2),
    marginBottom: spacing(1),
    shadowColor: '#1C1B22',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  rowPressed: {
    backgroundColor: palette.brand.tint,
    transform: [{ scale: 0.99 }],
  },
  title: {
    flex: 1,
    fontFamily: typography.title2.family,
    fontSize: typography.title2.size,
    lineHeight: typography.title2.lineHeight,
    color: palette.text.primary,
  },
  accessories: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1),
  },
  chordChip: {
    width: 22,
    height: 22,
    borderRadius: radii.xs,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.brand.tint,
  },
});

export default SongRow;
