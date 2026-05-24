const cheerio = require('cheerio');

const { htmlToLyrics } = require('../scraper');

describe('scraper utilities', () => {
  it('preserves HTML line breaks in scraped lyrics', () => {
    const $ = cheerio.load(
      '<pre id="transp">Immanual Kant was a real pissant<br>Who was very rarely stable<br><br>Heidegger</pre>',
    );

    expect(htmlToLyrics($, $('pre'))).toBe(
      ['Immanual Kant was a real pissant', 'Who was very rarely stable', '', 'Heidegger'].join('\n'),
    );
  });
});