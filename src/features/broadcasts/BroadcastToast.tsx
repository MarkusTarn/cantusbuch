import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import GlassSurface from '../../components/GlassSurface';
import { palette, radii, spacing, typography } from '../../theme/tokens';
import { navigationRef } from '../../navigation/navigationRef';
import { useBroadcasts } from './BroadcastContext';

const BroadcastToast = () => {
  const { currentToast, advanceToast, dismissSongBroadcast } = useBroadcasts();
  const insets = useSafeAreaInsets();

  if (!currentToast) return null;

  const openBroadcast = () => {
    navigationRef.navigate('Song', { slug: currentToast.slug });
    advanceToast();
  };

  const dismissBroadcast = () => {
    dismissSongBroadcast(currentToast.slug);
    advanceToast();
  };

  return (
    <GlassSurface
      intensity="thick"
      radius={radii.lg}
      style={[styles.wrapper, { top: insets.top + spacing(1) }]}
    >
      <View style={styles.content}>
        <Text style={styles.eyebrow}>Saadetud laul</Text>
        <Text style={styles.title} numberOfLines={2}>
          {currentToast.title}
        </Text>
        <View style={styles.actions}>
          <Pressable onPress={dismissBroadcast} hitSlop={8}>
            <Text style={styles.actionSecondary}>Sulge</Text>
          </Pressable>
          <Pressable onPress={openBroadcast} hitSlop={8}>
            <Text style={styles.actionPrimary}>Ava</Text>
          </Pressable>
        </View>
      </View>
    </GlassSurface>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: spacing(2),
    right: spacing(2),
    zIndex: 10,
    shadowColor: '#1C1B22',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  content: {
    padding: spacing(2),
    gap: spacing(0.5),
  },
  eyebrow: {
    fontFamily: typography.caption.family,
    fontSize: typography.caption.size,
    lineHeight: typography.caption.lineHeight,
    color: palette.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  title: {
    fontFamily: typography.title2.family,
    fontSize: typography.title2.size,
    lineHeight: typography.title2.lineHeight,
    color: palette.text.primary,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing(2),
    marginTop: spacing(1),
  },
  actionSecondary: {
    fontFamily: typography.chip.family,
    fontSize: typography.chip.size,
    color: palette.text.secondary,
  },
  actionPrimary: {
    fontFamily: typography.chip.family,
    fontSize: typography.chip.size,
    color: palette.brand.primary,
  },
});

export default BroadcastToast;
