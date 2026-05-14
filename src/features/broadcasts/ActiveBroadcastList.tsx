import { Text, TouchableOpacity, View } from 'react-native';

import { navigationRef } from '../../navigation/navigationRef';
import { useBroadcasts } from './BroadcastContext';
import type { SongBroadcast } from './broadcastTypes';

const ActiveBroadcastListItem = ({ broadcast }: { broadcast: SongBroadcast }) => {
  const { dismissSongBroadcast } = useBroadcasts();

  return (
    <View
      style={{
        paddingVertical: 8,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <Text style={{ flex: 1, color: '#586E75', fontWeight: '600' }}>{broadcast.title}</Text>
      <TouchableOpacity onPress={() => navigationRef.navigate('Song', { slug: broadcast.slug })}>
        <Text style={{ color: '#986ABC', fontWeight: '700' }}>Open</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => dismissSongBroadcast(broadcast.slug)}>
        <Text style={{ color: '#586E75', fontWeight: '700' }}>Dismiss</Text>
      </TouchableOpacity>
    </View>
  );
};

const ActiveBroadcastList = () => {
  const { activeBroadcasts } = useBroadcasts();

  if (!activeBroadcasts.length) return null;

  return (
    <View
      style={{
        marginHorizontal: 16,
        marginBottom: 12,
        padding: 12,
        backgroundColor: '#F8F5FC',
        borderColor: '#D8C6EA',
        borderWidth: 1,
        borderRadius: 6,
      }}
    >
      <Text style={{ color: '#586E75', fontWeight: '700', marginBottom: 4 }}>Broadcasted songs</Text>
      {activeBroadcasts.map((broadcast) => (
        <ActiveBroadcastListItem key={broadcast.id} broadcast={broadcast} />
      ))}
    </View>
  );
};

export default ActiveBroadcastList;
