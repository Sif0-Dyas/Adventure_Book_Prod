const express = require('express');
const {
    getFriends,
    getPendingRequests,
    getSentRequests,
    searchUsers,
    sendFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
    removeFriend,
    getFriendsWhoOwnGame,
    getFriendsWhoOwnExpansion,
    getFriendCollection,
    getFriendGame
} = require('../controllers/friends.controller.refactored');
const { authenticate } = require('../middleware/auth.middleware');
const { enhancedCSRFProtection } = require('../middleware/csrf.middleware');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all friends
router.get('/', getFriends);

// Get pending friend requests
router.get('/pending', getPendingRequests);

// Get sent friend requests
router.get('/sent', getSentRequests);

// Search users
router.get('/search', searchUsers);

// Get friends who own a specific game
router.get('/who-owns', getFriendsWhoOwnGame);

// Get friends who own a specific expansion
router.get('/who-owns-expansion', getFriendsWhoOwnExpansion);

// Get a friend's collection
router.get('/:friendId/collection', getFriendCollection);

// Get a specific game from a friend's collection
router.get('/:friendId/games/:gameId', getFriendGame);

// State-changing routes require CSRF protection
// Send friend request
router.post('/request', enhancedCSRFProtection, sendFriendRequest);

// Accept friend request
router.put('/accept/:requestId', enhancedCSRFProtection, acceptFriendRequest);

// Decline friend request
router.delete('/decline/:requestId', enhancedCSRFProtection, declineFriendRequest);

// Remove friend
router.delete('/:friendId', enhancedCSRFProtection, removeFriend);

module.exports = router;