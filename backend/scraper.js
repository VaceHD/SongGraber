const axios = require('axios');
const cheerio = require('cheerio');
const db = require('./db');

/**
 * Pokušava da izvuče informaciju o pesmi sa sajta ili API-ja stanice.
 * @param {string} url 
 * @returns {Promise<{artist: string, title: string}|null>}
 */
async function scrapeStation(url) {
  try {
    const response = await axios.get(url, { 
      timeout: 10000,
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    
    const $ = cheerio.load(response.data);
    
    // Specifična pravila za naxi.rs (iz primera korisnika)
    if (url.includes('naxi.rs')) {
      // Naxi koristi .artist-name i .song-title na /live stranici
      const artist = $('.artist-name').first().text().trim();
      const title = $('.song-title').first().text().trim();
      
      if (artist && title) return { artist, title };
    }

    // Generički pokušaj (Meta tagovi ili uobičajeni selektori)
    const metaTitle = $('meta[property="og:title"]').attr('content');
    if (metaTitle && metaTitle.includes(' - ')) {
      const [artist, title] = metaTitle.split(' - ');
      return { artist: artist.trim(), title: title.trim() };
    }
  } catch (error) {
    console.error(`Greška pri skrapovanju ${url}:`, error.message);
    return null;
  }
}

/**
 * Proverava nove pesme za sve aktivne stanice.
 */
async function pollStations() {
  db.all("SELECT * FROM stations WHERE monitoring_active = 1", async (err, stations) => {
    if (err) return console.error(err);

    for (const station of stations) {
      const songInfo = await scrapeStation(station.url);
      
      if (songInfo && songInfo.artist && songInfo.title) {
        // Provera poslednje pesme da se izbegnu duplikati
        db.get(
          "SELECT artist, title FROM songs WHERE station_id = ? ORDER BY timestamp DESC LIMIT 1",
          [station.id],
          (err, lastSong) => {
            if (err) return console.error(err);

            const isDuplicate = lastSong && 
                               lastSong.artist === songInfo.artist && 
                               lastSong.title === songInfo.title;

            if (!isDuplicate) {
              db.run(
                "INSERT INTO songs (station_id, artist, title) VALUES (?, ?, ?)",
                [station.id, songInfo.artist, songInfo.title],
                (err) => {
                  if (err) console.error(err);
                  else console.log(`[Logovano] ${station.name}: ${songInfo.artist} - ${songInfo.title}`);
                }
              );
            }
          }
        );
      }
      
      db.run("UPDATE stations SET last_monitored = CURRENT_TIMESTAMP WHERE id = ?", [station.id]);
    }
  });
}

module.exports = { pollStations, scrapeStation };
