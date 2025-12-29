const BoardGame = require('../models/boardgame.model');
const { RESPONSE_MESSAGES } = require('../constants/gameConstants');
const { successResponse, errorResponse, notFoundResponse, createdResponse } = require('../utils/responseHelpers');

/**
 * Create a new board game
 */
const createBoardGame = async (req, res) => {
    try {
        const boardGame = new BoardGame({
            ...req.body,
            user: req.user._id
        });
        
        const savedBoardGame = await boardGame.save();
        await savedBoardGame.populate('user', 'username firstName lastName');
        
        createdResponse(res, savedBoardGame, RESPONSE_MESSAGES.SUCCESS.GAME_CREATED);
    } catch (error) {
        errorResponse(res, 'Failed to add board game', 400, error.errors || error.message);
    }
};

/**
 * Get all board games for the authenticated user
 */
const getAllBoardGames = async (req, res) => {
    try {
        const { status, category, search, sortBy = 'title', sortOrder = 'asc' } = req.query;
        
        const query = { user: req.user._id };
        
        // Apply filters
        if (status) {
            query.status = status;
        }
        
        if (category) {
            query.category = category;
        }
        
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { designer: { $regex: search, $options: 'i' } }
            ];
        }
        
        // Build sort object
        const sortObj = {};
        sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;
        
        const boardGames = await BoardGame.find(query)
            .populate('user', 'username firstName lastName')
            .sort(sortObj);
            
        successResponse(res, boardGames, 'Board games retrieved successfully');
    } catch (error) {
        errorResponse(res, 'Failed to fetch board games', 500, error.message);
    }
};

/**
 * Get a single board game by ID
 */
const getBoardGameById = async (req, res) => {
    try {
        const { id } = req.params;
        const boardGame = await BoardGame.findOne({ 
            _id: id, 
            user: req.user._id 
        }).populate('user', 'username firstName lastName');
        
        if (!boardGame) {
            return notFoundResponse(res, RESPONSE_MESSAGES.ERROR.GAME_NOT_FOUND);
        }
        
        successResponse(res, boardGame, 'Board game retrieved successfully');
    } catch (error) {
        errorResponse(res, 'Failed to fetch board game', 500, error.message);
    }
};

/**
 * Update a board game
 */
const updateBoardGame = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = { ...req.body };
        
        // Remove fields that shouldn't be updated directly
        delete updates.user;
        delete updates._id;
        delete updates.createdAt;
        
        // Validate loan-related updates
        if (updates.loanedTo && updates.loanedToName) {
            return errorResponse(res, 'Cannot set both loanedTo and loanedToName', 400);
        }
        
        if (updates.loanedTo === req.user._id.toString()) {
            return errorResponse(res, 'Cannot loan game to yourself', 400);
        }
        
        const boardGame = await BoardGame.findOneAndUpdate(
            { _id: id, user: req.user._id },
            updates,
            { new: true, runValidators: true }
        ).populate('user', 'username firstName lastName');
        
        if (!boardGame) {
            return notFoundResponse(res, RESPONSE_MESSAGES.ERROR.GAME_NOT_FOUND);
        }
        
        successResponse(res, boardGame, RESPONSE_MESSAGES.SUCCESS.GAME_UPDATED);
    } catch (error) {
        if (error.name === 'ValidationError') {
            errorResponse(res, 'Validation error', 400, error.errors);
        } else {
            errorResponse(res, 'Failed to update board game', 400, error.message);
        }
    }
};

/**
 * Delete a board game
 */
const deleteBoardGame = async (req, res) => {
    try {
        const { id } = req.params;
        const boardGame = await BoardGame.findOneAndDelete({ 
            _id: id, 
            user: req.user._id 
        });
        
        if (!boardGame) {
            return notFoundResponse(res, RESPONSE_MESSAGES.ERROR.GAME_NOT_FOUND);
        }
        
        successResponse(res, null, RESPONSE_MESSAGES.SUCCESS.GAME_DELETED);
    } catch (error) {
        errorResponse(res, 'Failed to delete board game', 500, error.message);
    }
};

module.exports = {
    createBoardGame,
    getAllBoardGames,
    getBoardGameById,
    updateBoardGame,
    deleteBoardGame
};