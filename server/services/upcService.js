const axios = require('axios');
const logger = require('../config/logger.config');

class UPCService {
    constructor() {
        this.baseUrl = 'https://api.upcitemdb.com/prod/trial/lookup';
    }

    async lookupBarcode(upc) {
        try {
            const response = await axios.get(this.baseUrl, {
                params: {
                    upc: upc
                },
                timeout: 10000
            });

            if (response.data && response.data.items && response.data.items.length > 0) {
                const item = response.data.items[0];
                
                // Extract potential game information from UPC database
                const gameData = this.parseUPCData(item, upc);
                return {
                    success: true,
                    data: gameData
                };
            } else {
                return {
                    success: false,
                    error: 'No product found for this barcode'
                };
            }
        } catch (error) {
            logger.error('UPC lookup error:', error.message);
            
            if (error.code === 'ENOTFOUND' || error.response?.status === 404) {
                return {
                    success: false,
                    error: 'UPC database service unavailable'
                };
            }
            
            return {
                success: false,
                error: 'Failed to lookup barcode: ' + error.message
            };
        }
    }

    parseUPCData(item, upc) {
        const title = item.title || item.brand || 'Unknown Game';
        const description = item.description || '';
        
        // Try to extract game-specific information from title and description
        const gameInfo = this.extractGameInfo(title, description);
        
        return {
            id: `upc-${upc}`,
            title: gameInfo.title,
            designer: gameInfo.designer || '',
            publisher: gameInfo.publisher || item.brand || '',
            yearPublished: gameInfo.year || null,
            minPlayers: gameInfo.minPlayers || null,
            maxPlayers: gameInfo.maxPlayers || null,
            playingTime: gameInfo.playingTime || null,
            minAge: gameInfo.minAge || null,
            complexity: null,
            description: description,
            categories: gameInfo.categories || [],
            mechanics: [],
            imageUrl: item.images && item.images.length > 0 ? item.images[0] : '',
            upc: upc,
            source: 'upc_database',
            rawData: {
                title: item.title,
                brand: item.brand,
                category: item.category,
                description: item.description
            }
        };
    }

    extractGameInfo(title, description) {
        const info = {
            title: title,
            categories: []
        };

        // Clean up title
        info.title = title.replace(/\s*\([^)]*\)\s*/g, '').trim();

        // Look for year in parentheses
        const yearMatch = title.match(/\((\d{4})\)/);
        if (yearMatch) {
            info.year = parseInt(yearMatch[1]);
        }

        // Look for player count patterns
        const playerMatch = (title + ' ' + description).match(/(\d+)[-\s]*(\d+)?\s*players?/i);
        if (playerMatch) {
            info.minPlayers = parseInt(playerMatch[1]);
            if (playerMatch[2]) {
                info.maxPlayers = parseInt(playerMatch[2]);
            } else {
                info.maxPlayers = info.minPlayers;
            }
        }

        // Look for age information
        const ageMatch = (title + ' ' + description).match(/ages?\s*(\d+)\+/i);
        if (ageMatch) {
            info.minAge = parseInt(ageMatch[1]);
        }

        // Look for playing time
        const timeMatch = (title + ' ' + description).match(/(\d+)[-\s]*(\d+)?\s*min/i);
        if (timeMatch) {
            if (timeMatch[2]) {
                info.playingTime = parseInt(timeMatch[2]); // Use max time if range given
            } else {
                info.playingTime = parseInt(timeMatch[1]);
            }
        }

        // Categorize based on keywords
        const text = (title + ' ' + description).toLowerCase();
        if (text.includes('strategy') || text.includes('strategic')) {
            info.categories.push('Strategy');
        }
        if (text.includes('card') || text.includes('cards')) {
            info.categories.push('Card Game');
        }
        if (text.includes('family') || text.includes('kids')) {
            info.categories.push('Family');
        }
        if (text.includes('adventure') || text.includes('exploration')) {
            info.categories.push('Adventure');
        }
        if (text.includes('economic') || text.includes('trade') || text.includes('business')) {
            info.categories.push('Economic');
        }

        return info;
    }
}

module.exports = new UPCService();