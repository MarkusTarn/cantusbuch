
import { useEffect, useState } from 'react'
// import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAsyncStorage } from '@react-native-async-storage/async-storage';
import songData from '../assets/songs.json';

const initialiseSongs = async () => {

}

const useSongs = () => {
	const [songs, setSongs] = useState(songData)
	// console.log('(_)_):::3 ~~~songs~~~', songs[1])
	const [favourites, setFavourites] = useState([])
	console.log('(_)_):::3 ~~~favourites~~~', favourites)
	const { getItem, setItem, removeItem } = useAsyncStorage('@bookmarked');

	// removeItem()
	const readFavouritesFromStorage = async () => {
		const favourites = await getItem(async (error, result) => {
			console.log('(_)_):::3 ~~~result~~~', result)
			if (!result && !error) {
				const defaultFavourites = songData.filter(({ category }) => category === 'ametlikud-laulud').map(({ slug }) => slug)
				writeFavouritesToStorage(defaultFavourites)
				console.log('(_)_):::3 ~~~defaultFavourites~~~', defaultFavourites)
				// setFavourites(defaultFavourites)
				// await setItem(JSON.stringify(defaultFavourites))
			}
		});
		console.log('(_)_):::3 ~~~favourites s~~~', favourites)

		setFavourites(JSON.parse(favourites) || []);
	};

	const writeFavouritesToStorage = async (newFavourites) => {
		await setItem(JSON.stringify(newFavourites));
		setFavourites(newFavourites);
	};

	useEffect(() => {
		readFavouritesFromStorage()
	}, []);

	// useEffect(() => {
	// 	writeFavouritesToStorage()
	// }, [favourites]);

	useEffect(() => {
		setSongs(songs.map((song) => ({ ...song, bookmarked: favourites.includes(song.slug) })))
		// setSongs((oldSongs) => oldSongs.map((song) => ...song, bookmarked: favourites.includes(song.slug))
	}, [favourites]);

	const getSongData = (songSlug) => songs.find(({ slug }) => slug === songSlug)

	const toggleFavourite = (songSlug) => {
		if (favourites.includes(songSlug)) writeFavouritesToStorage(favourites.filter(slug => slug !== songSlug))
		else writeFavouritesToStorage([...favourites, songSlug])

	};
	return { songs, getSongData, toggleFavourite }
}

export default useSongs


// useState default = songs
// useEffect readBookmarks