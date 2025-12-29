# BoardGameGeek Data Solutions

## Problem
BGG XML API now requires authentication (401 error), breaking game search functionality.

## Solution Options

---

## Option 1: Use BGG Data Dumps (RECOMMENDED)

### Overview
Import BGG's publicly available data dumps into your local database, eliminating dependency on their API.

### Data Sources

#### A. Official BGG Daily Rankings
- **URL**: https://boardgamegeek.com/data_dumps/bg_ranks
- **Format**: CSV
- **Updates**: Daily
- **Size**: ~5-10 MB per file
- **Data**: Game ID, Name, Rank, Rating, Number of Ratings

#### B. Community Data Dumps

1. **beefsack/bgg-ranking-historicals**
   - URL: https://github.com/beefsack/bgg-ranking-historicals
   - Historical ranking data (2016-2019+)
   - CSV format, ~3000+ daily snapshots

2. **leonardr/boardgamegeek-data-dump**
   - URL: https://github.com/leonardr/boardgamegeek-data-dump
   - Complete BGG database (annual dumps)
   - JSON format
   - Estimated size: 1-5 GB

3. **inaimathi/all-boardgames-ever**
   - URL: https://github.com/inaimathi/all-boardgames-ever
   - Full BGG database (raw + processed)
   - JSON format

### Database Size Estimate
- **150,000 games** (approximate total in BGG)
- **Basic data** (ID, name, year, players): ~50 MB
- **With descriptions**: ~500 MB
- **With images** (URLs only): ~600 MB
- **Total estimate**: 1-2 GB (nowhere near TB!)

### Implementation Steps

1. **Download Data Dump**
   ```bash
   # Clone one of the repos
   git clone https://github.com/leonardr/boardgamegeek-data-dump.git
   ```

2. **Create Local BGG Database**
   ```javascript
   // MongoDB schema
   const LocalBGGGameSchema = new mongoose.Schema({
     bggId: { type: Number, unique: true, required: true },
     title: { type: String, required: true },
     yearPublished: Number,
     designer: String,
     publisher: String,
     minPlayers: Number,
     maxPlayers: Number,
     playingTime: Number,
     minAge: Number,
     complexity: Number,
     description: String,
     imageUrl: String,
     bggRating: Number,
     rank: Number,
     categories: [String],
     mechanics: [String],
     lastUpdated: { type: Date, default: Date.now }
   });
   ```

3. **Import Script**
   ```javascript
   // server/scripts/import-bgg-data.js
   // Parse CSV/JSON and bulk insert into MongoDB
   ```

4. **Update Search Service**
   ```javascript
   // server/services/bggSearchService.js
   // Search local database instead of BGG API
   async searchGames(query, limit = 20, page = 1) {
     const regex = new RegExp(query, 'i');
     const games = await LocalBGGGame.find({
       title: regex
     })
     .sort({ bggRating: -1 }) // Sort by rating
     .limit(limit)
     .skip((page - 1) * limit);

     return {
       success: true,
       games: games,
       total: await LocalBGGGame.countDocuments({ title: regex })
     };
   }
   ```

### Pros
- ✅ No API dependency
- ✅ Fast searches (local database)
- ✅ No rate limits
- ✅ Offline capable
- ✅ Completely legal (using public data)
- ✅ Manageable size (1-2 GB)

### Cons
- ⚠️ Data becomes outdated (need periodic updates)
- ⚠️ Initial import takes time (~1 hour)
- ⚠️ Storage space needed (minimal: 1-2 GB)

### Maintenance
- **Weekly**: Download latest ranking CSV, update popular games
- **Monthly**: Full re-import from latest dump
- **Cost**: Free (all data is public)

---

## Option 2: Web Scraper

### Overview
Build a scraper to extract data directly from BGG web pages.

### Legal Considerations
BGG Terms of Service state:
> "Don't slam our servers with 'robots' or 'spiders'...automated system[s]"

**Acceptable use**:
- Reasonable delays (2-5 seconds between requests)
- User-Agent header identifying your app
- Respect robots.txt
- On-demand scraping (not bulk download)

### Implementation

```javascript
// server/services/bggScraperService.js
const axios = require('axios');
const cheerio = require('cheerio');

class BGGScraperService {
  constructor() {
    this.baseUrl = 'https://boardgamegeek.com';
    this.lastRequestTime = 0;
    this.minDelay = 3000; // 3 seconds between requests
  }

  async delayIfNeeded() {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;

    if (timeSinceLastRequest < this.minDelay) {
      await new Promise(resolve =>
        setTimeout(resolve, this.minDelay - timeSinceLastRequest)
      );
    }

    this.lastRequestTime = Date.now();
  }

  async searchGames(query) {
    await this.delayIfNeeded();

    try {
      // Search page
      const searchUrl = `${this.baseUrl}/geeksearch.php?action=search&objecttype=boardgame&q=${encodeURIComponent(query)}`;

      const response = await axios.get(searchUrl, {
        headers: {
          'User-Agent': 'AdventuresCodex/1.0 (Game Collection App)'
        }
      });

      // Parse HTML with cheerio
      const $ = cheerio.load(response.data);
      const games = [];

      // Extract game data from search results
      $('.collection_objectname').each((i, elem) => {
        const title = $(elem).text().trim();
        const link = $(elem).find('a').attr('href');
        const bggId = link ? link.match(/\/boardgame\/(\d+)/)?.[1] : null;

        if (bggId) {
          games.push({
            bggId: bggId,
            title: title,
            // More fields can be extracted from search results
          });
        }
      });

      return {
        success: true,
        games: games
      };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async getGameDetails(bggId) {
    await this.delayIfNeeded();

    try {
      const gameUrl = `${this.baseUrl}/boardgame/${bggId}`;

      const response = await axios.get(gameUrl, {
        headers: {
          'User-Agent': 'AdventuresCodex/1.0 (Game Collection App)'
        }
      });

      const $ = cheerio.load(response.data);

      // Extract detailed game info from page
      return {
        bggId: bggId,
        title: $('meta[property="og:title"]').attr('content'),
        description: $('meta[property="og:description"]').attr('content'),
        imageUrl: $('meta[property="og:image"]').attr('content'),
        // Extract more fields from page structure
      };

    } catch (error) {
      return null;
    }
  }
}

module.exports = new BGGScraperService();
```

### Pros
- ✅ Works immediately
- ✅ No data storage needed
- ✅ Always up-to-date
- ✅ No API authentication issues

### Cons
- ⚠️ Slower (3+ second delays)
- ⚠️ May break if BGG changes HTML structure
- ⚠️ Potentially violates BGG TOS if overused
- ⚠️ Requires cheerio package

### Risk Mitigation
- Implement aggressive caching
- Store scraped data locally
- Only scrape on user request
- Add rate limiting (max 20 requests/minute)

---

## Option 3: Hybrid Solution (BEST APPROACH)

### Overview
Combine data dump with on-demand scraping for best results.

### Architecture

```
User searches for "Catan"
    ↓
Check local database first
    ↓
  Found? → Return immediately (fast!)
    ↓ No
Scrape BGG page
    ↓
Cache result in local database
    ↓
Return to user
```

### Implementation Steps

1. **Import base data from dump** (~100k most popular games)
2. **Search local database first** (instant results)
3. **Scrape on-demand** for games not in cache
4. **Update weekly** from BGG rankings CSV

### Benefits
- ✅ Fast for popular games (99% of searches)
- ✅ Works for new/obscure games
- ✅ Minimal BGG load
- ✅ Self-improving cache
- ✅ Manageable storage (~2 GB)

### Maintenance
```bash
# Weekly cron job
0 2 * * 0 node server/scripts/update-bgg-cache.js
```

---

## Comparison Table

| Feature | Data Dump | Web Scraper | Hybrid |
|---------|-----------|-------------|--------|
| **Speed** | ⚡ Instant | 🐌 3-5s delay | ⚡ Instant (cached) |
| **Storage** | 📦 1-2 GB | 💾 Minimal | 📦 2-3 GB |
| **Up-to-date** | ⚠️ Periodic | ✅ Real-time | ✅ Real-time |
| **Legal risk** | ✅ Low | ⚠️ Medium | ✅ Low |
| **Maintenance** | 🔄 Weekly | 🔄 Monitor | 🔄 Minimal |
| **Reliability** | ✅ High | ⚠️ Medium | ✅ High |
| **Implementation** | 🛠️ Medium | 🛠️ Easy | 🛠️ Medium |

---

## Recommended Approach

**For development/learning**: Start with **Option 2 (Web Scraper)**
- Quick to implement
- Works immediately
- Learn about web scraping
- Can add caching layer later

**For production**: Use **Option 3 (Hybrid)**
- Import existing data dump as seed
- Scrape only when needed
- Best user experience
- Future-proof

---

## Next Steps

### Phase 1: Quick Fix (Web Scraper)
1. Install cheerio: `npm install cheerio`
2. Create `server/services/bggScraperService.js`
3. Update routes to use scraper
4. Test with popular games
5. **Time**: 2-3 hours

### Phase 2: Data Import (Long-term)
1. Download BGG data dump
2. Create import script
3. Build local search
4. Add update mechanism
5. **Time**: 1-2 days

### Phase 3: Hybrid System
1. Combine scraper + local DB
2. Implement smart caching
3. Add update jobs
4. Monitor performance
5. **Time**: 2-3 days

---

## Resources

### Data Dumps
- https://boardgamegeek.com/data_dumps/bg_ranks (official)
- https://github.com/leonardr/boardgamegeek-data-dump
- https://github.com/inaimathi/all-boardgames-ever

### Libraries
- **cheerio**: HTML parsing (like jQuery for Node.js)
- **puppeteer**: If you need JavaScript rendering
- **axios**: HTTP requests

### BGG Resources
- BGG Terms of Service: https://boardgamegeek.com/terms
- BGG Data Mining Wiki: https://boardgamegeek.com/wiki/page/Data_Mining

---

**Recommendation**: Start with the **web scraper** today to restore functionality, then migrate to **hybrid approach** over the next week for best long-term solution.

**Storage**: You'll need 2-5 GB maximum, not TB!

**Legal**: Using public data dumps is completely legal. Respectful web scraping is borderline but acceptable if done carefully.
