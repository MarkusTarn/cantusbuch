const fs = require('fs');
const cheerio = require('cheerio');

function sleep(ms) {
	return new Promise(resolve => setTimeout(resolve, ms));
}

function htmlToLyrics($, lyrics) {
	const normalizedLyrics = lyrics.clone();
	normalizedLyrics.find('br').replaceWith('\n');
	return normalizedLyrics.text().replace(/\n+$/g, '');
}

async function scrapeSongData(url, category) {
	try {
		const response = await fetch(url);
		const $ = cheerio.load(await response.text());
		const content = $('.leftcol');
		const title = content.find('h2');
		const author = content.find('h4');
		const lyrics = content.find('pre');

		return {
			title: title.text(),
			slug: title.text().trim().toLowerCase().replace(/[.,?!()\[\]]/g, '').replace(/\s+/g, '-'),
			author: author.text(),
			lyrics: htmlToLyrics($, lyrics),
			formatedLyrics: lyrics.prop('outerHTML'),
			chords: !!lyrics.attr('data-key'),
			bookmarked: category === 'ametlikud-laulud',
			category,
		};
	} catch (error) {
		console.error('Error fetching data:', error);
		return null;
	}
}

async function scrapeSongs() {
	const batchSize = 80;
	const delay = 5000;
	let songs = []
	let urls = []
	let currentCategory = null;

	try {
		/** Fetch songs page */
		const response = await fetch('https://sakala.ee/lauluraamat');
		const $ = cheerio.load(await response.text());

		/** Filter out song links along with their categories */
		$('.leftcol a').each((_index, element) => {
			const name = $(element).attr('name');
			const href = $(element).attr('href');

			if (name) {
				currentCategory = name;
			} else if (href && currentCategory) {
				urls.push({ url: `https://sakala.ee${href}`, category: currentCategory });
			}
		});

		/** Asyncronously fetch each song data in batches to not trigger denial of service protection */
		for (let i = 0; i < urls.length; i += batchSize) {
			const batch = urls.slice(i, i + batchSize);
			const songPromises = batch.map(song => scrapeSongData(song.url, song.category));
			const batchResults = await Promise.all(songPromises);
			songs.push(...batchResults);

			if (i + batchSize < urls.length) await sleep(delay);
		}

		/** Save data to json */
		fs.writeFile('songs.json', JSON.stringify(songs, null, 2), (err) => {
			if (err) {
				console.error('Error writing to file:', err);
			} else {
				console.log('Songs saved to song.json');
			}
		});
	} catch (error) {
		console.error('Error fetching songs:', error);
	}
}

if (require.main === module) {
	scrapeSongs();
}

module.exports = { htmlToLyrics };
