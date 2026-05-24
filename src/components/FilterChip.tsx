import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';

import { palette, radii, typography } from '../theme/tokens';
import GlassSurface from './GlassSurface';

type FilterChipProps = {
  label: string;
  icon?: string;
  selected?: boolean;
  onPress: () => void;
};

const FilterChip = ({ label, icon, selected = false, onPress }: FilterChipProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityState={{ selected }}
    style={({ pressed }) => [styles.wrapper, pressed && styles.wrapperPressed]}
  >
    {selected ? (
      <View style={styles.selected}>
        {icon ? (
          <Icon name={icon as never} size={14} color={palette.text.onBrand} style={styles.icon} />
        ) : null}
        <Text style={[styles.label, styles.labelSelected]} numberOfLines={1}>
          {label}
        </Text>
      </View>
    ) : (
      <GlassSurface intensity="thin" radius={radii.pill} style={styles.glass}>
        <View style={styles.inner}>
          {icon ? (
            <Icon name={icon as never} size={14} color={palette.text.primary} style={styles.icon} />
          ) : null}
          <Text style={styles.label} numberOfLines={1}>
            {label}
          </Text>
        </View>
      </GlassSurface>
    )}
  </Pressable>
);

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: radii.pill,
  },
  wrapperPressed: {
    opacity: 0.7,
  },
  glass: {
    borderRadius: radii.pill,
  },
  inner: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 34,
  },
  selected: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 34,
    borderRadius: radii.pill,
    backgroundColor: palette.brand.primary,
    shadowColor: palette.brand.primary,
    shadowOpacity: 0.32,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  label: {
    fontFamily: typography.chip.family,
    fontSize: typography.chip.size,
    lineHeight: typography.chip.lineHeight,
    color: palette.text.primary,
  },
  labelSelected: {
    color: palette.text.onBrand,
  },
  icon: {
    marginRight: 6,
  },
});

export default FilterChip;
