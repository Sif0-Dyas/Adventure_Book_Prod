# INSTRUCTIONS: Implement BGG Search Fix

## Context

**Date**: 2025-10-30
**Issue**: BoardGameGeek XML API now requires authentication (returns 401), breaking game search functionality in the Adventure Book application.
**Solution**: Implement web scraper + local database hybrid approach.
**Related Documents**:
- `BGG_API_ISSUE.md` - Problem documentation
- `BGG_SOLUTION_OPTIONS.md` - Solution analysis

---

## Project Information

**Project**: Adventure Book Refactor Project (Adventure Book)
**Location**: `/Users/aavalo/Work Coding/PersonalDev/Adventure Book Refactor Project`
**Stack**: Node.js, Express, MongoDB, React
**Current Status**: BGG search broken, manual entry works fine

### Key Files
- `server/services/bggSearchService.js` - Current BGG API service (broken)
- `server/routes/bgg.routes.js` - BGG search routes
- `server/controllers/` - Controller logic
- `client/src/` - React frontend

---

## Implementation Plan

### Phase 1: Web Scraper (Quick Fix)
**Goal**: Restore BGG search functionality using web scraping
**Time Estimate**: 2-3 hours
**Priority**: HIGH - Implement this first

### Phase 2: Local Database (Long-term)
**Goal**: Import BGG data dump for faster searches
**Time Estimate**: 1-2 days
**Priority**: MEDIUM - Implement after server deployment

### Phase 3: Hybrid System (Optimal)
**Goal**: Combine local DB with on-demand scraping
**Time Estimate**: 2-3 days
**Priority**: LOW - Enhancement after Phase 2

---

## PHASE 1: Web Scraper Implementation

### Step 1: Install Dependencies

```bash
cd "/Users/aavalo/Work Coding/PersonalDev/Adventure Book Refactor Project/server"
npm install cheerio --save
```

**Package**: `cheerio` - jQuery-like HTML parsing for Node.js

### Step 2: Create Web Scraper Service

**File**: `server/services/bggScraperService.js`

```javascript
/**
 * BoardGameGeek Web Scraper Service
 *
 * This service scrapes BGG web pages directly to bypass API authentication issues.
 * Implements respectful rate limiting and caching.
 */

const axios = require('axios');
const cheerio = require('cheerio');
const logger = require('../config/logger.config');

class BGGScraperService {
    constructor() {
        this.baseUrl = 'https://boardgamegeek.com';
        this.lastRequestTime = 0;
        this.minDelay = 3000; // 3 seconds between requests (respectful)
        this.cache = new Map();
        this.cacheTimeout = 24 * 60 * 60 * 1000; // 24 hours
    }

    /**
     * Enforce rate limiting to respect BGG servers
     */
    async delayIfNeeded() {
        const now = Date.now();
        const timeSinceLastRequest = now - this.lastRequestTime;

        if (timeSinceLastRequest < this.minDelay) {
            const delayTime = this.minDelay - timeSinceLastRequest;
            logger.debug(`Rate limiting: waiting ${delayTime}ms`);
            await new Promise(resolve => setTimeout(resolve, delayTime));
        }

        this.lastRequestTime = Date.now();
    }

    /**
     * Search for board games on BGG
     * @param {string} query - Search query
     * @param {number} limit - Maximum results (default: 20)
     * @returns {Promise<Object>} Search results
     */
    async searchGames(query, limit = 20) {
        if (!query || query.trim().length < 2) {
            return {
                success: false,
                error: 'Search query must be at least 2 characters'
            };
        }

        const cacheKey = `search_${query.toLowerCase().trim()}_${limit}`;

        // Check cache first
        if (this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.cacheTimeout) {
                logger.debug(`Returning cached results for: ${query}`);
                return cached.data;
            }
            this.cache.delete(cacheKey);
        }

        try {
            await this.delayIfNeeded();

            logger.info(`Scraping BGG search for: "${query}"`);

            // BGG search URL
            const searchUrl = `${this.baseUrl}/geeksearch.php`;

            const response = await axios.get(searchUrl, {
                params: {
                    action: 'search',
                    objecttype: 'boardgame',
                    q: query
                },
                headers: {
                    'User-Agent': 'AdventuresCodex/1.0 (Board Game Collection App; Contact: your-email@example.com)',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                    'Accept-Language': 'en-US,en;q=0.5'
                },
                timeout: 15000
            });

            // Parse HTML
            const $ = cheerio.load(response.data);
            const games = [];

            // Extract game data from search results
            // BGG search results are in table rows
            $('tr[id^="row_"]').each((i, elem) => {
                if (games.length >= limit) return false; // Stop when limit reached

                const $row = $(elem);

                // Extract game link and ID
                const $link = $row.find('a.primary');
                const href = $link.attr('href');
                const title = $link.text().trim();

                if (!href || !title) return; // Skip if no link/title

                const bggIdMatch = href.match(/\/boardgame(?:expansion)?\/(\d+)/);
                if (!bggIdMatch) return; // Skip if can't extract ID

                const bggId = bggIdMatch[1];

                // Extract year
                const yearText = $row.find('.collection_year').text().trim();
                const year = yearText ? parseInt(yearText.replace(/[()]/g, '')) : null;

                games.push({
                    id: `bgg-${bggId}`,
                    bggId: bggId,
                    title: title,
                    yearPublished: year,
                    source: 'bgg-scraper'
                });
            });

            logger.info(`Found ${games.length} games for query: "${query}"`);

            const result = {
                success: true,
                games: games,
                total: games.length,
                query: query
            };

            // Cache the result
            this.cache.set(cacheKey, {
                data: result,
                timestamp: Date.now()
            });

            return result;

        } catch (error) {
            logger.error(`BGG scraper error for "${query}":`, error.message);

            return {
                success: false,
                error: `Failed to search BoardGameGeek: ${error.message}`
            };
        }
    }

    /**
     * Get detailed information for a specific game
     * @param {string} bggId - BoardGameGeek game ID
     * @returns {Promise<Object>} Game details
     */
    async getGameDetails(bggId) {
        const cacheKey = `game_${bggId}`;

        // Check cache
        if (this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.cacheTimeout) {
                logger.debug(`Returning cached game details for BGG ID: ${bggId}`);
                return cached.data;
            }
            this.cache.delete(cacheKey);
        }

        try {
            await this.delayIfNeeded();

            logger.info(`Scraping game details for BGG ID: ${bggId}`);

            const gameUrl = `${this.baseUrl}/boardgame/${bggId}`;

            const response = await axios.get(gameUrl, {
                headers: {
                    'User-Agent': 'AdventuresCodex/1.0 (Board Game Collection App)',
                    'Accept': 'text/html'
                },
                timeout: 15000
            });

            const $ = cheerio.load(response.data);

            // Extract game details from meta tags and page structure
            const game = {
                bggId: bggId,
                title: $('meta[property="og:title"]').attr('content') || '',
                description: $('meta[property="og:description"]').attr('content') || '',
                imageUrl: $('meta[property="og:image"]').attr('content') || '',
                yearPublished: null,
                designer: '',
                publisher: '',
                minPlayers: null,
                maxPlayers: null,
                playingTime: null,
                minAge: null,
                source: 'bgg-scraper-detail'
            };

            // Try to extract more detailed info from page structure
            // Note: BGG's HTML structure may change, so this is fragile
            $('.gameplay-item-primary').each((i, elem) => {
                const text = $(elem).text().trim();

                if (text.includes('Players')) {
                    const match = text.match(/(\d+)[-–](\d+)/);
                    if (match) {
                        game.minPlayers = parseInt(match[1]);
                        game.maxPlayers = parseInt(match[2]);
                    }
                }

                if (text.includes('Play Time')) {
                    const match = text.match(/(\d+)/);
                    if (match) {
                        game.playingTime = parseInt(match[1]);
                    }
                }

                if (text.includes('Age')) {
                    const match = text.match(/(\d+)/);
                    if (match) {
                        game.minAge = parseInt(match[1]);
                    }
                }
            });

            logger.info(`Successfully scraped details for: ${game.title}`);

            // Cache the result
            this.cache.set(cacheKey, {
                data: game,
                timestamp: Date.now()
            });

            return game;

        } catch (error) {
            logger.error(`Failed to scrape game details for BGG ID ${bggId}:`, error.message);
            return null;
        }
    }

    /**
     * Clean expired cache entries
     */
    cleanCache() {
        const now = Date.now();
        for (const [key, value] of this.cache.entries()) {
            if (now - value.timestamp > this.cacheTimeout) {
                this.cache.delete(key);
            }
        }
    }
}

// Clean cache every hour
const scraperService = new BGGScraperService();
setInterval(() => scraperService.cleanCache(), 60 * 60 * 1000);

module.exports = scraperService;
```

### Step 3: Update BGG Routes to Use Scraper

**File**: `server/routes/bgg.routes.js`

Add at the top of the file:

```javascript
// Import the scraper service as fallback
const bggScraperService = require('../services/bggScraperService');
```

Update the search route to use scraper:

```javascript
// Search BoardGameGeek by game name
router.get('/search', asyncHandler(async (req, res) => {
    const { q: query, limit = 20, page = 1 } = req.query;

    if (!query) {
        throw new AppError('Query parameter "q" is required', 400);
    }

    if (query.trim().length < 2) {
        throw new AppError('Search query must be at least 2 characters long', 400);
    }

    // Try API first, fallback to scraper
    let result = await bggSearchService.searchGames(query.trim(), parseInt(limit), parseInt(page));

    // If API fails (401 error), use scraper
    if (!result.success && result.error.includes('401')) {
        logger.info('BGG API failed, using web scraper fallback');
        result = await bggScraperService.searchGames(query.trim(), parseInt(limit));
    }

    if (result.success) {
        res.json({
            success: true,
            games: result.games,
            total: result.total || result.games.length,
            totalPages: Math.ceil((result.total || result.games.length) / parseInt(limit)),
            currentPage: parseInt(page),
            hasMore: false,
            query: query.trim(),
            source: result.games[0]?.source || 'bgg'
        });
    } else {
        throw new AppError(result.error, 400);
    }
}));
```

### Step 4: Test the Scraper

```bash
# Restart the server
cd "/Users/aavalo/Work Coding/PersonalDev/Adventure Book Refactor Project"
docker-compose restart server

# Wait for server to start
sleep 5

# Test the endpoint
curl -s "http://localhost:8002/api/bgg/search?q=catan&limit=5" | python3 -m json.tool
```

**Expected Output**: JSON with game results

### Step 5: Update Frontend (Optional)

If needed, add a notice in the frontend that searches may be slower:

```javascript
// In AddGame.jsx or similar
<p className="text-sm text-gray-500">
  Searching BoardGameGeek... (may take 3-5 seconds)
</p>
```

---

## PHASE 2: Local Database Import

### Prerequisites
- Server deployed to permanent hardware
- Sufficient storage (5-10 GB recommended)
- Stable internet connection for initial download

### Step 1: Download BGG Data Dump

```bash
# Option A: Use existing GitHub repo
cd "/Users/aavalo/Work Coding/PersonalDev/Adventure Book Refactor Project/server"
mkdir -p data/bgg
cd data/bgg

# Clone data repository (choose one)
git clone https://github.com/leonardr/boardgamegeek-data-dump.git
# OR
git clone https://github.com/inaimathi/all-boardgames-ever.git

# Option B: Download BGG daily rankings CSV
wget https://boardgamegeek.com/data_dumps/bg_ranks
```

### Step 2: Create Local BGG Game Schema

**File**: `server/models/localBGGGame.model.js`

```javascript
const mongoose = require('mongoose');

const LocalBGGGameSchema = new mongoose.Schema({
    bggId: {
        type: Number,
        unique: true,
        required: true,
        index: true
    },
    title: {
        type: String,
        required: true,
        index: true
    },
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
    thumbnailUrl: String,
    bggRating: Number,
    rank: Number,
    numRatings: Number,
    categories: [String],
    mechanics: [String],
    isExpansion: {
        type: Boolean,
        default: false
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Text search index for title
LocalBGGGameSchema.index({ title: 'text' });

// Compound index for common queries
LocalBGGGameSchema.index({ bggRating: -1, rank: 1 });

module.exports = mongoose.model('LocalBGGGame', LocalBGGGameSchema);
```

### Step 3: Create Import Script

**File**: `server/scripts/import-bgg-data.js`

```javascript
#!/usr/bin/env node
/**
 * Import BGG data dump into local MongoDB
 * Usage: node server/scripts/import-bgg-data.js
 */

const mongoose = require('mongoose');
const fs = require('fs');
const csv = require('csv-parser');
const LocalBGGGame = require('../models/localBGGGame.model');
const logger = require('../config/logger.config');

// MongoDB connection (use environment variables or .env)
const MONGO_URI = process.env.MONGO_URI ||
    `mongodb://${process.env.MONGO_APP_USER}:${process.env.MONGO_APP_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}?authSource=${process.env.DB_NAME}`;

async function importBGGData(csvFilePath) {
    try {
        console.log('🎲 BGG Data Import Tool');
        console.log('='.repeat(60));

        // Connect to MongoDB
        console.log('Connecting to MongoDB...');
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected\n');

        // Clear existing data (optional)
        const shouldClear = process.argv.includes('--clear');
        if (shouldClear) {
            console.log('Clearing existing BGG data...');
            await LocalBGGGame.deleteMany({});
            console.log('✅ Cleared\n');
        }

        // Read and parse CSV
        const games = [];
        let lineCount = 0;

        console.log(`Reading CSV file: ${csvFilePath}`);

        await new Promise((resolve, reject) => {
            fs.createReadStream(csvFilePath)
                .pipe(csv())
                .on('data', (row) => {
                    lineCount++;

                    // Map CSV columns to schema
                    // Adjust field names based on your CSV structure
                    const game = {
                        bggId: parseInt(row.id || row.bggId),
                        title: row.name || row.title,
                        yearPublished: row.year ? parseInt(row.year) : null,
                        rank: row.rank ? parseInt(row.rank) : null,
                        bggRating: row.rating ? parseFloat(row.rating) : null,
                        numRatings: row.numRatings ? parseInt(row.numRatings) : null,
                        // Add more fields as available
                    };

                    if (game.bggId && game.title) {
                        games.push(game);
                    }

                    // Progress indicator
                    if (lineCount % 1000 === 0) {
                        process.stdout.write(`\rProcessed ${lineCount} lines...`);
                    }
                })
                .on('end', resolve)
                .on('error', reject);
        });

        console.log(`\n\n✅ Parsed ${games.length} valid games from CSV\n`);

        // Bulk insert into MongoDB
        console.log('Importing into MongoDB...');

        const batchSize = 1000;
        let imported = 0;

        for (let i = 0; i < games.length; i += batchSize) {
            const batch = games.slice(i, i + batchSize);

            try {
                await LocalBGGGame.insertMany(batch, {
                    ordered: false, // Continue on duplicate key errors
                    lean: true
                });
                imported += batch.length;
            } catch (error) {
                // Some duplicates are expected
                if (error.code === 11000) {
                    imported += batch.filter(g => !error.writeErrors?.some(e =>
                        e.err.op.bggId === g.bggId
                    )).length;
                } else {
                    throw error;
                }
            }

            process.stdout.write(`\rImported ${imported}/${games.length} games...`);
        }

        console.log('\n\n✅ Import complete!');
        console.log(`   Total games: ${imported}`);
        console.log(`   Database: ${process.env.DB_NAME}`);
        console.log(`   Collection: localbgggames\n`);

        // Create indexes
        console.log('Creating indexes...');
        await LocalBGGGame.createIndexes();
        console.log('✅ Indexes created\n');

        await mongoose.connection.close();
        console.log('Disconnected from MongoDB\n');
        process.exit(0);

    } catch (error) {
        console.error('❌ Import failed:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

// Get CSV file path from command line
const csvFilePath = process.argv[2];

if (!csvFilePath) {
    console.log('Usage: node import-bgg-data.js <path-to-csv> [--clear]');
    console.log('');
    console.log('Example:');
    console.log('  node import-bgg-data.js data/bgg/bg_ranks.csv');
    console.log('  node import-bgg-data.js data/bgg/games.csv --clear');
    process.exit(1);
}

if (!fs.existsSync(csvFilePath)) {
    console.error(`❌ File not found: ${csvFilePath}`);
    process.exit(1);
}

importBGGData(csvFilePath);
```

**Install csv-parser:**
```bash
npm install csv-parser --save
```

### Step 4: Run Import

```bash
# Make script executable
chmod +x server/scripts/import-bgg-data.js

# Run import (adjust path to your CSV)
node server/scripts/import-bgg-data.js server/data/bgg/bg_ranks.csv --clear
```

### Step 5: Update Search Service to Use Local DB

**File**: `server/services/localBGGSearchService.js`

```javascript
const LocalBGGGame = require('../models/localBGGGame.model');
const logger = require('../config/logger.config');

class LocalBGGSearchService {
    async searchGames(query, limit = 20, page = 1) {
        try {
            const skip = (page - 1) * limit;

            // Use MongoDB text search
            const results = await LocalBGGGame
                .find(
                    { $text: { $search: query } },
                    { score: { $meta: 'textScore' } }
                )
                .sort({ score: { $meta: 'textScore' }, bggRating: -1 })
                .limit(limit)
                .skip(skip)
                .lean();

            const total = await LocalBGGGame.countDocuments({
                $text: { $search: query }
            });

            return {
                success: true,
                games: results.map(game => ({
                    id: `bgg-${game.bggId}`,
                    bggId: game.bggId.toString(),
                    title: game.title,
                    yearPublished: game.yearPublished,
                    designer: game.designer,
                    publisher: game.publisher,
                    minPlayers: game.minPlayers,
                    maxPlayers: game.maxPlayers,
                    playingTime: game.playingTime,
                    minAge: game.minAge,
                    complexity: game.complexity,
                    description: game.description,
                    imageUrl: game.imageUrl,
                    bggRating: game.bggRating,
                    source: 'local-db'
                })),
                total: total,
                totalPages: Math.ceil(total / limit),
                currentPage: page
            };

        } catch (error) {
            logger.error('Local BGG search error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
}

module.exports = new LocalBGGSearchService();
```

### Step 6: Update Routes to Use Local DB First

In `server/routes/bgg.routes.js`:

```javascript
const localBGGSearchService = require('../services/localBGGSearchService');

router.get('/search', asyncHandler(async (req, res) => {
    const { q: query, limit = 20, page = 1 } = req.query;

    // ... validation ...

    // Priority: Local DB > Scraper > API
    let result;

    // Try local database first
    result = await localBGGSearchService.searchGames(query.trim(), parseInt(limit), parseInt(page));

    // If no results in local DB, try scraper
    if (result.success && result.games.length === 0) {
        logger.info('No results in local DB, trying scraper');
        result = await bggScraperService.searchGames(query.trim(), parseInt(limit));
    }

    // ... return results ...
}));
```

---

## PHASE 3: Hybrid System Enhancements

### Weekly Update Job

**File**: `server/scripts/update-bgg-cache.js`

```javascript
// Cron job to update popular games weekly
// Downloads latest rankings CSV and updates database
```

### On-Demand Enrichment

When scraper finds a new game, automatically add it to local database for future searches.

---

## Testing Checklist

### Phase 1 (Scraper)
- [ ] Cheerio installed
- [ ] Scraper service created
- [ ] Routes updated
- [ ] Server restarts without errors
- [ ] Search for "Catan" returns results
- [ ] Search for "Wingspan" returns results
- [ ] Rate limiting works (3-second delays)
- [ ] Cache works (second search is instant)

### Phase 2 (Local DB)
- [ ] CSV data downloaded
- [ ] Import script created
- [ ] csv-parser installed
- [ ] Model created with indexes
- [ ] Import runs successfully
- [ ] Database contains games
- [ ] Search service queries local DB
- [ ] Routes prioritize local DB
- [ ] Searches are fast (<100ms)

### Phase 3 (Hybrid)
- [ ] Local DB searched first
- [ ] Scraper used as fallback
- [ ] Scraped results cached in DB
- [ ] Update jobs scheduled
- [ ] Monitoring in place

---

## Troubleshooting

### Scraper Issues

**Problem**: "Scraper returns empty results"
**Solution**: BGG HTML structure may have changed. Inspect page source and update cheerio selectors.

**Problem**: "Too slow (5+ seconds)"
**Solution**: Reduce minDelay to 2000ms (2 seconds), but monitor for rate limiting.

**Problem**: "BGG returns 403 Forbidden"
**Solution**: Change User-Agent header, add more realistic browser headers.

### Import Issues

**Problem**: "Import script crashes"
**Solution**: Check CSV format, reduce batch size to 500.

**Problem**: "Duplicate key errors"
**Solution**: This is normal, script continues. Use `--clear` flag to start fresh.

**Problem**: "Out of memory"
**Solution**: Process CSV in smaller chunks, don't load entire file into memory.

---

## Monitoring & Maintenance

### Monitor Scraper Health
```bash
# Check server logs for scraper usage
docker-compose logs server | grep "bgg-scraper"
```

### Monitor Database Size
```javascript
// In mongo shell
db.localbgggames.stats()
db.localbgggames.count()
```

### Update Schedule
- **Daily**: Check if BGG API is working again
- **Weekly**: Download latest rankings CSV, update top 1000 games
- **Monthly**: Full re-import of data dump

---

## Success Criteria

✅ **Phase 1 Complete When**:
- BGG search returns results
- Response time: 3-5 seconds
- No errors in logs
- Users can add games from BGG

✅ **Phase 2 Complete When**:
- Local database has 100k+ games
- Search response time: <100ms
- Search works offline
- Data is reasonably current

✅ **Phase 3 Complete When**:
- 95%+ searches hit local cache
- New games auto-populate cache
- Weekly updates run automatically
- Monitoring dashboard shows health

---

## Rollback Plan

If scraper causes issues:

1. **Quick Fix**: Comment out scraper fallback in routes
2. **Revert**: Restore original `bggSearchService.js` from git
3. **Communicate**: Add UI message that BGG search is temporarily unavailable

---

## Future Enhancements

- [ ] Admin dashboard to monitor BGG data freshness
- [ ] User-submitted game data for missing games
- [ ] Integration with other game databases (IGDB, etc.)
- [ ] Image caching to local server
- [ ] BGG API monitoring to auto-switch back when fixed

---

## Contact & Resources

**BGG Forums**: https://boardgamegeek.com/guild/1229
**BGG API Status**: Check manually at https://boardgamegeek.com/xmlapi2/search?query=test
**Data Dumps**: https://github.com/leonardr/boardgamegeek-data-dump

---

**Last Updated**: 2025-10-30
**Document Version**: 1.0
**Status**: Ready for implementation on permanent server
