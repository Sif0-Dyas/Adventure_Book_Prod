const BoardGame = require('../models/boardgame.model');
const { successResponse, errorResponse } = require('../utils/responseHelpers');
const logger = require('../config/logger.config');

/**
 * Get collection statistics for the authenticated user
 */
const getStats = async (req, res) => {
    try {
        const userId = req.user._id;
        
        // Use aggregation pipeline for efficient statistics calculation
        const stats = await BoardGame.aggregate([
            { $match: { user: userId } },
            {
                $group: {
                    _id: null,
                    totalGames: { $sum: 1 },
                    ownedGames: {
                        $sum: { $cond: [{ $eq: ['$status', 'Owned'] }, 1, 0] }
                    },
                    wishlistGames: {
                        $sum: { $cond: [{ $eq: ['$status', 'Wishlist'] }, 1, 0] }
                    },
                    previouslyOwnedGames: {
                        $sum: { $cond: [{ $eq: ['$status', 'Previously Owned'] }, 1, 0] }
                    },
                    wantToTradeGames: {
                        $sum: { $cond: [{ $eq: ['$status', 'Want to Trade'] }, 1, 0] }
                    },
                    loanedOutGames: {
                        $sum: {
                            $cond: [
                                {
                                    $or: [
                                        { $ne: ['$loanedTo', null] },
                                        { $ne: ['$loanedToName', null] }
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    },
                    totalExpansions: {
                        $sum: { $size: { $ifNull: ['$expansions', []] } }
                    },
                    ownedExpansions: {
                        $sum: {
                            $size: {
                                $filter: {
                                    input: { $ifNull: ['$expansions', []] },
                                    cond: { $eq: ['$$this.owned', true] }
                                }
                            }
                        }
                    },
                    loanedOutExpansions: {
                        $sum: {
                            $size: {
                                $filter: {
                                    input: { $ifNull: ['$expansions', []] },
                                    cond: {
                                        $or: [
                                            { $ne: ['$$this.loanedTo', null] },
                                            { $ne: ['$$this.loanedToName', null] }
                                        ]
                                    }
                                }
                            }
                        }
                    },
                    averageRating: { $avg: '$rating' },
                    ratedGames: {
                        $sum: { $cond: [{ $ne: ['$rating', null] }, 1, 0] }
                    }
                }
            }
        ]);
        
        const baseStats = stats[0] || {
            totalGames: 0,
            ownedGames: 0,
            wishlistGames: 0,
            previouslyOwnedGames: 0,
            wantToTradeGames: 0,
            loanedOutGames: 0,
            totalExpansions: 0,
            ownedExpansions: 0,
            loanedOutExpansions: 0,
            averageRating: 0,
            ratedGames: 0
        };
        
        // Get additional statistics
        const [topRatedGames, recentGames, designerStats] = await Promise.all([
            // Top rated games
            BoardGame.find({ 
                user: userId, 
                rating: { $exists: true, $ne: null } 
            })
            .sort({ rating: -1 })
            .limit(5)
            .select('title rating yearPublished')
            .lean(),
            
            // Recently added games
            BoardGame.find({ user: userId })
            .sort({ createdAt: -1 })
            .limit(5)
            .select('title status createdAt')
            .lean(),
            
            // Designer statistics
            BoardGame.aggregate([
                { $match: { user: userId, designer: { $exists: true, $ne: '' } } },
                { $group: { _id: '$designer', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ])
        ]);
        
        // Calculate play time statistics
        const playTimeStats = await BoardGame.aggregate([
            { $match: { user: userId, playTime: { $exists: true, $ne: null } } },
            {
                $group: {
                    _id: null,
                    totalPlayTime: { $sum: '$playTime' },
                    averagePlayTime: { $avg: '$playTime' },
                    minPlayTime: { $min: '$playTime' },
                    maxPlayTime: { $max: '$playTime' }
                }
            }
        ]);
        
        const playTime = playTimeStats[0] || {
            totalPlayTime: 0,
            averagePlayTime: 0,
            minPlayTime: 0,
            maxPlayTime: 0
        };
        
        // Calculate year distribution
        const yearStats = await BoardGame.aggregate([
            { $match: { user: userId, yearPublished: { $exists: true, $ne: null } } },
            { $group: { _id: '$yearPublished', count: { $sum: 1 } } },
            { $sort: { _id: -1 } },
            { $limit: 20 }
        ]);
        
        const finalStats = {
            ...baseStats,
            playTime,
            topRatedGames,
            recentGames,
            designerStats: designerStats.map(d => ({ designer: d._id, count: d.count })),
            yearDistribution: yearStats.map(y => ({ year: y._id, count: y.count })),
            collectionValue: {
                // This could be enhanced with actual pricing data
                estimated: baseStats.ownedGames * 50 // Rough estimate
            }
        };
        
        // Remove the aggregation _id field
        delete finalStats._id;
        
        successResponse(res, finalStats, 'Statistics retrieved successfully');
    } catch (error) {
        logger.error('Stats error:', error);
        errorResponse(res, 'Failed to fetch statistics', 500, error.message);
    }
};

/**
 * Get collection statistics by status
 */
const getStatsByStatus = async (req, res) => {
    try {
        const userId = req.user._id;
        
        const statusStats = await BoardGame.aggregate([
            { $match: { user: userId } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    averageRating: { $avg: '$rating' },
                    totalExpansions: { $sum: { $size: { $ifNull: ['$expansions', []] } } }
                }
            },
            { $sort: { count: -1 } }
        ]);
        
        successResponse(res, statusStats, 'Status statistics retrieved successfully');
    } catch (error) {
        errorResponse(res, 'Failed to fetch status statistics', 500, error.message);
    }
};

/**
 * Get collection trends over time
 */
const getCollectionTrends = async (req, res) => {
    try {
        const userId = req.user._id;
        const { period = '12' } = req.query; // months
        
        const monthsBack = parseInt(period);
        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() - monthsBack);
        
        const trends = await BoardGame.aggregate([
            { 
                $match: { 
                    user: userId,
                    createdAt: { $gte: startDate }
                } 
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' },
                        status: '$status'
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);
        
        successResponse(res, trends, 'Collection trends retrieved successfully');
    } catch (error) {
        errorResponse(res, 'Failed to fetch collection trends', 500, error.message);
    }
};

module.exports = {
    getStats,
    getStatsByStatus,
    getCollectionTrends
};