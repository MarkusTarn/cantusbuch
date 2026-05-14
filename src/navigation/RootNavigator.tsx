import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SongDetailScreen from '../features/songs/SongDetailScreen';
import SongListScreen from '../features/songs/SongListScreen';
import ShareModal from './ShareModal';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator = () => (
  <Stack.Navigator initialRouteName="Cantusbuch">
    <Stack.Screen name="Cantusbuch" component={SongListScreen} />
    <Stack.Screen name="Song" component={SongDetailScreen} getId={({ params }) => params.slug} />
    <Stack.Screen name="ShareModal" component={ShareModal} options={{ presentation: 'modal' }} />
  </Stack.Navigator>
);

export default RootNavigator;
