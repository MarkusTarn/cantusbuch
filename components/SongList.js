import React, { useCallback, useState } from 'react';
import {
	ActionSheetIOS,
	View,
	Text,
	StyleSheet,
	TouchableOpacity,
	FlatList,
	TextInput,
	ToastAndroid,
	Platform,
	Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFonts } from 'expo-font';
import { Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Picker } from '@react-native-picker/picker';
import * as SplashScreen from 'expo-splash-screen';

// import songData from '../songs.json';
import useSongs from '../hooks/useSongs';
import useTheme from '../hooks/useTheme';

const categories = [
	{ label: "Kõik laulud", value: "kõik" },
	{ label: "Ametlikud laulud", value: "ametlikud-laulud" },
	{ label: "Hümnid", value: "hümnid" },
	{ label: "Eestikeelsed laulud", value: "eestikeelsed-laulud" },
	{ label: "Võõrkeelsed laulud", value: "võõrkeelsed-laulud" },
	{ label: "Jõulu- ja kirikulaulud", value: "jõulu--ja-kirikulaulud" },
	{ label: "Akordidega", value: "akordidega" },
	{ label: "Lemmikud", value: "lemmikud" },
]

// const theme = {
// 	palette: {
// 		background: '#F2F5FA',
// 	},
// 	spacing: {
// 		spacing: '8px',
// 		fontSize: 1,
// 		radius: '5px',
// 	},
// 	shadow: {
// 		outset: '-1px -1px 3px #FFFFFF, 1.5px 1.5px 3px rgba(174, 174, 192, 0.4)',
// 		inset: '4px 4px 8px rgba(255, 255, 255, 0.75), inset 2px 2px 8px #BDC3C7'
// 	}
// }


const SongList = ({ navigation }) => {
	const [search, setSearch] = useState('');
	// const [songs, setSongs] = useState(songData);
	const [category, setCategory] = useState('kõik');
	const { songs } = useSongs();
	const { theme: { palette, sizing, shadows } } = useTheme();

	navigation.setOptions({
		headerShown: false,
		headerTitle: '',
	})

	const [fontsLoaded] = useFonts({ Inter_600SemiBold });

	const onLayoutRootView = useCallback(async () => {
		if (fontsLoaded) await SplashScreen.hideAsync();
	}, [fontsLoaded]);

	if (!fontsLoaded) return null;

	const filteredSongs = songs.filter((song) =>
		song.title.toLowerCase().includes(search.toLowerCase()) || song.lyrics.toLowerCase().includes(search.toLowerCase())
	).filter((song) => {
		if (category === 'kõik') return true;
		else if (category === 'lemmikud') return song.bookmarked;
		else if (category === 'akordidega') return song.chords;
		else return song.category === category;
	});

	const openCategoryPicker = () => {
		if (Platform.OS === 'android') {
			<Picker
				selectedValue={category}
				onValueChange={(itemValue) => setCategory(itemValue)}
				style={styles.picker}
			// mode={'dropdown'}
			>
				{categories.map(({ label, value }) => <Picker.Item key={value} label={label} value={value} />)}
			</Picker>
		} else {
			ActionSheetIOS.showActionSheetWithOptions({ cancelButtonIndex: 0, options: categories.map(({ label }) => label) }, buttonIndex => {
				setCategory(categories[buttonIndex].value)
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
		<View style={{ paddingTop: sizing.spacing(7), flex: 1, backgroundColor: palette.background }}>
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
					<TouchableOpacity
						onPress={openCategoryPicker}
						color={palette.primary}
						style={{
							// width: 40,
							height: 40,
							color: palette.primary,
							display: 'flex',
							flexDirection: 'row',
							justifyContent: 'space-between',
							alignItems: 'center',
							gap: 16,
						}}
					>
						<Text style={{ color: palette.primary, fontSize: sizing.fontSize(20) }}>{categories.find(({ value }) => value === category).label}</Text>
						<Icon name="arrow-expand-vertical" color={palette.primary} size={24} />
					</TouchableOpacity>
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
