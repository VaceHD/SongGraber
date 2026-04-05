const axios = require('axios');
const cheerio = require('cheerio');
const internetRadio = require('node-internet-radio');
const db = require('./db');

/**
 * Pokušava da izvuče informaciju o pesmi sa sajta ili direktno iz strima.
 */
async function scrapeStation(url) {
  return new Promise(async (resolve) => {
    try {
      // 1. Pokušaj preko internet-radio (za Radio S1 i slične koji šalju metadata u strimu)
      internetRadio.getStationInfo(url, (error, station) => {
        if (!error && station && station.title) {
          // Naslov je obično u formatu "Artist - Song" ili "Artist-Song"
          const parts = station.title.split(/ - | -|- /);
          if (parts.length >= 2) {
            return resolve({ artist: parts[0].trim(), title: parts[1].trim() });
          } else if (station.title.includes('-')) {
             const parts2 = station.title.split('-');
             return resolve({ artist: parts2[0].trim(), title: parts2[1].trim() });
          }
        }

        // 2. Ako strim ne radi, pokušaj klasičan scraping sajta
        scrapeFromWebsite(url).then(resolve);
      });
    } catch (error) {
      scrapeFromWebsite(url).then(resolve);
    }
  });
}

async function scrapeFromWebsite(url) {
  try {
    const response = await axios.get(url, { 
      timeout: 5000,
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    
    const $ = cheerio.load(response.data);
    
    // Naxi.rs specifičnost
    if (url.includes('naxi.rs')) {
      const artist = $('.artist-name').first().text().trim();
      const title = $('.song-title').first().text().trim();
      if (artist && title) return { artist, title };
    }

    // Radio S1 (ako je url sajta, a ne strima)
    if (url.includes('radios1.rs')) {
       // Radio S1 često ima .current-song elemente
       const full = $('.current-song-info').text().trim() || $('.song-info').text().trim();
       if (full && full.includes('-')) {
          const [a, t] = full.split('-');
          return { artist: a.trim(), title: t.trim() };
       }
    }

    // Generički pokušaj
    const metaTitle = $('meta[property="og:title"]').attr('content');
    if (metaTitle && metaTitle.includes(' - ')) {
      const [artist, title] = metaTitle.split(' - ');
      return { artist: artist.trim(), title: title.trim() };
    }
    return null;
  } catch (err) {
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
        db.get(
          "SELECT artist, title FROM songs WHERE station_id = ? ORDER BY timestamp DESC LIMIT 1",
          [station.id],
          (err, lastSong) => {
            if (err) return console.error(err);

            const currentArtist = songInfo.artist.trim();
            const currentTitle = songInfo.title.trim();

            const isDuplicate = lastSong && 
                               lastSong.artist.toLowerCase().trim() === currentArtist.toLowerCase() && 
                               lastSong.title.toLowerCase().trim() === currentTitle.toLowerCase();

            if (!isDuplicate) {
              db.run(
                "INSERT INTO songs (station_id, artist, title) VALUES (?, ?, ?)",
                [station.id, currentArtist, currentTitle],
                (err) => {
                  if (err) console.error(err);
                  else console.log(`[Logovano] ${station.name}: ${currentArtist} - ${currentTitle}`);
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
