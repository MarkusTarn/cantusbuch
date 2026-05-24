import { StyleSheet, Text, View } from 'react-native';

import { palette, spacing, typography } from '../theme/tokens';

type EmptyStateProps = {
  title: string;
  message?: string;
};

const EmptyState = ({ title, message }: EmptyStateProps) => (
  <View style={styles.container}>
    <Text style={styles.title}>{title}</Text>
    {message ? <Text style={styles.message}>{message}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing(4),
    gap: spacing(1),
  },
  title: {
    fontFamily: typography.title2.family,
    fontSize: typography.title2.size,
    lineHeight: typography.title2.lineHeight,
    color: palette.text.primary,
    textAlign: 'center',
  },
  message: {
    fontFamily: typography.body.family,
    fontSize: typography.body.size,
    lineHeight: typography.body.lineHeight,
    color: palette.text.secondary,
    textAlign: 'center',
  },
});

export default EmptyState;
