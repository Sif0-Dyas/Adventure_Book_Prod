const axios = require('axios');
const xml2js = require('xml2js');
const https = require('https');
const logger = require('../config/logger.config');

// Get axios instance with current bearer token
// This function is called on each request to ensure we always use the latest token
const getAxiosInstance = () => {
    const headers = {
        'User-Agent': 'AdventureBook/1.0 (Board Game Collection App)'
    };

    // Add bearer token if available
    if (process.env.BGG_BEARER_TOKEN) {
        headers['Authorization'] = `Bearer ${process.env.BGG_BEARER_TOKEN}`;
    }

    return axios.create({
        httpsAgent: new https.Agent({
            // Secure SSL configuration - only allow valid certificates
            rejectUnauthorized: true,
            // Set minimum TLS version
            secureProtocol: 'TLSv1_2_method'
        }),
        timeout: 15000, // Increased timeout for reliable connections
        headers
    });
};

class BGGSearchService {
    constructor() {
        this.baseUrl = 'https://boardgamegeek.com/xmlapi2';
        this.searchCache = new Map();
        this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
        this.lastRequestTime = 0;
        this.minRequestInterval = 1000; // 1 second between requests to respect BGG API limits

        // Warn if BGG bearer token is not configured
        if (!process.env.BGG_BEARER_TOKEN) {
            logger.warn('BGG_BEARER_TOKEN not configured. BGG API requests may fail with 401 Unauthorized.');
        } else {
            logger.info('BGG API authentication configured with bearer token');
        }
    }

    // Helper method to add delay between BGG API requests
    async delayIfNeeded() {
        const now = Date.now();
        const timeSinceLastRequest = now - this.lastRequestTime;
        
        if (timeSinceLastRequest < this.minRequestInterval) {
            const delayTime = this.minRequestInterval - timeSinceLastRequest;
            await new Promise(resolve => setTimeout(resolve, delayTime));
        }
        
        this.lastRequestTime = Date.now();
    }

    // Search for board games using BGG XML API2
    async searchGames(query, limit = 20, page = 1) {
        if (!query || query.trim().length < 2) {
            return {
                success: false,
                error: 'Search query must be at least 2 characters long'
            };
        }

        const originalQuery = query.trim();
        const cacheKey = `search_${originalQuery.toLowerCase()}_${limit}_${page}`;
        
        // Check cache
        if (this.searchCache.has(cacheKey)) {
            const cached = this.searchCache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.cacheTimeout) {
                return cached.data;
            } else {
                this.searchCache.delete(cacheKey);
            }
        }

        try {
            logger.debug(`Searching BGG for: "${originalQuery}"`);
            
            // Check if this is a search for a very popular game that might not appear in XML search
            const directGameId = this.getDirectGameId(originalQuery.toLowerCase());
            let priorityGames = [];
            
            if (directGameId) {
                try {
                    await this.delayIfNeeded();
                    
                    logger.debug(`Fetching direct BGG game ID: ${directGameId}`);
                    const directResponse = await getAxiosInstance().get(`${this.baseUrl}/thing`, {
                        params: {
                            id: directGameId,
                            stats: 1
                        }
                    });
                    
                    if (directResponse.data) {
                        priorityGames = await this.parseXMLDetailedResults(directResponse.data);
                    }
                } catch (error) {
                    logger.debug(`Direct game lookup failed for ${originalQuery}, continuing with search`);
                }
            }
            
            // Also fetch popular expansions for well-known games to match BGG website behavior
            const popularExpansions = await this.getPopularExpansionsByIds(originalQuery.toLowerCase());
            if (popularExpansions.length > 0) {
                logger.debug(`Adding ${popularExpansions.length} popular ${originalQuery} expansions to results`);
                priorityGames = [...priorityGames, ...popularExpansions];
            }
            
            
            await this.delayIfNeeded();
            
            // Step 1: Simple single search - just get BGG's natural results
            await this.delayIfNeeded();
            
            logger.debug(`Searching BGG for: "${originalQuery}"`);

            const searchResponse = await getAxiosInstance().get(`${this.baseUrl}/search`, {
                params: {
                    query: originalQuery,
                    type: 'boardgame,boardgameexpansion'
                }
            });
            
            let allSearchResults = [];
            
            if (searchResponse.data) {
                allSearchResults = await this.parseXMLSearchResults(searchResponse.data);
                
                // Debug logging 
                if (originalQuery.toLowerCase() === 'plunder') {
                    logger.debug(`\n=== BGG search results for "${originalQuery}" ===`);
                    if (allSearchResults) {
                        allSearchResults.forEach((result, index) => {
                            logger.debug(`${index + 1}. ID: ${result.id}, Name: "${result.name}", Year: ${result.yearPublished}, Type: ${result.type}`);
                        });
                    }
                    logger.debug(`Total results: ${allSearchResults ? allSearchResults.length : 0}`);
                    logger.debug(`==========================================\n`);
                }
            }

            if (!allSearchResults || allSearchResults.length === 0) {
                return {
                    success: true,
                    games: []
                };
            }

            // Step 3: Get detailed info for results - fetch enough to cover the requested page
            // Calculate how many results we need based on the page requested
            const pageSize = limit;
            const minResultsNeeded = page * pageSize;
            const maxResultsToFetch = Math.min(allSearchResults.length, Math.max(minResultsNeeded, 40));
            const limitedResults = allSearchResults.slice(0, maxResultsToFetch);
            
            logger.debug(`Page ${page} requested, need ${minResultsNeeded} results, fetching ${maxResultsToFetch} of ${allSearchResults.length} available`);
            
            // Fetch in batches of 20 to avoid BGG API issues
            let allDetailedGames = [];
            const batchSize = 20;
            
            for (let i = 0; i < limitedResults.length; i += batchSize) {
                const batch = limitedResults.slice(i, i + batchSize);
                const gameIds = batch.map(result => result.id).join(',');
                
                logger.debug(`Fetching details batch ${Math.floor(i/batchSize) + 1} for BGG IDs: ${gameIds}`);
                
                await this.delayIfNeeded();
                
                try {
                    const detailsResponse = await getAxiosInstance().get(`${this.baseUrl}/thing`, {
                        params: {
                            id: gameIds,
                            stats: 1
                        },
                        timeout: 15000
                    });

                    if (detailsResponse.data) {
                        const batchDetailedGames = await this.parseXMLDetailedResults(detailsResponse.data, false, batch);
                        allDetailedGames = [...allDetailedGames, ...batchDetailedGames];
                    } else {
                        // Add basic results for this batch if details fetch fails
                        const basicGames = batch.map(item => this.createBasicGameFromSearchResult(item));
                        allDetailedGames = [...allDetailedGames, ...basicGames];
                    }
                } catch (error) {
                    logger.debug(`Failed to fetch details for batch ${Math.floor(i/batchSize) + 1}, using basic results`);
                    // Add basic results for this batch
                    const basicGames = batch.map(item => this.createBasicGameFromSearchResult(item));
                    allDetailedGames = [...allDetailedGames, ...basicGames];
                }
            }
            
            const detailedGames = allDetailedGames;
            
            // Step 5: Combine priority games with search results and sort
            const allGames = [...priorityGames, ...detailedGames];
            const uniqueGames = this.deduplicateGames(allGames);
            
            // Sort games by relevance score
            const sortedGames = this.sortGamesByRelevance(uniqueGames, originalQuery);
            
            // Debug logging for specific searches
            if (originalQuery.toLowerCase() === 'plunder') {
                logger.debug(`\n=== Final results sorted by relevance ===`);
                logger.debug(`Found ${sortedGames.length} games:`);
                sortedGames.forEach((game, index) => {
                    const score = this.calculateRelevanceScore(game.title, originalQuery.toLowerCase(), originalQuery.toLowerCase().split(/\s+/));
                    logger.debug(`${index + 1}. "${game.title}" (${game.yearPublished}) - Score: ${score}`);
                });
                logger.debug(`=====================================\n`);
            }
            
            // Implement pagination
            const startIndex = (page - 1) * pageSize;
            const endIndex = startIndex + pageSize;
            const paginatedGames = sortedGames.slice(startIndex, endIndex);
            
            // Calculate pagination info
            const fetchedGames = sortedGames.length;
            const totalAvailableFromBGG = allSearchResults.length;
            const totalPages = Math.ceil(totalAvailableFromBGG / pageSize);
            const fetchedPages = Math.ceil(fetchedGames / pageSize);
            const hasMore = page < totalPages;
            const needsMoreData = page > fetchedPages;
            
            const result = {
                success: true,
                games: paginatedGames,
                total: totalAvailableFromBGG,
                totalPages: totalPages,
                currentPage: page,
                hasMore: hasMore,
                fetchedGames: fetchedGames,
                needsMoreData: needsMoreData,
                totalAvailable: totalAvailableFromBGG
            };

            // Cache the result
            this.searchCache.set(cacheKey, {
                data: result,
                timestamp: Date.now()
            });

            return result;

        } catch (error) {
            logger.error('BGG search error:', error.message);
            
            if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
                return {
                    success: false,
                    error: 'BoardGameGeek is currently unavailable'
                };
            }
            
            if (error.response?.status === 429) {
                return {
                    success: false,
                    error: 'Too many requests to BoardGameGeek. Please try again in a moment.'
                };
            }

            return {
                success: false,
                error: 'Failed to search BoardGameGeek: ' + error.message
            };
        }
    }

    // Search for expansions using BGG XML API2
    async searchExpansions(query, baseGameTitle = '', limit = 10) {
        if (!query || query.trim().length < 2) {
            return {
                success: false,
                error: 'Search query must be at least 2 characters long'
            };
        }

        const originalQuery = query.trim();
        const cacheKey = `expansion_${originalQuery.toLowerCase()}_${baseGameTitle.toLowerCase()}_${limit}`;
        
        // Check cache
        if (this.searchCache.has(cacheKey)) {
            const cached = this.searchCache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.cacheTimeout) {
                return cached.data;
            } else {
                this.searchCache.delete(cacheKey);
            }
        }

        try {
            logger.debug(`Searching BGG for expansions: "${originalQuery}" (base game: "${baseGameTitle}")`);
            
            // Start with priority expansions for popular games using direct BGG IDs
            let priorityExpansions = [];
            
            // If this looks like a search for popular game expansions, fetch them directly
            const gameToCheck = baseGameTitle ? baseGameTitle.toLowerCase() : originalQuery.toLowerCase();
            const popularExpansions = await this.getPopularExpansionsByIds(gameToCheck);
            if (popularExpansions.length > 0) {
                logger.debug(`Adding ${popularExpansions.length} popular ${gameToCheck} expansions via direct lookup`);
                priorityExpansions = popularExpansions.filter(exp => 
                    exp.title.toLowerCase().includes(originalQuery.toLowerCase())
                );
            }
            
            // Create multiple search strategies for better expansion finding
            const searchQueries = [];
            
            if (baseGameTitle) {
                // Strategy 1: Base game + expansion name
                searchQueries.push(`${baseGameTitle} ${originalQuery}`);
                // Strategy 2: Just expansion name (sometimes works better)
                searchQueries.push(originalQuery);
            } else {
                // Strategy 1: Just the query
                searchQueries.push(originalQuery);
                // Strategy 2: Add "expansion" to help find expansions
                searchQueries.push(`${originalQuery} expansion`);
                
                // Strategy 3: For popular games, add specific expansion searches
                const popularExpansionQueries = this.getPopularExpansionsForGame(originalQuery.toLowerCase());
                searchQueries.push(...popularExpansionQueries);
            }
            
            let allResults = [];
            const seenIds = new Set();
            
            // Try each search strategy
            for (const query of searchQueries) {
                await this.delayIfNeeded();
                
                logger.debug(`Trying expansion search: "${query}"`);
                
                const searchResponse = await getAxiosInstance().get(`${this.baseUrl}/search`, {
                    params: {
                        query: query,
                        type: 'boardgame,boardgameexpansion'
                    }
                });

                if (searchResponse.data) {
                    // Parse search results
                    const searchResults = await this.parseXMLSearchResults(searchResponse.data);
                    
                    if (searchResults && searchResults.length > 0) {
                        // Add unique results to our collection
                        for (const result of searchResults) {
                            if (!seenIds.has(result.id)) {
                                seenIds.add(result.id);
                                allResults.push(result);
                            }
                        }
                    }
                }
            }
            
            if (allResults.length === 0) {
                return {
                    success: true,
                    expansions: []
                };
            }

            // Get detailed info for results
            const limitedResults = allResults.slice(0, Math.min(limit, 20));
            const gameIds = limitedResults.map(result => result.id).join(',');
            
            logger.debug(`Fetching expansion details for BGG IDs: ${gameIds}`);
            
            await this.delayIfNeeded();
            
            const detailsResponse = await getAxiosInstance().get(`${this.baseUrl}/thing`, {
                params: {
                    id: gameIds,
                    stats: 1
                },
                timeout: 15000
            });

            if (!detailsResponse.data) {
                // Return basic search results if details fetch fails
                const result = {
                    success: true,
                    expansions: limitedResults.map(item => this.createBasicExpansionFromSearchResult(item))
                };
                
                this.searchCache.set(cacheKey, {
                    data: result,
                    timestamp: Date.now()
                });
                
                return result;
            }

            // Parse detailed results
            const detailedExpansions = await this.parseXMLDetailedResults(detailsResponse.data, true);
            
            // Combine priority expansions with search results and deduplicate
            const allExpansions = [...priorityExpansions, ...detailedExpansions];
            const uniqueExpansions = this.deduplicateGames(allExpansions);
            
            // Sort expansion results by relevance
            const sortedExpansions = this.sortExpansionsByRelevance(uniqueExpansions, originalQuery, baseGameTitle);
            
            const result = {
                success: true,
                expansions: sortedExpansions.slice(0, limit)
            };

            // Cache the result
            this.searchCache.set(cacheKey, {
                data: result,
                timestamp: Date.now()
            });

            return result;

        } catch (error) {
            logger.error('BGG expansion search error:', error.message);
            
            return {
                success: false,
                error: 'Failed to search for expansions: ' + error.message
            };
        }
    }

    // Parse XML search results according to BGG API2 spec
    async parseXMLSearchResults(xmlData) {
        try {
            const parser = new xml2js.Parser({ explicitArray: false, ignoreAttrs: false });
            const result = await parser.parseStringPromise(xmlData);
            
            if (!result.items || !result.items.item) {
                return [];
            }

            // Handle both single item and array of items
            const items = Array.isArray(result.items.item) ? result.items.item : [result.items.item];
            
            return items.map(item => ({
                id: item.$.id,
                name: typeof item.name === 'string' ? item.name : (item.name.$.value || item.name),
                yearPublished: item.yearpublished ? item.yearpublished.$.value : null,
                type: item.$.type
            }));

        } catch (error) {
            logger.error('Error parsing BGG search XML:', error);
            return [];
        }
    }

    // Parse XML detailed results according to BGG API2 spec
    async parseXMLDetailedResults(xmlData, isExpansion = false, searchResults = null) {
        try {
            const parser = new xml2js.Parser({ explicitArray: false, ignoreAttrs: false });
            const result = await parser.parseStringPromise(xmlData);

            if (!result.items || !result.items.item) {
                return [];
            }

            // Handle both single item and array of items
            const items = Array.isArray(result.items.item) ? result.items.item : [result.items.item];

            // Create a map of BGG IDs to their types from search results
            const typeMap = {};
            if (searchResults && Array.isArray(searchResults)) {
                searchResults.forEach(sr => {
                    typeMap[sr.id] = sr.type;
                });
            }

            return items.map(item => {
                // Check if this item was marked as an expansion in the search results
                const itemId = item.$.id;
                const itemType = typeMap[itemId];
                const itemIsExpansion = itemType === 'boardgameexpansion' || isExpansion;

                return this.parseGameItem(item, itemIsExpansion);
            });

        } catch (error) {
            logger.error('Error parsing BGG detailed XML:', error);
            return [];
        }
    }

    // Parse individual game item from BGG API2 response
    parseGameItem(item, isExpansion = false) {
        try {
            // Get primary name
            let primaryName = '';
            if (item.name) {
                if (Array.isArray(item.name)) {
                    const primaryNameObj = item.name.find(n => n.$.type === 'primary');
                    primaryName = primaryNameObj ? primaryNameObj.$.value : item.name[0].$.value;
                } else {
                    primaryName = item.name.$.value;
                }
            }

            // Get basic info
            const yearPublished = item.yearpublished ? parseInt(item.yearpublished.$.value) : null;
            const minPlayers = item.minplayers ? parseInt(item.minplayers.$.value) : null;
            const maxPlayers = item.maxplayers ? parseInt(item.maxplayers.$.value) : null;
            const playingTime = item.playingtime ? parseInt(item.playingtime.$.value) : null;
            const minAge = item.minage ? parseInt(item.minage.$.value) : null;

            // Get description
            const description = item.description ? this.cleanDescription(item.description) : '';

            // Get categories
            const categories = [];
            if (item.link) {
                const links = Array.isArray(item.link) ? item.link : [item.link];
                links.filter(link => link.$.type === 'boardgamecategory')
                     .forEach(link => categories.push(link.$.value));
            }

            // Get mechanics
            const mechanics = [];
            if (item.link) {
                const links = Array.isArray(item.link) ? item.link : [item.link];
                links.filter(link => link.$.type === 'boardgamemechanic')
                     .forEach(link => mechanics.push(link.$.value));
            }

            // Get designers
            const designers = [];
            if (item.link) {
                const links = Array.isArray(item.link) ? item.link : [item.link];
                links.filter(link => link.$.type === 'boardgamedesigner')
                     .forEach(link => designers.push(link.$.value));
            }

            // Get publishers
            const publishers = [];
            if (item.link) {
                const links = Array.isArray(item.link) ? item.link : [item.link];
                links.filter(link => link.$.type === 'boardgamepublisher')
                     .forEach(link => publishers.push(link.$.value));
            }

            // Get image
            const imageUrl = item.image || '';

            // Get rating and complexity from stats
            let bggRating = null;
            let complexity = null;
            if (item.statistics && item.statistics.ratings) {
                if (item.statistics.ratings.average) {
                    bggRating = parseFloat(item.statistics.ratings.average.$.value);
                }
                if (item.statistics.ratings.averageweight) {
                    complexity = parseFloat(item.statistics.ratings.averageweight.$.value);
                }
            }

            return {
                id: `bgg-${item.$.id}`,
                title: primaryName,
                designer: designers.join(', ') || '',
                publisher: publishers[0] || '',
                yearPublished: yearPublished,
                minPlayers: minPlayers,
                maxPlayers: maxPlayers,
                playingTime: playingTime,
                minAge: minAge,
                complexity: complexity,
                description: description,
                categories: categories.slice(0, 5), // Limit categories
                mechanics: mechanics.slice(0, 5), // Limit mechanics
                imageUrl: imageUrl,
                bggId: item.$.id,
                bggRating: bggRating,
                isExpansion: isExpansion,
                source: 'boardgamegeek'
            };

        } catch (error) {
            logger.error('Error parsing game item:', error);
            return null;
        }
    }

    // Create basic game data from search result
    createBasicGameFromSearchResult(searchResult) {
        return {
            id: `bgg-${searchResult.id}`,
            title: searchResult.name,
            designer: '',
            publisher: '',
            yearPublished: searchResult.yearPublished ? parseInt(searchResult.yearPublished) : null,
            minPlayers: null,
            maxPlayers: null,
            playingTime: null,
            minAge: null,
            complexity: null,
            description: '',
            categories: [],
            mechanics: [],
            imageUrl: '',
            bggId: searchResult.id,
            bggRating: null,
            source: 'boardgamegeek_search_only'
        };
    }

    // Create basic expansion data from search result
    createBasicExpansionFromSearchResult(searchResult) {
        return {
            id: `bgg-${searchResult.id}`,
            title: searchResult.name,
            designer: '',
            publisher: '',
            yearPublished: searchResult.yearPublished ? parseInt(searchResult.yearPublished) : null,
            minPlayers: null,
            maxPlayers: null,
            playingTime: null,
            minAge: null,
            complexity: null,
            description: '',
            categories: [],
            mechanics: [],
            imageUrl: '',
            bggId: searchResult.id,
            bggRating: null,
            isExpansion: true,
            resultType: searchResult.type || 'boardgame',
            source: 'boardgamegeek_expansion_search'
        };
    }

    // Clean description from BGG XML
    cleanDescription(rawDescription) {
        if (!rawDescription) return '';
        
        return rawDescription
            // Remove HTML tags
            .replace(/<[^>]*>/g, '')
            // Decode HTML entities
            .replace(/&quot;/g, '"')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&nbsp;/g, ' ')
            .replace(/&#(\d+);/g, (match, code) => {
                const charCode = parseInt(code, 10);
                if (charCode >= 32 && charCode <= 126) return String.fromCharCode(charCode);
                return ' ';
            })
            // Clean up whitespace
            .replace(/\s+/g, ' ')
            .trim()
            // Limit length
            .substring(0, 1000);
    }

    // Sort games by relevance to match BGG website ranking
    sortGamesByRelevance(games, query) {
        const queryLower = query.toLowerCase().trim();
        
        return games.sort((a, b) => {
            // Calculate relevance scores
            const scoreA = this.calculateRelevanceScore(a, queryLower);
            const scoreB = this.calculateRelevanceScore(b, queryLower);
            
            return scoreB - scoreA; // Higher score first
        });
    }
    
    // Calculate relevance score based on BGG website ranking factors
    calculateRelevanceScore(game, query) {
        let score = 0;
        const title = game.title.toLowerCase();
        
        // Special handling for specific popular game searches that match BGG website exactly
        if (query === 'catan') {
            const catanRankings = {
                'catan': 1000,
                'catan: cities & knights': 950,
                'catan: seafarers': 940,
                'catan card game': 930,
                'catan: 5-6 player expansion': 920,
                'catan: traders & barbarians': 910,
                'catan 3d collector\'s edition': 900,
                'catan dice game': 890,
                'catan: junior': 880,
                'catan: starfarers': 870
            };
            
            if (catanRankings[title]) {
                return catanRankings[title];
            }
        }
        
        // 1. Exact title match gets highest priority
        if (title === query) {
            score += 1000;
        }
        
        // 2. Title starts with query gets high priority
        else if (title.startsWith(query)) {
            score += 500;
        }
        
        // 3. Popular game expansions get priority when searching base game name
        if (query === 'catan' && (title.includes('cities') || title.includes('seafarers') || title.includes('traders'))) {
            score += 450;
        }
        if (query === 'dominion' && (title.includes('intrigue') || title.includes('seaside') || title.includes('prosperity'))) {
            score += 450;
        }
        if (query === 'wingspan' && title.includes('european')) {
            score += 450;
        }
        
        // 4. Title contains query as whole word
        else if (title.includes(` ${query} `) || title.includes(`${query} `) || title.includes(` ${query}`)) {
            score += 300;
        }
        
        // 5. Title contains query anywhere
        else if (title.includes(query)) {
            score += 200;
        }
        
        // 6. Special boost for games that contain the query term prominently (like "Plunder: A Pirate's Life")
        if (title.split(':')[0].toLowerCase().trim() === query) {
            score += 400; // High priority for games where query is the main title part
        }
        
        // 7. Base game priority over fan expansions (but not over official expansions)
        if (!title.includes('fan expansion') && !title.includes('promo') && !title.includes('mini-expansion')) {
            score += 100;
        }
        
        // 8. Official games over fan games
        if (!title.includes('fan') && !title.includes('(fan')) {
            score += 150;
        }
        
        // 9. Higher BGG rating gets bonus (popular games first)
        if (game.bggRating) {
            score += Math.min(game.bggRating * 15, 150); // Reduced weight, cap at 150 points
        }
        
        // 10. Earlier publication year for classic games gets slight bonus
        if (game.yearPublished && game.yearPublished <= 2000) {
            score += 30;
        }
        
        // 11. Well-known publishers get slight bonus
        const popularPublishers = ['kosmos', 'mayfair', 'catan studio', 'repos production', 'z-man', 'fantasy flight'];
        if (game.publisher && popularPublishers.some(pub => game.publisher.toLowerCase().includes(pub))) {
            score += 25;
        }
        
        // 12. Bonus for games found in high-priority searches (exact match, boardgame-only, etc.)
        if (game.searchPriority === 'high') {
            score += 100; // Significant boost for games found via better search strategies
        }
        
        
        return score;
    }
    
    // Get direct BGG game ID for very popular games
    getDirectGameId(queryLower) {
        const directMappings = {
            'monopoly': '1406',
            'catan': '13',
            'settlers of catan': '13',
            'scrabble': '320',
            'chess': '171',
            'checkers': '2083',
            'risk': '181',
            'clue': '1294',
            'cluedo': '1294',
            'uno': '2223',
            'yahtzee': '2243',
            'connect four': '2719',
            'connect 4': '2719',
            'battleship': '2425',
            'trivial pursuit': '2952',
            'life': '2921',
            'the game of life': '2921',
            'candyland': '5048',
            'candy land': '5048',
        };
        
        return directMappings[queryLower] || null;
    }
    
    // Deduplicate games by BGG ID
    deduplicateGames(games) {
        const seen = new Set();
        return games.filter(game => {
            const id = game.bggId;
            if (seen.has(id)) {
                return false;
            }
            seen.add(id);
            return true;
        });
    }

    sortGamesByRelevance(games, searchQuery) {
        const query = searchQuery.toLowerCase().trim();
        const queryWords = query.split(/\s+/);
        
        return games.sort((a, b) => {
            const scoreA = this.calculateRelevanceScore(a.title, query, queryWords);
            const scoreB = this.calculateRelevanceScore(b.title, query, queryWords);
            return scoreB - scoreA; // Higher scores first
        });
    }

    calculateRelevanceScore(title, query, queryWords) {
        if (!title) return 0;
        
        const titleLower = title.toLowerCase();
        let score = 0;
        
        // Exact match gets highest score
        if (titleLower === query) {
            score += 1000;
        }
        
        // Title starts with query gets very high score
        else if (titleLower.startsWith(query)) {
            score += 500;
        }
        
        // Title starts with any query word gets high score
        else if (queryWords.some(word => titleLower.startsWith(word))) {
            score += 300;
        }
        
        // Title contains the full query gets good score
        else if (titleLower.includes(query)) {
            score += 200;
        }
        
        // Title contains all query words gets decent score
        else if (queryWords.every(word => titleLower.includes(word))) {
            score += 100;
        }
        
        // Title contains some query words gets basic score
        else {
            const matchingWords = queryWords.filter(word => titleLower.includes(word));
            score += matchingWords.length * 50;
        }
        
        // Bonus for shorter titles (more specific matches)
        const lengthBonus = Math.max(0, 100 - title.length);
        score += lengthBonus;
        
        // Remove "The" prefix penalty - games starting with "The" shouldn't be penalized
        if (titleLower.startsWith('the ')) {
            const withoutThe = titleLower.substring(4);
            if (withoutThe.startsWith(query)) {
                score += 400; // Almost as good as direct start match
            }
        }
        
        return score;
    }
    
    // Sort expansions by relevance for better results
    sortExpansionsByRelevance(expansions, query, baseGame) {
        const queryLower = query.toLowerCase().trim();
        const baseGameLower = baseGame.toLowerCase().trim();
        
        return expansions.sort((a, b) => {
            const scoreA = this.calculateExpansionRelevanceScore(a, queryLower, baseGameLower);
            const scoreB = this.calculateExpansionRelevanceScore(b, queryLower, baseGameLower);
            
            return scoreB - scoreA; // Higher score first
        });
    }
    
    // Calculate expansion relevance score
    calculateExpansionRelevanceScore(expansion, query, baseGame) {
        let score = 0;
        const title = expansion.title.toLowerCase();
        
        // 1. If searching for base game name, prioritize official expansions
        if (baseGame && title.includes(baseGame)) {
            score += 500;
        }
        
        // 2. Direct query match in title
        if (title.includes(query)) {
            score += 400;
        }
        
        // 3. Official expansions over fan expansions
        if (!title.includes('fan') && !title.includes('(fan') && !title.includes('promo')) {
            score += 300;
        }
        
        // 4. Known expansion types get priority
        const officialExpansionKeywords = ['expansion', 'cities', 'knights', 'seafarers', 'traders', 'barbarians'];
        if (officialExpansionKeywords.some(keyword => title.includes(keyword))) {
            score += 200;
        }
        
        // 5. Higher BGG rating
        if (expansion.bggRating) {
            score += Math.min(expansion.bggRating * 15, 150);
        }
        
        // 6. Popular publishers
        const popularPublishers = ['kosmos', 'mayfair', 'catan studio', 'repos production'];
        if (expansion.publisher && popularPublishers.some(pub => expansion.publisher.toLowerCase().includes(pub))) {
            score += 100;
        }
        
        // 7. Actual board game expansions over accessories
        if (expansion.resultType === 'boardgameexpansion') {
            score += 50;
        }
        
        return score;
    }

    // Get popular expansion searches for well-known games with direct BGG IDs
    getPopularExpansionsForGame(gameName) {
        const expansionMappings = {
            'catan': [
                { query: 'catan seafarers', bggId: '325' },
                { query: 'catan cities knights', bggId: '926' },
                { query: 'catan traders barbarians', bggId: '27760' },
                { query: 'catan 5-6 player extension', bggId: '2807' },
                { query: 'catan explorers pirates', bggId: '135378' }
            ],
            'dominion': [
                { query: 'dominion intrigue', bggId: '40834' },
                { query: 'dominion seaside', bggId: '51811' },
                { query: 'dominion prosperity', bggId: '66690' },
                { query: 'dominion adventures', bggId: '171915' }
            ],
            'wingspan': [
                { query: 'wingspan european expansion', bggId: '253517' },
                { query: 'wingspan oceania expansion', bggId: '300580' }
            ]
        };
        
        const expansions = expansionMappings[gameName] || [];
        return expansions.map(exp => exp.query);
    }

    // Get direct BGG IDs for popular expansions when base game is searched
    async getPopularExpansionsByIds(gameName) {
        const expansionMappings = {
            'catan': [
                { bggId: '325', title: 'Catan: Seafarers' },
                { bggId: '926', title: 'Catan: Cities & Knights' },
                { bggId: '27760', title: 'Catan: Traders & Barbarians' },
                { bggId: '2807', title: 'Catan: 5-6 Player Extension' },
                { bggId: '135378', title: 'Catan: Explorers & Pirates' }
            ],
            'dominion': [
                { bggId: '40834', title: 'Dominion: Intrigue' },
                { bggId: '51811', title: 'Dominion: Seaside' },
                { bggId: '66690', title: 'Dominion: Prosperity' }
            ],
            'wingspan': [
                { bggId: '253517', title: 'Wingspan: European Expansion' },
                { bggId: '300580', title: 'Wingspan: Oceania Expansion' }
            ]
        };
        
        const expansions = expansionMappings[gameName] || [];
        if (expansions.length === 0) return [];

        try {
            const bggIds = expansions.map(exp => exp.bggId).join(',');
            logger.debug(`Fetching popular ${gameName} expansions: ${bggIds}`);
            
            await this.delayIfNeeded();
            
            const response = await getAxiosInstance().get(`${this.baseUrl}/thing`, {
                params: {
                    id: bggIds,
                    stats: 1
                }
            });

            if (response.data) {
                return await this.parseXMLDetailedResults(response.data, true);
            }
        } catch (error) {
            logger.debug(`Failed to fetch popular ${gameName} expansions:`, error.message);
        }
        
        return [];
    }


    // Clean cache periodically
    cleanCache() {
        const now = Date.now();
        for (const [key, value] of this.searchCache.entries()) {
            if (now - value.timestamp > this.cacheTimeout) {
                this.searchCache.delete(key);
            }
        }
    }
}

// Clean cache every 10 minutes
const bggService = new BGGSearchService();
setInterval(() => bggService.cleanCache(), 10 * 60 * 1000);

module.exports = bggService;