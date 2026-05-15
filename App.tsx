import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';

import { BroadcastProvider } from './src/features/broadcasts/BroadcastContext';
import BroadcastToast from './src/features/broadcasts/BroadcastToast';
import { SongProvider } from './src/features/songs/useSongs';
import RootNavigator from './src/navigation/RootNavigator';
import { navigationRef } from './src/navigation/navigationRef';
import { linking, useNotificationRegistration } from './src/notifications/notifications';

export default function App() {
  useNotificationRegistration();

  return (
    <NavigationContainer linking={linking} ref={navigationRef}>
      <SongProvider>
        <BroadcastProvider>
          <RootNavigator />
          <BroadcastToast />
          <StatusBar style="auto" />
        </BroadcastProvider>
      </SongProvider>
    </NavigationContainer>
  );
}
