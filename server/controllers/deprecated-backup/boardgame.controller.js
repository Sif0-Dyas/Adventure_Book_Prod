const BoardGame = require('../models/boardgame.model');

const createBoardGame = async (req, res) => {
    try {
        const boardGame = new BoardGame({
            ...req.body,
            user: req.user._id
        });
        
        const savedBoardGame = await boardGame.save();
        await savedBoardGame.populate('user', 'username firstName lastName');
        
        res.status(201).json({
            message: 'Board game added successfully',
            boardGame: savedBoardGame
        });
    } catch (error) {
        res.status(400).json({
            message: 'Failed to add board game',
            errors: error.errors || error.message
        });
    }
};

const getAllBoardGames = async (req, res) => {
    try {
        const { status, category, search, sortBy = 'title', sortOrder = 'asc' } = req.query;
        
        const query = { user: req.user._id };
        
        if (status) {
            query.status = status;
        }
        
        if (category) {
            query.categories = { $in: [category] };
        }
        
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { designer: { $regex: search, $options: 'i' } },
                { publisher: { $regex: search, $options: 'i' } }
            ];
        }
        
        const sortOptions = {};
        sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
        
        const boardGames = await BoardGame.find(query)
            .sort(sortOptions)
            .populate('user', 'username firstName lastName');
        
        res.json(boardGames);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to retrieve board games',
            error: error.message
        });
    }
};

const getBoardGameById = async (req, res) => {
    try {
        const boardGame = await BoardGame.findOne({
            _id: req.params.id,
            user: req.user._id
        }).populate('user', 'username firstName lastName');
        
        if (!boardGame) {
            return res.status(404).json({ message: 'Board game not found' });
        }
        
        res.json(boardGame);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to retrieve board game',
            error: error.message
        });
    }
};

const updateBoardGame = async (req, res) => {
    try {
        // Handle maxPlayers validation manually
        const updateData = { ...req.body };
        
        // If both minPlayers and maxPlayers are provided, ensure maxPlayers >= minPlayers
        if (updateData.minPlayers && updateData.maxPlayers) {
            if (updateData.maxPlayers < updateData.minPlayers) {
                updateData.maxPlayers = updateData.minPlayers;
            }
        } else if (updateData.maxPlayers && !updateData.minPlayers) {
            // If only maxPlayers is being updated, check against existing minPlayers
            const existingGame = await BoardGame.findOne({ _id: req.params.id, user: req.user._id });
            if (existingGame && existingGame.minPlayers && updateData.maxPlayers < existingGame.minPlayers) {
                updateData.maxPlayers = existingGame.minPlayers;
            }
        } else if (updateData.minPlayers && !updateData.maxPlayers) {
            // If only minPlayers is being updated, check against existing maxPlayers
            const existingGame = await BoardGame.findOne({ _id: req.params.id, user: req.user._id });
            if (existingGame && existingGame.maxPlayers && updateData.minPlayers > existingGame.maxPlayers) {
                updateData.maxPlayers = updateData.minPlayers;
            }
        }

        const boardGame = await BoardGame.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            updateData,
            { new: true, runValidators: true }
        ).populate('user', 'username firstName lastName');
        
        if (!boardGame) {
            return res.status(404).json({ message: 'Board game not found' });
        }
        
        res.json({
            message: 'Board game updated successfully',
            boardGame
        });
    } catch (error) {
        logger.error('Update board game error:', error);
        res.status(400).json({
            message: 'Failed to update board game',
            errors: error.errors || error.message
        });
    }
};

const deleteBoardGame = async (req, res) => {
    try {
        const boardGame = await BoardGame.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });
        
        if (!boardGame) {
            return res.status(404).json({ message: 'Board game not found' });
        }
        
        res.json({ message: 'Board game deleted successfully' });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete board game',
            error: error.message
        });
    }
};

const loanGame = async (req, res) => {
    try {
        const { friendId } = req.body;
        const gameId = req.params.id;
        
        if (!friendId) {
            return res.status(400).json({
                message: 'Friend ID is required'
            });
        }

        // Verify the friend relationship exists
        const Friendship = require('../models/friendship.model');
const logger = require('../config/logger.config');
        const friendship = await Friendship.findOne({
            $or: [
                { requester: req.user._id, recipient: friendId, status: 'accepted' },
                { requester: friendId, recipient: req.user._id, status: 'accepted' }
            ]
        });

        if (!friendship) {
            return res.status(400).json({
                message: 'Can only loan games to friends'
            });
        }

        const boardGame = await BoardGame.findOneAndUpdate(
            { _id: gameId, user: req.user._id },
            {
                loanedTo: friendId,
                loanDate: new Date()
            },
            { new: true, runValidators: true }
        ).populate('loanedTo', 'username firstName lastName email');
        
        if (!boardGame) {
            return res.status(404).json({ message: 'Board game not found' });
        }
        
        res.json({
            message: 'Game loaned successfully',
            boardGame
        });
    } catch (error) {
        logger.error('Loan game error:', error);
        res.status(400).json({
            message: 'Failed to loan game',
            error: error.message
        });
    }
};

const returnGame = async (req, res) => {
    try {
        const gameId = req.params.id;

        const boardGame = await BoardGame.findOneAndUpdate(
            { _id: gameId, user: req.user._id },
            {
                loanedTo: null,
                loanDate: null
            },
            { new: true, runValidators: true }
        );
        
        if (!boardGame) {
            return res.status(404).json({ message: 'Board game not found' });
        }
        
        res.json({
            message: 'Game returned successfully',
            boardGame
        });
    } catch (error) {
        logger.error('Return game error:', error);
        res.status(400).json({
            message: 'Failed to return game',
            error: error.message
        });
    }
};

const loanExpansion = async (req, res) => {
    try {
        const { friendId, expansionId } = req.body;
        const gameId = req.params.id;
        
        if (!friendId || !expansionId) {
            return res.status(400).json({
                message: 'Friend ID and Expansion ID are required'
            });
        }

        // Verify the friend relationship exists
        const Friendship = require('../models/friendship.model');
        const friendship = await Friendship.findOne({
            $or: [
                { requester: req.user._id, recipient: friendId, status: 'accepted' },
                { requester: friendId, recipient: req.user._id, status: 'accepted' }
            ]
        });

        if (!friendship) {
            return res.status(400).json({
                message: 'Can only loan expansions to friends'
            });
        }

        const boardGame = await BoardGame.findOneAndUpdate(
            { 
                _id: gameId, 
                user: req.user._id,
                'expansions._id': expansionId
            },
            {
                $set: {
                    'expansions.$.loanedTo': friendId,
                    'expansions.$.loanDate': new Date()
                }
            },
            { new: true, runValidators: true }
        ).populate('expansions.loanedTo', 'username firstName lastName email');
        
        if (!boardGame) {
            return res.status(404).json({ message: 'Board game or expansion not found' });
        }
        
        res.json({
            message: 'Expansion loaned successfully',
            boardGame
        });
    } catch (error) {
        logger.error('Loan expansion error:', error);
        res.status(400).json({
            message: 'Failed to loan expansion',
            error: error.message
        });
    }
};

const returnExpansion = async (req, res) => {
    try {
        const { expansionId } = req.body;
        const gameId = req.params.id;
        
        if (!expansionId) {
            return res.status(400).json({
                message: 'Expansion ID is required'
            });
        }

        const boardGame = await BoardGame.findOneAndUpdate(
            { 
                _id: gameId, 
                user: req.user._id,
                'expansions._id': expansionId
            },
            {
                $set: {
                    'expansions.$.loanedTo': null,
                    'expansions.$.loanDate': null
                }
            },
            { new: true, runValidators: true }
        );
        
        if (!boardGame) {
            return res.status(404).json({ message: 'Board game or expansion not found' });
        }
        
        res.json({
            message: 'Expansion returned successfully',
            boardGame
        });
    } catch (error) {
        logger.error('Return expansion error:', error);
        res.status(400).json({
            message: 'Failed to return expansion',
            error: error.message
        });
    }
};

const loanGameManually = async (req, res) => {
    try {
        const { loanedToName } = req.body;
        const gameId = req.params.id;
        
        if (!loanedToName || !loanedToName.trim()) {
            return res.status(400).json({
                message: 'Borrower name is required'
            });
        }

        const boardGame = await BoardGame.findOneAndUpdate(
            { _id: gameId, user: req.user._id },
            {
                loanedToName: loanedToName.trim(),
                loanDate: new Date(),
                loanedTo: null // Clear any registered user loan
            },
            { new: true, runValidators: true }
        );
        
        if (!boardGame) {
            return res.status(404).json({ message: 'Board game not found' });
        }
        
        res.json({
            message: 'Game loaned successfully',
            boardGame
        });
    } catch (error) {
        logger.error('Loan game manually error:', error);
        res.status(400).json({
            message: 'Failed to loan game',
            error: error.message
        });
    }
};

const returnGameManually = async (req, res) => {
    try {
        const gameId = req.params.id;

        const boardGame = await BoardGame.findOneAndUpdate(
            { _id: gameId, user: req.user._id },
            {
                loanedToName: null,
                loanDate: null
            },
            { new: true, runValidators: true }
        );
        
        if (!boardGame) {
            return res.status(404).json({ message: 'Board game not found' });
        }
        
        res.json({
            message: 'Game returned successfully',
            boardGame
        });
    } catch (error) {
        logger.error('Return game manually error:', error);
        res.status(400).json({
            message: 'Failed to return game',
            error: error.message
        });
    }
};

const loanExpansionManually = async (req, res) => {
    try {
        const { loanedToName, expansionId } = req.body;
        const gameId = req.params.id;
        
        if (!loanedToName || !loanedToName.trim() || !expansionId) {
            return res.status(400).json({
                message: 'Borrower name and Expansion ID are required'
            });
        }

        const boardGame = await BoardGame.findOneAndUpdate(
            { 
                _id: gameId, 
                user: req.user._id,
                'expansions._id': expansionId
            },
            {
                $set: {
                    'expansions.$.loanedToName': loanedToName.trim(),
                    'expansions.$.loanDate': new Date(),
                    'expansions.$.loanedTo': null // Clear any registered user loan
                }
            },
            { new: true, runValidators: true }
        );
        
        if (!boardGame) {
            return res.status(404).json({ message: 'Board game or expansion not found' });
        }
        
        res.json({
            message: 'Expansion loaned successfully',
            boardGame
        });
    } catch (error) {
        logger.error('Loan expansion manually error:', error);
        res.status(400).json({
            message: 'Failed to loan expansion',
            error: error.message
        });
    }
};

const returnExpansionManually = async (req, res) => {
    try {
        const { expansionId } = req.body;
        const gameId = req.params.id;
        
        if (!expansionId) {
            return res.status(400).json({
                message: 'Expansion ID is required'
            });
        }

        const boardGame = await BoardGame.findOneAndUpdate(
            { 
                _id: gameId, 
                user: req.user._id,
                'expansions._id': expansionId
            },
            {
                $set: {
                    'expansions.$.loanedToName': null,
                    'expansions.$.loanDate': null
                }
            },
            { new: true, runValidators: true }
        );
        
        if (!boardGame) {
            return res.status(404).json({ message: 'Board game or expansion not found' });
        }
        
        res.json({
            message: 'Expansion returned successfully',
            boardGame
        });
    } catch (error) {
        logger.error('Return expansion manually error:', error);
        res.status(400).json({
            message: 'Failed to return expansion',
            error: error.message
        });
    }
};

const getStats = async (req, res) => {
    try {
        const userId = req.user._id;
        
        const [stats, borrowedStats] = await Promise.all([
            BoardGame.aggregate([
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
                        totalTimesPlayed: { $sum: '$timesPlayed' },
                        totalValue: { $sum: '$purchasePrice' },
                        averageRating: { $avg: '$rating' },
                        totalLoansGiven: {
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
                        }
                    }
                }
            ]),
            // Count games borrowed by this user
            BoardGame.aggregate([
                { 
                    $match: { 
                        $or: [
                            { loanedTo: userId },
                            { loanedToName: { $regex: new RegExp(req.user.firstName + '.*' + req.user.lastName, 'i') } }
                        ]
                    }
                },
                {
                    $group: {
                        _id: null,
                        gamesBorrowed: { $sum: 1 }
                    }
                }
            ])
        ]);
        
        const userStats = stats[0] || {
            totalGames: 0,
            ownedGames: 0,
            wishlistGames: 0,
            loanedOutGames: 0,
            totalTimesPlayed: 0,
            totalValue: 0,
            averageRating: 0,
            totalLoansGiven: 0
        };

        const borrowedCount = borrowedStats[0]?.gamesBorrowed || 0;
        
        const result = {
            ...userStats,
            gamesBorrowed: borrowedCount,
            totalLoansReceived: borrowedCount // For now, same as games borrowed
        };
        
        res.json(result);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to get stats',
            error: error.message
        });
    }
};

const getLoanedGames = async (req, res) => {
    try {
        const userId = req.user._id;
        
        // Find games loaned to this user (both by ObjectId and manual name matching)
        const loanedGames = await BoardGame.find({
            $or: [
                { loanedTo: userId },
                { loanedToName: { $regex: new RegExp(req.user.firstName + '.*' + req.user.lastName, 'i') } }
            ]
        })
        .populate('user', 'username firstName lastName email')
        .populate('loanedTo', 'username firstName lastName email')
        .sort({ loanDate: -1 });
        
        // Add a flag to indicate these are loaned games
        const loanedGamesWithFlag = loanedGames.map(game => ({
            ...game.toObject(),
            isLoanedToMe: true,
            owner: game.user
        }));
        
        res.json(loanedGamesWithFlag);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to get loaned games',
            error: error.message
        });
    }
};

module.exports = {
    createBoardGame,
    getAllBoardGames,
    getBoardGameById,
    updateBoardGame,
    deleteBoardGame,
    loanGame,
    returnGame,
    loanExpansion,
    returnExpansion,
    loanGameManually,
    returnGameManually,
    loanExpansionManually,
    returnExpansionManually,
    getStats,
    getLoanedGames
};