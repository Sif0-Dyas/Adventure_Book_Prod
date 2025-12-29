const Friendship = require('../models/friendship.model');
const { FRIENDSHIP_STATUS } = require('../constants/gameConstants');

/**
 * Build friendship query for two users
 * @param {string} userId1 - First user ID
 * @param {string} userId2 - Second user ID
 * @param {string} status - Optional status filter (default: 'accepted')
 * @returns {Object} MongoDB query object
 */
const buildFriendshipQuery = (userId1, userId2, status = FRIENDSHIP_STATUS.ACCEPTED) => ({
    $or: [
        { requester: userId1, recipient: userId2, status },
        { requester: userId2, recipient: userId1, status }
    ]
});

/**
 * Verify if two users are friends
 * @param {string} userId1 - First user ID
 * @param {string} userId2 - Second user ID
 * @returns {Promise<boolean>} True if users are friends
 */
const verifyFriendship = async (userId1, userId2) => {
    try {
        const friendship = await Friendship.findOne(buildFriendshipQuery(userId1, userId2));
        return !!friendship;
    } catch (error) {
        return false;
    }
};

/**
 * Get friendship status between two users
 * @param {string} userId1 - First user ID
 * @param {string} userId2 - Second user ID
 * @returns {Promise<string|null>} Friendship status or null if no relationship
 */
const getFriendshipStatus = async (userId1, userId2) => {
    try {
        const friendship = await Friendship.findOne({
            $or: [
                { requester: userId1, recipient: userId2 },
                { requester: userId2, recipient: userId1 }
            ]
        });
        return friendship ? friendship.status : null;
    } catch (error) {
        return null;
    }
};

/**
 * Check if friendship exists with any status
 * @param {string} userId1 - First user ID
 * @param {string} userId2 - Second user ID
 * @returns {Promise<Object|null>} Friendship object or null
 */
const findExistingFriendship = async (userId1, userId2) => {
    try {
        return await Friendship.findOne({
            $or: [
                { requester: userId1, recipient: userId2 },
                { requester: userId2, recipient: userId1 }
            ]
        });
    } catch (error) {
        return null;
    }
};

module.exports = {
    buildFriendshipQuery,
    verifyFriendship,
    getFriendshipStatus,
    findExistingFriendship
};