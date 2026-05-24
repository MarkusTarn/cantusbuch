import { useEffect, useRef } from 'react';
import { Linking, Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import type { LinkingOptions } from '@react-navigation/native';

import type { RootStackParamList } from '../navigation/types';

const EAS_PROJECT_ID = '9ad3a578-db1d-4a78-a558-c1fb860ab7a2';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const getSongUrlFromNotification = (response?: Notifications.NotificationResponse | null) => {
  const slug = response?.notification.request.content.data?.slug;
  return typeof slug === 'string' ? `/${slug}` : null;
};

const registerForPushNotificationsAsync = async () => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (!Device.isDevice) {
    alert('Must use physical device for Push Notifications');
    return;
  }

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

  const expoPushToken = await Notifications.getExpoPushTokenAsync({
    projectId: EAS_PROJECT_ID,
  });

  console.info('Expo push token registered', expoPushToken.data);
};

export const useNotificationRegistration = () => {
  const notificationListener = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    registerForPushNotificationsAsync().catch((error: unknown) => {
      console.warn('Failed to register for push notifications', error);
    });

    notificationListener.current = Notifications.addNotificationReceivedListener(() => {});
    responseListener.current = Notifications.addNotificationResponseReceivedListener(() => {});

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);
};

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [],
  config: {
    screens: {
      Cantusbuch: '',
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

    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const url = getSongUrlFromNotification(response);
      if (url) listener(url);
    });

    return () => {
      eventListenerSubscription.remove();
      subscription.remove();
    };
  },
};
