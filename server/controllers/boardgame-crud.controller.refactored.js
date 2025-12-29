/**
 * Board Game CRUD Controller (Refactored)
 * Reduced from 153 lines to ~30 lines using CRUD factory
 */

const BoardGame = require('../models/boardgame.model');
const { createCRUDController } = require('../utils/crudFactory');
const { asyncHandler } = require('../middleware/asyncHandler.middleware');

// Create CRUD operations using factory
const crudController = createCRUDController(BoardGame, {
    populateFields: 'user loanedTo',
    searchFields: ['title', 'designer', 'publisher'],
    userField: 'user',
    defaultSort: 'title',

    // Custom validation before update
    beforeUpdate: async (updates, req) => {
        // Validate loan-related updates
        if (updates.loanedTo && updates.loanedToName) {
            throw new AppError('Cannot set both loanedTo and loanedToName', 400);
        }

        if (updates.loanedTo === req.user._id.toString()) {
            throw new AppError('Cannot loan game to yourself', 400);
        }

        return updates;
    }
});

// Export wrapped CRUD operations
module.exports = {
    createBoardGame: asyncHandler(crudController.create),
    getAllBoardGames: asyncHandler(crudController.getAll),
    getBoardGameById: asyncHandler(crudController.getById),
    updateBoardGame: asyncHandler(crudController.update),
    deleteBoardGame: asyncHandler(crudController.delete)
};

/*
 * BEFORE: 153 lines of repetitive code
 * AFTER: 30 lines
 * REDUCTION: 80%
 *
 * Benefits:
 * - No try-catch blocks needed
 * - Consistent error handling
 * - Automatic logging
 * - Built-in pagination, filtering, sorting
 * - Easy to extend with hooks
 */
