import { useState, useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Button, Linking, StyleSheet, Platform, Text } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { NavigationContainer, useLinkTo } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SongList from './components/SongList';
import SongItem from './components/SongItem';
import ShareModal from './components/ShareModal';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});
const Stack = createNativeStackNavigator();

export default function App() {
  const [expoPushToken, setExpoPushToken] = useState('');
  const [notification, setNotification] = useState(false);
  const notificationListener = useRef();
  const responseListener = useRef();
  const linkTo = useLinkTo();

  useEffect(() => {
    registerForPushNotificationsAsync().then(token => setExpoPushToken(token));

    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      setNotification(notification);
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      console.log(response);
    });

    return () => {
      Notifications.removeNotificationSubscription(notificationListener.current);
      Notifications.removeNotificationSubscription(responseListener.current);
    };
  }, []);

  return (
    <NavigationContainer linking={{
      config: {
        screens: {
          Song: ':slug',
        },
      },
      async getInitialURL() {
        // First, you may want to do the default deep link handling
        // Check if app was opened from a deep link
        const url = await Linking.getInitialURL();
        console.log('(_)_):::3 ~~~url 1~~~', url)

        if (url != null) return url;

        // Handle URL from expo push notifications
        const response = await Notifications.getLastNotificationResponseAsync();
        console.log('(_)_):::3 ~~~response 1~~~', response)
        console.log('(_)_):::3 ~~~response 1.1~~~', response?.notification.request.content)

        return response?.notification.request.content.data.slug;
      },
      subscribe(listener) {
        const onReceiveURL = ({ url }) => listener(url);

        // Listen to incoming links from deep linking
        const eventListenerSubscription = Linking.addEventListener('url', onReceiveURL);

        // Listen to expo push notifications
        const subscription = Notifications.addNotificationResponseReceivedListener(response => {
          console.log('(_)_):::3 ~~~response 2~~~', response)
          console.log('(_)_):::3 ~~~response 2.2~~~', response.notification.request.content)
          const url = response.notification.request.content.data.slug;
          console.log('(_)_):::3 ~~~url 2~~~', url)
          linkTo(url)

          // Any custom logic to see whether the URL needs to be handled
          //...

          // Let React Navigation handle the URL
          listener(url);
        });

        return () => {
          // Clean up the event listeners
          eventListenerSubscription.remove()
          subscription.remove();
        };
      },
    }}
    >
      <Stack.Navigator initialRouteName="Cantusbuch">
        <Stack.Screen name="Cantusbuch" component={SongList} />
        {/* {props => <SongList {...props} />}
        </Stack.Screen> */}
        <Stack.Screen name="Song" component={SongItem} getId={({ params }) => params.slug} />
        <Stack.Screen name="ShareModal" component={ShareModal} options={{ presentation: 'modal' }} />
      </Stack.Navigator>
      <Text>Your expo push token: {expoPushToken}</Text>
      <StatusBar style="auto" />
    </NavigationContainer >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // sendButton: {
  //   paddingHorizontal: 10,
  // },
});


async function registerForPushNotificationsAsync() {
  let token;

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
    token = (await Notifications.getExpoPushTokenAsync()).data;
    console.log(token);
  } else {
    alert('Must use physical device for Push Notifications');
  }

  return token;
}
