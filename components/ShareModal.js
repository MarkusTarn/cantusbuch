import { Button, Text, View } from 'react-native';

export default function ShareModal({ navigation }) {
	navigation.setOptions({
		title: '',
		// title: route.params.title,
		headerShown: false,
	})
	return (
		<View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
			<Text style={{ fontSize: 30 }}>This is a modal!</Text>
			<Button onPress={() => navigation.goBack()} title="Dismiss" />
		</View>
	);
}

// export default function App() {
//   const [expoPushToken, setExpoPushToken] = useState('');
//   const [notification, setNotification] = useState(false);
//   const notificationListener = useRef();
//   const responseListener = useRef();

//   useEffect(() => {
//     registerForPushNotificationsAsync().then(token => setExpoPushToken(token));

//     notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
//       setNotification(notification);
//     });

//     responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
//       console.log(response);
//     });

//     return () => {
//       Notifications.removeNotificationSubscription(notificationListener.current);
//       Notifications.removeNotificationSubscription(responseListener.current);
//     };
//   }, []);

//   return (
//     <NavigationContainer>
//       <Stack.Navigator initialRouteName="Cantusbuch" screenOptions={{
//         // headerTintColor: 'white',
//         // headerTransparent: true,
//         // headerBlurEffect: 'light',
//         // headerBackTitleVisible: false,
//         // headerBackTitleStyle: {
//         //   color: 'red'
//         // },
//         // headerStyle: {
//         //   backgroundColor: 'rgba(252, 252, 253, 0.6)',


//         //   backdropFilter: 'blur(6px)',
//         //   blurRadius: 4,
//         //   filter: 'blur(8px)',
//         // },
//         // headerTransparent: {
//         //   filter: 'blur(8px)',
//         //   position: 'absolute',
//         //   backdropFilter: 'blur(6px)',
//         // },
//       }}>
//         <Stack.Screen name="Cantusbuch" component={SongList} />
//         {/* {props => <SongList {...props} />}
//         </Stack.Screen> */}
//         <Stack.Screen name="Song" component={SongItem} getId={({ params }) => params.slug} />
//         <Stack.Screen name="ShareModal" component={ModalScreen} />
//       </Stack.Navigator>
//       <Text>Your expo push token: {expoPushToken}</Text>
//       <StatusBar style="auto" />
//     </NavigationContainer>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     // backgroundColor: '#fff',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   sendButton: {
//     paddingHorizontal: 10,
//   },
// });


// async function registerForPushNotificationsAsync() {
//   let token;

//   if (Platform.OS === 'android') {
//     await Notifications.setNotificationChannelAsync('default', {
//       name: 'default',
//       importance: Notifications.AndroidImportance.MAX,
//       vibrationPattern: [0, 250, 250, 250],
//       lightColor: '#FF231F7C',
//     });
//   }

//   if (Device.isDevice) {
//     const { status: existingStatus } = await Notifications.getPermissionsAsync();
//     let finalStatus = existingStatus;
//     if (existingStatus !== 'granted') {
//       const { status } = await Notifications.requestPermissionsAsync();
//       finalStatus = status;
//     }
//     if (finalStatus !== 'granted') {
//       alert('Failed to get push token for push notification!');
//       return;
//     }
//     token = (await Notifications.getExpoPushTokenAsync()).data;
//     console.log(token);
//   } else {
//     alert('Must use physical device for Push Notifications');
//   }

//   return token;
// }

// const sendPushNotification = async (songUrl) => {
//   // Configure the push notification
//   const notificationContent = {
//     title: 'Song List',
//     body: `You have 4 songs in your app.`,
//   };

//   // Send the push notification
//   await Notifications.scheduleNotificationAsync({
//     content: notificationContent,
//     data: { songUrl },
//     trigger: { seconds: 2 },
//   });
// };
