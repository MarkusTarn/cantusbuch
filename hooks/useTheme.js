
import { useEffect, useState } from 'react'
import { useAsyncStorage } from '@react-native-async-storage/async-storage';

const defaultTheme = {
	palette: {
		primary: '#986ABC',
		secondary: '#596E95',
		background: '#E5E5E5',
		// background: '#F2F5FA',
		textPrimary: '#586E75',
		// textPrimary: '#666666'
	},
	sizing: {
		spacing: (value) => 8 * value,
		fontSize: (value) => 1 * value,
		radius: 5,
	},
	shadows: {
		outset: '-1px -1px 3px #FFFFFF, 1.5px 1.5px 3px rgba(174, 174, 192, 0.4)',
		// outset: {
		// 	shadowOffset: {
		// 		width: shadowOffsetWidth,
		// 		height: -shadowOffsetHeight,
		// 	},
		// 	shadowOpacity,
		// 	shadowRadius,
		// },
		inset: '4px 4px 8px rgba(255, 255, 255, 0.75), inset 2px 2px 8px #BDC3C7'
	}
}

const useTheme = () => {
	const [theme, setTheme] = useState(defaultTheme)
	const { getItem, setItem } = useAsyncStorage('@settings');

	const readThemeSettingsFromStorage = async () => {
		const savedTheme = await getItem();

		if (savedTheme) setTheme(JSON.parse(savedTheme));
	};

	const writeThemeSettingsToStorage = async (newSettings) => {
		await setItem(JSON.stringify(newSettings));
		setTheme(newSettings);
	};

	useEffect(() => {
		readThemeSettingsFromStorage()
	}, []);

	const changeTheme = (newSettings) => writeThemeSettingsToStorage(newSettings);

	return { theme, changeTheme }
}

export default useTheme
