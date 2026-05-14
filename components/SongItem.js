import React, { useCallback, useState } from 'react';
import {
	View,
	Text,
	StyleSheet,
	TouchableOpacity,
	FlatList,
	TextInput,
	ToastAndroid,
	ScrollView,
	Platform,
	Alert,
} from 'react-native';

import * as Notifications from 'expo-notifications';
import { useFonts } from 'expo-font';
import { Poppins_500Medium, Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { Inter_600SemiBold } from '@expo-google-fonts/inter';
// import songData from '../songs.json';
import useSongs from '../hooks/useSongs'

import Icon from 'react-native-vector-icons/MaterialCommunityIcons'

import * as SplashScreen from 'expo-splash-screen';

// SplashScreen.preventAutoHideAsync();


import { WebView } from 'react-native-webview';

const SongItem = ({ navigation, route }) => {
	const { getSongData, toggleFavourite } = useSongs()
	const { slug } = route.params
	const { title, author, lyrics, chords, bookmarked } = getSongData(slug)
	navigation.setOptions({
		title: '',
		// headerTintColor: '#16324F',
		headerLeft: () => (
			<TouchableOpacity
				style={styles.navigationButton}
				onPress={() => navigation.goBack()}>
				<Icon name="chevron-left" size={32} />
			</TouchableOpacity>
		),
		headerRight: () => (
			<View style={styles.navigationButtons}>
				<TouchableOpacity
					style={styles.navigationButton}
					// onPress={() => navigation.navigate('ShareModal')}>
					onPress={() => sendPushNotification(slug, title)}
				>
					{/* onPress={() => sendPushNotification(route.params.url)}> */}
					<Icon name="podcast" size={32} />
				</TouchableOpacity>
				<TouchableOpacity
					style={styles.navigationButton}
					onPress={() => toggleFavourite(slug)}>
					<Icon name={bookmarked ? 'bookmark-remove' : 'bookmark-plus'} size={32} />
				</TouchableOpacity>

			</View>
		),
	});

	const [fontsLoaded] = useFonts({ Poppins_500Medium, Poppins_600SemiBold, Inter_600SemiBold });

	const onLayoutRootView = useCallback(async () => {
		if (fontsLoaded) await SplashScreen.hideAsync();
	}, [fontsLoaded]);

	if (!fontsLoaded) return null;

	return (
		// <WebView
		// 	// style={styles.container}
		// 	originWhitelist={['*']}
		// 	source={{ html: '<h1><center>Hello world</center></h1>' }}
		// />
		<ScrollView style={styles.container} onLayout={onLayoutRootView}>
			<Text style={styles.title}>{title}</Text>
			{author && <Text style={styles.author}>{author}</Text>}
			<Text style={styles.lyrics}>{lyrics}</Text>
		</ScrollView>
	);
};

const styles = StyleSheet.create({
	navigationButtons: {
		display: 'flex',
		flexDirection: 'row',
		gap: 4,
	},
	navigationButton: {
		paddingHorizontal: 10,
		color: '#16324F',
	},
	container: {
		paddingHorizontal: 32,
		paddingVertical: 32,
		// paddingTop: 100,
		// paddingTop: Platform.OS === 'ios' ? 60 : 80,
		flex: 1,
		display: 'flex',
		flexDirection: 'column',
		gap: 4,
		backgroundColor: '#FFFFF',
	},
	title: {
		fontSize: 20,
		fontFamily: 'Poppins_600SemiBold',
		color: '#8E7CC3',
	},
	author: {
		marginTop: 4,
		fontSize: 12,
		lineHeight: 17,
		fontFamily: 'Inter_600SemiBold',
		color: '#666666',
	},
	lyrics: {
		marginTop: 32,
		fontSize: 16,
		lineHeight: 24,
		fontFamily: 'Poppins_500Medium',
	}
});

export default SongItem;

const sendPushNotification = async (slug, title) => {
	// Configure the push notification
	const notificationContent = {
		title: 'Cantus',
		body: `Silentium, ad cantum ${title}`,
		data: { slug },
	};

	// Send the push notification
	await Notifications.scheduleNotificationAsync({
		content: notificationContent,
		trigger: { seconds: 2 },
	});
};
