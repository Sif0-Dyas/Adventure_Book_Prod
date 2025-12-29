const express = require('express');
const bggSearchService = require('../services/bggSearchService');
const { asyncHandler, AppError } = require('../middleware/asyncHandler.middleware');
const router = express.Router();

// Search BoardGameGeek by game name
router.get('/search', asyncHandler(async (req, res) => {
    const { q: query, limit = 20, page = 1 } = req.query;

    if (!query) {
        throw new AppError('Query parameter "q" is required', 400);
    }

    if (query.trim().length < 2) {
        throw new AppError('Search query must be at least 2 characters long', 400);
    }

    const result = await bggSearchService.searchGames(query.trim(), parseInt(limit), parseInt(page));

    if (result.success) {
        res.json({
            success: true,
            games: result.games,
            total: result.total || result.games.length,
            totalPages: result.totalPages || 1,
            currentPage: parseInt(page),
            hasMore: result.hasMore || false,
            query: query.trim()
        });
    } else {
        throw new AppError(result.error, 400);
    }
}));

// Search BoardGameGeek for expansions
router.get('/search-expansions', asyncHandler(async (req, res) => {
    const { q: query, baseGame, limit = 10 } = req.query;

    if (!query) {
        throw new AppError('Query parameter "q" is required', 400);
    }

    if (query.trim().length < 2) {
        throw new AppError('Search query must be at least 2 characters long', 400);
    }

    const result = await bggSearchService.searchExpansions(
        query.trim(),
        baseGame ? baseGame.trim() : '',
        parseInt(limit)
    );

    if (result.success) {
        res.json({
            success: true,
            expansions: result.expansions,
            total: result.expansions.length,
            query: query.trim(),
            baseGame: baseGame ? baseGame.trim() : ''
        });
    } else {
        throw new AppError(result.error, 400);
    }
}));

module.exports = router;