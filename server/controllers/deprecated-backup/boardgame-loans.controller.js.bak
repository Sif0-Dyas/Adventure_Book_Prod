const BoardGame = require('../models/boardgame.model');
const User = require('../models/user.model');
const { RESPONSE_MESSAGES } = require('../constants/gameConstants');
const { verifyFriendship } = require('../utils/friendshipHelpers');
const { successResponse, errorResponse, notFoundResponse, forbiddenResponse } = require('../utils/responseHelpers');

/**
 * Loan a game to a friend
 */
const loanGame = async (req, res) => {
    try {
        const { id } = req.params;
        const { friendId } = req.body;
        
        if (!friendId) {
            return errorResponse(res, 'Friend ID is required', 400);
        }
        
        // Verify friendship
        const areFriends = await verifyFriendship(req.user._id, friendId);
        if (!areFriends) {
            return forbiddenResponse(res, 'You can only loan games to friends');
        }
        
        // Find and update the game
        const boardGame = await BoardGame.findOne({ _id: id, user: req.user._id });

        if (!boardGame) {
            return notFoundResponse(res, RESPONSE_MESSAGES.ERROR.GAME_NOT_FOUND);
        }

        if (boardGame.status === 'Wishlist') {
            return errorResponse(res, 'Cannot loan wishlist games. Please add to collection first.', 400);
        }

        if (boardGame.loanedTo || boardGame.loanedToName) {
            return errorResponse(res, 'Game is already loaned out', 400);
        }
        
        boardGame.loanedTo = friendId;
        boardGame.loanDate = new Date();
        await boardGame.save();
        await boardGame.populate('user', 'username firstName lastName');
        
        successResponse(res, boardGame, RESPONSE_MESSAGES.SUCCESS.GAME_LOANED);
    } catch (error) {
        errorResponse(res, 'Failed to loan game', 400, error.message);
    }
};

/**
 * Return a loaned game
 */
const returnGame = async (req, res) => {
    try {
        const { id } = req.params;
        
        const boardGame = await BoardGame.findOne({ _id: id, user: req.user._id });
        
        if (!boardGame) {
            return notFoundResponse(res, RESPONSE_MESSAGES.ERROR.GAME_NOT_FOUND);
        }
        
        if (!boardGame.loanedTo && !boardGame.loanedToName) {
            return errorResponse(res, 'Game is not currently loaned out', 400);
        }
        
        boardGame.loanedTo = null;
        boardGame.loanedToName = null;
        boardGame.loanDate = null;
        await boardGame.save();
        await boardGame.populate('user', 'username firstName lastName');
        
        successResponse(res, boardGame, RESPONSE_MESSAGES.SUCCESS.GAME_RETURNED);
    } catch (error) {
        errorResponse(res, 'Failed to return game', 400, error.message);
    }
};

/**
 * Loan an expansion to a friend
 */
const loanExpansion = async (req, res) => {
    try {
        const { id } = req.params;
        const { friendId, expansionId } = req.body;
        
        if (!friendId || !expansionId) {
            return errorResponse(res, 'Friend ID and expansion ID are required', 400);
        }
        
        // Verify friendship
        const areFriends = await verifyFriendship(req.user._id, friendId);
        if (!areFriends) {
            return forbiddenResponse(res, 'You can only loan expansions to friends');
        }
        
        const boardGame = await BoardGame.findOne({ _id: id, user: req.user._id });
        
        if (!boardGame) {
            return notFoundResponse(res, RESPONSE_MESSAGES.ERROR.GAME_NOT_FOUND);
        }
        
        const expansion = boardGame.expansions.id(expansionId);
        if (!expansion) {
            return notFoundResponse(res, 'Expansion not found');
        }
        
        if (!expansion.owned) {
            return errorResponse(res, 'You do not own this expansion', 400);
        }
        
        if (expansion.loanedTo || expansion.loanedToName) {
            return errorResponse(res, 'Expansion is already loaned out', 400);
        }
        
        expansion.loanedTo = friendId;
        expansion.loanDate = new Date();
        await boardGame.save();
        await boardGame.populate('user', 'username firstName lastName');
        
        successResponse(res, boardGame, 'Expansion loaned successfully');
    } catch (error) {
        errorResponse(res, 'Failed to loan expansion', 400, error.message);
    }
};

/**
 * Return a loaned expansion
 */
const returnExpansion = async (req, res) => {
    try {
        const { id } = req.params;
        const { expansionId } = req.body;
        
        if (!expansionId) {
            return errorResponse(res, 'Expansion ID is required', 400);
        }
        
        const boardGame = await BoardGame.findOne({ _id: id, user: req.user._id });
        
        if (!boardGame) {
            return notFoundResponse(res, RESPONSE_MESSAGES.ERROR.GAME_NOT_FOUND);
        }
        
        const expansion = boardGame.expansions.id(expansionId);
        if (!expansion) {
            return notFoundResponse(res, 'Expansion not found');
        }
        
        if (!expansion.loanedTo && !expansion.loanedToName) {
            return errorResponse(res, 'Expansion is not currently loaned out', 400);
        }
        
        expansion.loanedTo = null;
        expansion.loanedToName = null;
        expansion.loanDate = null;
        await boardGame.save();
        await boardGame.populate('user', 'username firstName lastName');
        
        successResponse(res, boardGame, 'Expansion returned successfully');
    } catch (error) {
        errorResponse(res, 'Failed to return expansion', 400, error.message);
    }
};

/**
 * Loan a game manually (without friend verification)
 */
const loanGameManually = async (req, res) => {
    try {
        const { id } = req.params;
        const { loanedToName } = req.body;
        
        if (!loanedToName) {
            return errorResponse(res, 'Loaned to name is required', 400);
        }
        
        const boardGame = await BoardGame.findOne({ _id: id, user: req.user._id });

        if (!boardGame) {
            return notFoundResponse(res, RESPONSE_MESSAGES.ERROR.GAME_NOT_FOUND);
        }

        if (boardGame.status === 'Wishlist') {
            return errorResponse(res, 'Cannot loan wishlist games. Please add to collection first.', 400);
        }

        if (boardGame.loanedTo || boardGame.loanedToName) {
            return errorResponse(res, 'Game is already loaned out', 400);
        }

        boardGame.loanedToName = loanedToName;
        boardGame.loanDate = new Date();
        await boardGame.save();
        await boardGame.populate('user', 'username firstName lastName');
        
        successResponse(res, boardGame, RESPONSE_MESSAGES.SUCCESS.GAME_LOANED);
    } catch (error) {
        errorResponse(res, 'Failed to loan game manually', 400, error.message);
    }
};

/**
 * Return a manually loaned game
 */
const returnGameManually = async (req, res) => {
    try {
        const { id } = req.params;
        
        const boardGame = await BoardGame.findOne({ _id: id, user: req.user._id });
        
        if (!boardGame) {
            return notFoundResponse(res, RESPONSE_MESSAGES.ERROR.GAME_NOT_FOUND);
        }
        
        if (!boardGame.loanedToName) {
            return errorResponse(res, 'Game is not currently loaned out manually', 400);
        }
        
        boardGame.loanedToName = null;
        boardGame.loanDate = null;
        await boardGame.save();
        await boardGame.populate('user', 'username firstName lastName');
        
        successResponse(res, boardGame, RESPONSE_MESSAGES.SUCCESS.GAME_RETURNED);
    } catch (error) {
        errorResponse(res, 'Failed to return game manually', 400, error.message);
    }
};

/**
 * Loan an expansion manually
 */
const loanExpansionManually = async (req, res) => {
    try {
        const { id } = req.params;
        const { expansionId, loanedToName } = req.body;
        
        if (!expansionId || !loanedToName) {
            return errorResponse(res, 'Expansion ID and loaned to name are required', 400);
        }
        
        const boardGame = await BoardGame.findOne({ _id: id, user: req.user._id });
        
        if (!boardGame) {
            return notFoundResponse(res, RESPONSE_MESSAGES.ERROR.GAME_NOT_FOUND);
        }
        
        const expansion = boardGame.expansions.id(expansionId);
        if (!expansion) {
            return notFoundResponse(res, 'Expansion not found');
        }
        
        if (!expansion.owned) {
            return errorResponse(res, 'You do not own this expansion', 400);
        }
        
        if (expansion.loanedTo || expansion.loanedToName) {
            return errorResponse(res, 'Expansion is already loaned out', 400);
        }
        
        expansion.loanedToName = loanedToName;
        expansion.loanDate = new Date();
        await boardGame.save();
        await boardGame.populate('user', 'username firstName lastName');
        
        successResponse(res, boardGame, 'Expansion loaned manually successfully');
    } catch (error) {
        errorResponse(res, 'Failed to loan expansion manually', 400, error.message);
    }
};

/**
 * Return a manually loaned expansion
 */
const returnExpansionManually = async (req, res) => {
    try {
        const { id } = req.params;
        const { expansionId } = req.body;
        
        if (!expansionId) {
            return errorResponse(res, 'Expansion ID is required', 400);
        }
        
        const boardGame = await BoardGame.findOne({ _id: id, user: req.user._id });
        
        if (!boardGame) {
            return notFoundResponse(res, RESPONSE_MESSAGES.ERROR.GAME_NOT_FOUND);
        }
        
        const expansion = boardGame.expansions.id(expansionId);
        if (!expansion) {
            return notFoundResponse(res, 'Expansion not found');
        }
        
        if (!expansion.loanedToName) {
            return errorResponse(res, 'Expansion is not currently loaned out manually', 400);
        }
        
        expansion.loanedToName = null;
        expansion.loanDate = null;
        await boardGame.save();
        await boardGame.populate('user', 'username firstName lastName');
        
        successResponse(res, boardGame, 'Expansion returned manually successfully');
    } catch (error) {
        errorResponse(res, 'Failed to return expansion manually', 400, error.message);
    }
};

/**
 * Get games loaned to the current user
 */
const getLoanedGames = async (req, res) => {
    try {
        const userId = req.user._id;
        
        // Find games loaned to this user by friends
        const loanedGames = await BoardGame.find({
            $or: [
                { loanedTo: userId },
                { loanedToName: { $regex: new RegExp(req.user.firstName + '.*' + req.user.lastName, 'i') } }
            ]
        }).populate('user', 'username firstName lastName')
          .sort({ loanDate: -1 });
        
        successResponse(res, loanedGames, 'Loaned games retrieved successfully');
    } catch (error) {
        errorResponse(res, 'Failed to fetch loaned games', 500, error.message);
    }
};

module.exports = {
    loanGame,
    returnGame,
    loanExpansion,
    returnExpansion,
    loanGameManually,
    returnGameManually,
    loanExpansionManually,
    returnExpansionManually,
    getLoanedGames
};