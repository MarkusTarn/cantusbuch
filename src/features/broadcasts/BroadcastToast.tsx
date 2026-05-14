import { Text, TouchableOpacity, View } from 'react-native';

import { navigationRef } from '../../navigation/navigationRef';
import { useBroadcasts } from './BroadcastContext';

const BroadcastToast = () => {
  const { currentToast, advanceToast, dismissSongBroadcast } = useBroadcasts();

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
    <View
      style={{
        position: 'absolute',
        top: 48,
        left: 16,
        right: 16,
        padding: 12,
        borderRadius: 6,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D8C6EA',
        shadowColor: '#000000',
        shadowOpacity: 0.16,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 6,
        zIndex: 10,
        gap: 10,
      }}
    >
      <Text style={{ color: '#586E75', fontWeight: '700' }}>Broadcasted song</Text>
      <Text style={{ color: '#586E75' }}>{currentToast.title}</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 20 }}>
        <TouchableOpacity onPress={dismissBroadcast}>
          <Text style={{ color: '#586E75', fontWeight: '700' }}>Dismiss</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={openBroadcast}>
          <Text style={{ color: '#986ABC', fontWeight: '700' }}>Open</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default BroadcastToast;
