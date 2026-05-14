import { useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Linking, Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { NavigationContainer } from '@react-navigation/native';
import type { LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SongList from './components/SongList';
import SongItem from './components/SongItem';
import ShareModal from './components/ShareModal';
import type { RootStackParamList } from './src/navigation/types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});
const Stack = createNativeStackNavigator<RootStackParamList>();

const getSongUrlFromNotification = (response?: Notifications.NotificationResponse | null) => {
  const slug = response?.notification.request.content.data?.slug;
  return typeof slug === 'string' ? `/${slug}` : null;
};

export default function App() {
  const notificationListener = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    registerForPushNotificationsAsync();

    notificationListener.current = Notifications.addNotificationReceivedListener(() => {});
    responseListener.current = Notifications.addNotificationResponseReceivedListener(() => {});

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  const linking: LinkingOptions<RootStackParamList> = {
    prefixes: [],
    config: {
      screens: {
        Song: ':slug',
      },
    },
    async getInitialURL() {
      const url = await Linking.getInitialURL();

      if (url != null) return url;

      const response = await Notifications.getLastNotificationResponseAsync();
      return getSongUrlFromNotification(response);
    },
    subscribe(listener) {
      const onReceiveURL = ({ url }: { url: string }) => listener(url);
      const eventListenerSubscription = Linking.addEventListener('url', onReceiveURL);

      const subscription = Notifications.addNotificationResponseReceivedListener(response => {
        const url = getSongUrlFromNotification(response);
        if (url) listener(url);
      });

      return () => {
        eventListenerSubscription.remove();
        subscription.remove();
      };
    },
  };

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator initialRouteName="Cantusbuch">
        <Stack.Screen name="Cantusbuch" component={SongList} />
        {/* {props => <SongList {...props} />}
        </Stack.Screen> */}
        <Stack.Screen name="Song" component={SongItem} getId={({ params }) => params.slug} />
        <Stack.Screen name="ShareModal" component={ShareModal} options={{ presentation: 'modal' }} />
      </Stack.Navigator>
      <StatusBar style="auto" />
    </NavigationContainer >
  );
}

async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      alert('Failed to get push token for push notification!');
      return;
    }
    await Notifications.getExpoPushTokenAsync();
  } else {
    alert('Must use physical device for Push Notifications');
  }
}
