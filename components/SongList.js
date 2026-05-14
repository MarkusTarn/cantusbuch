import React, { useCallback, useState } from 'react';
import {
	ActionSheetIOS,
	View,
	Text,
	TouchableOpacity,
	FlatList,
	TextInput,
	Platform,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Picker } from '@react-native-picker/picker';
import * as SplashScreen from 'expo-splash-screen';

import { songCategories } from '../src/features/songs/songCategories';
import { filterSongs } from '../src/features/songs/songFilters';
import useSongs from '../src/features/songs/useSongs';
import useTheme from '../hooks/useTheme';

const SongList = ({ navigation }) => {
	const [search, setSearch] = useState('');
	const [category, setCategory] = useState('kõik');
	const { songs } = useSongs();
	const { theme: { palette, sizing } } = useTheme();

	navigation.setOptions({
		headerShown: false,
		headerTitle: '',
	})

	const [fontsLoaded] = useFonts({ Inter_600SemiBold });

	const onLayoutRootView = useCallback(async () => {
		if (fontsLoaded) await SplashScreen.hideAsync();
	}, [fontsLoaded]);

	if (!fontsLoaded) return null;

	const filteredSongs = filterSongs(songs, search, category);

	const openCategoryPicker = () => {
		if (Platform.OS === 'ios') {
			ActionSheetIOS.showActionSheetWithOptions({ cancelButtonIndex: 0, options: songCategories.map(({ label }) => label) }, buttonIndex => {
				setCategory(songCategories[buttonIndex].value)
			})
		}
	}

	const renderItem = ({ item }) => (
		<TouchableOpacity
			style={{
				marginBottom: sizing.spacing(1),
				paddingVertical: sizing.spacing(1),
				paddingHorizontal: sizing.spacing(2),
				gap: sizing.spacing(1),
				display: 'flex',
				flexDirection: 'row',
				alignItems: 'center',
				backgroundColor: palette.background
			}}
			onPress={() => navigation.navigate('Song', { ...item })}>
			<Text style={{ flex: 1, fontSize: sizing.fontSize(18), fontFamily: 'Inter_600SemiBold', color: palette.textPrimary }}>{item.title}</Text>
			{item.chords && <Icon name="guitar-acoustic" color={palette.primary} size={sizing.fontSize(18)} />}
			{item.bookmarked && <Icon name="heart" color={palette.primary} size={sizing.fontSize(18)} />}
		</TouchableOpacity>
	);

	return (
		<View style={{ paddingTop: sizing.spacing(7), flex: 1, backgroundColor: palette.background }} onLayout={onLayoutRootView}>
			<View style={{ paddingVertical: sizing.spacing(1), paddingHorizontal: sizing.spacing(2), display: 'flex', flexDirection: 'column', gap: sizing.spacing(2) }}>
				<View style={{
					paddingVertical: sizing.spacing(1),
					paddingHorizontal: sizing.spacing(2),
					display: 'flex',
					flexDirection: 'row',
					alignItems: 'center',
					backgroundColor: '#F2F5FA',
					border: 1,
					// border: '1px solid black',

					// border: '1px solid #BDC3C7',
					borderRadius: sizing.radius,
				}}>
					<Icon style={{ padding: 10 }} name="magnify" size={20} color={palette.textPrimary} />
					<TextInput
						style={{ flex: 1 }}
						onChangeText={setSearch}
						value={search}
						placeholder="Otsi laulu..."
					/>
					{!!search && (
						<TouchableOpacity onPress={() => setSearch('')}>
							<Icon style={{ padding: 10 }} name="close-circle-outline" size={20} color={palette.textPrimary} />
						</TouchableOpacity>
					)}
				</View>

				<View style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', }}>
					{Platform.OS === 'ios' ? (
						<TouchableOpacity
							onPress={openCategoryPicker}
							color={palette.primary}
							style={{
								height: 40,
								color: palette.primary,
								display: 'flex',
								flexDirection: 'row',
								justifyContent: 'space-between',
								alignItems: 'center',
								gap: 16,
							}}
						>
							<Text style={{ color: palette.primary, fontSize: sizing.fontSize(20) }}>{songCategories.find(({ value }) => value === category).label}</Text>
							<Icon name="arrow-expand-vertical" color={palette.primary} size={24} />
						</TouchableOpacity>
					) : (
						<Picker
							selectedValue={category}
							onValueChange={(itemValue) => setCategory(itemValue)}
							style={{ flex: 1, color: palette.primary }}
						>
							{songCategories.map(({ label, value }) => <Picker.Item key={value} label={label} value={value} />)}
						</Picker>
					)}
					<TouchableOpacity
						style={{
							width: 40,
							height: 40,
							display: 'flex',
							justifyContent: 'center',
							alignItems: 'center',
						}}
						onPress={() => setCategory(category === 'lemmikud' ? 'kõik' : 'lemmikud')}>
						<Icon name={category === 'lemmikud' ? 'heart' : 'heart-outline'} color={palette.primary} size={24} />
					</TouchableOpacity>
				</View>
			</View>

			<FlatList
				data={filteredSongs}
				renderItem={renderItem}
				keyExtractor={(item) => item.slug}
			/>
		</View>
	);
};

export default SongList;
