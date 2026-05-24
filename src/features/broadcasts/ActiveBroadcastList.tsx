import { Pressable, StyleSheet, Text, View } from 'react-native';

import GlassSurface from '../../components/GlassSurface';
import { palette, radii, spacing, typography } from '../../theme/tokens';
import { navigationRef } from '../../navigation/navigationRef';
import { useBroadcasts } from './BroadcastContext';
import type { SongBroadcast } from './broadcastTypes';

const ActiveBroadcastItem = ({ broadcast }: { broadcast: SongBroadcast }) => {
  const { dismissSongBroadcast } = useBroadcasts();

  return (
    <View style={styles.item}>
      <Text style={styles.itemTitle} numberOfLines={1}>
        {broadcast.title}
      </Text>
      <Pressable
        onPress={() => navigationRef.navigate('Song', { slug: broadcast.slug })}
        hitSlop={8}
      >
        <Text style={styles.actionPrimary}>Ava</Text>
      </Pressable>
      <Pressable onPress={() => dismissSongBroadcast(broadcast.slug)} hitSlop={8}>
        <Text style={styles.actionSecondary}>Sulge</Text>
      </Pressable>
    </View>
  );
};

const ActiveBroadcastList = () => {
  const { activeBroadcasts } = useBroadcasts();

  if (!activeBroadcasts.length) return null;

  return (
    <GlassSurface intensity="thin" radius={radii.md} style={styles.wrapper}>
      <View style={styles.content}>
        <Text style={styles.heading}>Lähedal pakutavad laulud</Text>
        {activeBroadcasts.map((broadcast) => (
          <ActiveBroadcastItem key={broadcast.id} broadcast={broadcast} />
        ))}
      </View>
    </GlassSurface>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: spacing(2),
    marginTop: spacing(1),
    marginBottom: spacing(1),
  },
  content: {
    padding: spacing(1.5),
    gap: spacing(1),
  },
  heading: {
    fontFamily: typography.caption.family,
    fontSize: typography.caption.size,
    lineHeight: typography.caption.lineHeight,
    color: palette.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
  },
  itemTitle: {
    flex: 1,
    fontFamily: typography.title2.family,
    fontSize: typography.title2.size,
    lineHeight: typography.title2.lineHeight,
    color: palette.text.primary,
  },
  actionPrimary: {
    fontFamily: typography.chip.family,
    fontSize: typography.chip.size,
    color: palette.brand.primary,
  },
  actionSecondary: {
    fontFamily: typography.chip.family,
    fontSize: typography.chip.size,
    color: palette.text.secondary,
  },
});

export default ActiveBroadcastList;
