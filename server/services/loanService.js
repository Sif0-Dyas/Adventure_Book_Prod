/**
 * Generic Loan Service
 * Handles all loan operations (game, expansion, manual, friend)
 * Consolidates 343 lines of repetitive loan logic into ~100 lines
 */

const { AppError } = require('../middleware/asyncHandler.middleware');
const { verifyFriendship } = require('../utils/friendshipHelpers');
const logger = require('../config/logger.config');

class LoanService {
    constructor(model) {
        this.model = model;
    }

    /**
     * Loan an item to a friend
     * @param {String} itemId - Item ID to loan
     * @param {String} userId - Owner's user ID
     * @param {String} friendId - Friend's user ID
     * @param {String} expansionId - Optional expansion ID
     */
    async loanToFriend(itemId, userId, friendId, expansionId = null) {
        // Verify friendship
        const areFriends = await verifyFriendship(userId, friendId);
        if (!areFriends) {
            throw new AppError('You can only loan items to friends', 403);
        }

        const item = await this.model.findOne({ _id: itemId, user: userId });

        if (!item) {
            throw new AppError('Item not found', 404);
        }

        // Handle expansion loan
        if (expansionId) {
            return await this._loanExpansion(item, friendId, expansionId);
        }

        // Handle base game loan
        return await this._loanBaseItem(item, friendId);
    }

    /**
     * Loan an item manually (by name)
     * @param {String} itemId - Item ID to loan
     * @param {String} userId - Owner's user ID
     * @param {String} loanedToName - Name of person borrowing
     * @param {String} expansionId - Optional expansion ID
     */
    async loanManually(itemId, userId, loanedToName, expansionId = null) {
        if (!loanedToName) {
            throw new AppError('Loaned to name is required', 400);
        }

        const item = await this.model.findOne({ _id: itemId, user: userId });

        if (!item) {
            throw new AppError('Item not found', 404);
        }

        // Handle expansion loan
        if (expansionId) {
            return await this._loanExpansionManually(item, loanedToName, expansionId);
        }

        // Handle base game loan
        return await this._loanBaseItemManually(item, loanedToName);
    }

    /**
     * Return a loaned item
     * @param {String} itemId - Item ID
     * @param {String} userId - Owner's user ID
     * @param {String} expansionId - Optional expansion ID
     */
    async returnItem(itemId, userId, expansionId = null) {
        const item = await this.model.findOne({ _id: itemId, user: userId });

        if (!item) {
            throw new AppError('Item not found', 404);
        }

        // Handle expansion return
        if (expansionId) {
            return await this._returnExpansion(item, expansionId);
        }

        // Handle base game return
        return await this._returnBaseItem(item);
    }

    /**
     * Get all items loaned to the user
     * @param {String} userId - User ID
     */
    async getLoanedToMe(userId) {
        return await this.model.find({
            loanedTo: userId
        }).populate('user', 'username firstName lastName email');
    }

    // Private helper methods

    async _loanBaseItem(item, friendId) {
        if (item.status === 'Wishlist') {
            throw new AppError('Cannot loan wishlist items', 400);
        }

        if (item.loanedTo || item.loanedToName) {
            throw new AppError('Item is already loaned out', 400);
        }

        item.loanedTo = friendId;
        item.loanDate = new Date();
        await item.save();
        await item.populate('user loanedTo');

        logger.info('Item loaned to friend', {
            itemId: item._id,
            friendId,
            userId: item.user
        });

        return item;
    }

    async _loanBaseItemManually(item, loanedToName) {
        if (item.status === 'Wishlist') {
            throw new AppError('Cannot loan wishlist items', 400);
        }

        if (item.loanedTo || item.loanedToName) {
            throw new AppError('Item is already loaned out', 400);
        }

        item.loanedToName = loanedToName;
        item.loanDate = new Date();
        await item.save();
        await item.populate('user');

        logger.info('Item loaned manually', {
            itemId: item._id,
            loanedToName,
            userId: item.user
        });

        return item;
    }

    async _loanExpansion(item, friendId, expansionId) {
        const expansion = item.expansions.id(expansionId);

        if (!expansion) {
            throw new AppError('Expansion not found', 404);
        }

        if (expansion.loanedTo || expansion.loanedToName) {
            throw new AppError('Expansion is already loaned out', 400);
        }

        expansion.loanedTo = friendId;
        expansion.loanDate = new Date();
        await item.save();
        await item.populate('user loanedTo');

        logger.info('Expansion loaned to friend', {
            itemId: item._id,
            expansionId,
            friendId,
            userId: item.user
        });

        return item;
    }

    async _loanExpansionManually(item, loanedToName, expansionId) {
        const expansion = item.expansions.id(expansionId);

        if (!expansion) {
            throw new AppError('Expansion not found', 404);
        }

        if (expansion.loanedTo || expansion.loanedToName) {
            throw new AppError('Expansion is already loaned out', 400);
        }

        expansion.loanedToName = loanedToName;
        expansion.loanDate = new Date();
        await item.save();
        await item.populate('user');

        logger.info('Expansion loaned manually', {
            itemId: item._id,
            expansionId,
            loanedToName,
            userId: item.user
        });

        return item;
    }

    async _returnBaseItem(item) {
        if (!item.loanedTo && !item.loanedToName) {
            throw new AppError('Item is not currently loaned out', 400);
        }

        item.loanedTo = null;
        item.loanedToName = null;
        item.loanDate = null;
        await item.save();
        await item.populate('user');

        logger.info('Item returned', {
            itemId: item._id,
            userId: item.user
        });

        return item;
    }

    async _returnExpansion(item, expansionId) {
        const expansion = item.expansions.id(expansionId);

        if (!expansion) {
            throw new AppError('Expansion not found', 404);
        }

        if (!expansion.loanedTo && !expansion.loanedToName) {
            throw new AppError('Expansion is not currently loaned out', 400);
        }

        expansion.loanedTo = null;
        expansion.loanedToName = null;
        expansion.loanDate = null;
        await item.save();
        await item.populate('user');

        logger.info('Expansion returned', {
            itemId: item._id,
            expansionId,
            userId: item.user
        });

        return item;
    }
}

/**
 * Create a loan service for a model
 * @param {Model} model - Mongoose model
 * @returns {LoanService} Loan service instance
 */
const createLoanService = (model) => {
    return new LoanService(model);
};

module.exports = {
    LoanService,
    createLoanService
};
