import { Text, View } from 'react-native';

type EmptyStateProps = {
  title: string;
  message?: string;
};

const EmptyState = ({ title, message }: EmptyStateProps) => (
  <View
    style={{
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      gap: 8,
    }}
  >
    <Text style={{ fontSize: 18, fontWeight: '600', color: '#586E75', textAlign: 'center' }}>
      {title}
    </Text>
    {message ? (
      <Text style={{ fontSize: 14, color: '#586E75', textAlign: 'center', lineHeight: 20 }}>
        {message}
      </Text>
    ) : null}
  </View>
);

export default EmptyState;
