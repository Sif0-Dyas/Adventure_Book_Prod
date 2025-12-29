const Friendship = require('../models/friendship.model');
const User = require('../models/user.model');
const BoardGame = require('../models/boardgame.model');
const { FRIENDSHIP_STATUS, RESPONSE_MESSAGES } = require('../constants/gameConstants');
const { buildFriendshipQuery, verifyFriendship, findExistingFriendship } = require('../utils/friendshipHelpers');
const { successResponse, errorResponse, notFoundResponse, forbiddenResponse, createdResponse } = require('../utils/responseHelpers');

// Get all friends
const getFriends = async (req, res) => {
    try {
        const friends = await Friendship.getFriends(req.user._id);
        successResponse(res, friends, 'Friends retrieved successfully');
    } catch (error) {
        errorResponse(res, 'Failed to get friends', 500, error.message);
    }
};

// Get pending friend requests
const getPendingRequests = async (req, res) => {
    try {
        const pendingRequests = await Friendship.getPendingRequests(req.user._id);
        successResponse(res, pendingRequests, 'Pending requests retrieved successfully');
    } catch (error) {
        errorResponse(res, 'Failed to get pending requests', 500, error.message);
    }
};

// Get sent friend requests
const getSentRequests = async (req, res) => {
    try {
        const sentRequests = await Friendship.getSentRequests(req.user._id);
        successResponse(res, sentRequests, 'Sent requests retrieved successfully');
    } catch (error) {
        errorResponse(res, 'Failed to get sent requests', 500, error.message);
    }
};

// Search users to add as friends
const searchUsers = async (req, res) => {
    try {
        const { query } = req.query;
        
        if (!query || query.trim().length < 2) {
            return errorResponse(res, 'Search query must be at least 2 characters', 400);
        }

        const users = await User.find({
            _id: { $ne: req.user._id }, // Exclude current user
            $or: [
                { username: { $regex: query, $options: 'i' } },
                { firstName: { $regex: query, $options: 'i' } },
                { lastName: { $regex: query, $options: 'i' } },
                { email: { $regex: query, $options: 'i' } }
            ]
        }).select('username firstName lastName email').limit(10);

        successResponse(res, users, 'Users found successfully');
    } catch (error) {
        errorResponse(res, 'Failed to search users', 500, error.message);
    }
};

// Send friend request
const sendFriendRequest = async (req, res) => {
    try {
        const { recipientId } = req.body;
        
        if (!recipientId) {
            return errorResponse(res, 'Recipient ID is required', 400);
        }

        if (recipientId === req.user._id.toString()) {
            return errorResponse(res, RESPONSE_MESSAGES.ERROR.CANNOT_FRIEND_SELF, 400);
        }

        // Check if recipient exists
        const recipient = await User.findById(recipientId);
        if (!recipient) {
            return notFoundResponse(res, RESPONSE_MESSAGES.ERROR.USER_NOT_FOUND);
        }

        // Check if friendship already exists
        const existingFriendship = await findExistingFriendship(req.user._id, recipientId);

        if (existingFriendship) {
            if (existingFriendship.status === FRIENDSHIP_STATUS.ACCEPTED) {
                return errorResponse(res, RESPONSE_MESSAGES.ERROR.ALREADY_FRIENDS, 400);
            } else if (existingFriendship.status === FRIENDSHIP_STATUS.PENDING) {
                return errorResponse(res, RESPONSE_MESSAGES.ERROR.PENDING_REQUEST, 400);
            }
        }

        // Create new friendship request
        const friendship = new Friendship({
            requester: req.user._id,
            recipient: recipientId,
            status: FRIENDSHIP_STATUS.PENDING
        });

        await friendship.save();
        await friendship.populate('recipient', 'username firstName lastName email');

        createdResponse(res, friendship, RESPONSE_MESSAGES.SUCCESS.FRIEND_REQUEST_SENT);
    } catch (error) {
        errorResponse(res, 'Failed to send friend request', 400, error.message);
    }
};

// Accept friend request
const acceptFriendRequest = async (req, res) => {
    try {
        const { requestId } = req.params;
        
        const friendship = await Friendship.findOne({
            _id: requestId,
            recipient: req.user._id,
            status: FRIENDSHIP_STATUS.PENDING
        });

        if (!friendship) {
            return notFoundResponse(res, 'Friend request not found');
        }

        friendship.status = FRIENDSHIP_STATUS.ACCEPTED;
        await friendship.save();
        await friendship.populate('requester', 'username firstName lastName email');

        successResponse(res, friendship, RESPONSE_MESSAGES.SUCCESS.FRIEND_REQUEST_ACCEPTED);
    } catch (error) {
        errorResponse(res, 'Failed to accept friend request', 400, error.message);
    }
};

// Decline friend request
const declineFriendRequest = async (req, res) => {
    try {
        const { requestId } = req.params;
        
        const friendship = await Friendship.findOne({
            _id: requestId,
            recipient: req.user._id,
            status: FRIENDSHIP_STATUS.PENDING
        });

        if (!friendship) {
            return notFoundResponse(res, 'Friend request not found');
        }

        await friendship.deleteOne();

        successResponse(res, null, 'Friend request declined');
    } catch (error) {
        errorResponse(res, 'Failed to decline friend request', 400, error.message);
    }
};

// Remove friend
const removeFriend = async (req, res) => {
    try {
        const { friendId } = req.params;
        
        const friendship = await Friendship.findOne({
            $or: [
                { requester: req.user._id, recipient: friendId, status: 'accepted' },
                { requester: friendId, recipient: req.user._id, status: 'accepted' }
            ]
        });

        if (!friendship) {
            return res.status(404).json({
                message: 'Friendship not found'
            });
        }

        await friendship.deleteOne();

        res.json({
            message: 'Friend removed successfully'
        });
    } catch (error) {
        res.status(400).json({
            message: 'Failed to remove friend',
            error: error.message
        });
    }
};

// Get friends who own a specific game
const getFriendsWhoOwnGame = async (req, res) => {
    try {
        const { gameTitle } = req.query;
        
        if (!gameTitle) {
            return res.status(400).json({
                message: 'Game title is required'
            });
        }

        // Get user's friends
        const friends = await Friendship.getFriends(req.user._id);
        const friendIds = friends.map(friend => friend._id);

        if (friendIds.length === 0) {
            return res.json([]);
        }

        // Find friends who own this game
        const friendsWithGame = await BoardGame.find({
            user: { $in: friendIds },
            title: { $regex: gameTitle, $options: 'i' },
            status: 'Owned'
        }).populate('user', 'username firstName lastName email')
        .select('title user status condition');

        // Group by user and include game details
        const result = friendsWithGame.reduce((acc, game) => {
            const existingFriend = acc.find(f => f.user._id.toString() === game.user._id.toString());
            
            if (existingFriend) {
                existingFriend.games.push({
                    title: game.title,
                    status: game.status,
                    condition: game.condition
                });
            } else {
                acc.push({
                    user: game.user,
                    games: [{
                        title: game.title,
                        status: game.status,
                        condition: game.condition
                    }]
                });
            }
            
            return acc;
        }, []);

        res.json(result);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to get friends who own game',
            error: error.message
        });
    }
};

// Get friends who own a specific expansion
const getFriendsWhoOwnExpansion = async (req, res) => {
    try {
        const { gameTitle, expansionTitle } = req.query;
        
        if (!gameTitle || !expansionTitle) {
            return res.status(400).json({
                message: 'Game title and expansion title are required'
            });
        }

        // Get user's friends
        const friends = await Friendship.getFriends(req.user._id);
        const friendIds = friends.map(friend => friend._id);

        if (friendIds.length === 0) {
            return res.json([]);
        }

        // Find friends who own this expansion
        const friendsWithExpansion = await BoardGame.find({
            user: { $in: friendIds },
            title: { $regex: gameTitle, $options: 'i' },
            'expansions.title': { $regex: expansionTitle, $options: 'i' },
            'expansions.owned': true
        }).populate('user', 'username firstName lastName email')
        .select('title user expansions');

        // Extract expansion data and group by user
        const result = [];
        
        friendsWithExpansion.forEach(game => {
            game.expansions.forEach(expansion => {
                if (expansion.title.toLowerCase().includes(expansionTitle.toLowerCase()) && expansion.owned) {
                    const existingFriend = result.find(f => f.user._id.toString() === game.user._id.toString());
                    
                    const expansionData = {
                        title: expansion.title,
                        condition: expansion.condition,
                        loanedTo: expansion.loanedTo,
                        loanDate: expansion.loanDate
                    };
                    
                    if (existingFriend) {
                        existingFriend.expansions.push(expansionData);
                    } else {
                        result.push({
                            user: game.user,
                            gameTitle: game.title,
                            expansions: [expansionData]
                        });
                    }
                }
            });
        });

        res.json(result);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to get friends who own expansion',
            error: error.message
        });
    }
};

// Get a friend's collection
const getFriendCollection = async (req, res) => {
    try {
        const { friendId } = req.params;
        const userId = req.user._id;

        // Check if they are actually friends
        const friendship = await Friendship.findOne(buildFriendshipQuery(userId, friendId));

        if (!friendship) {
            return forbiddenResponse(res, 'You can only view collections of your friends');
        }

        // Get friend's games and games loaned to them by current user
        const [friendGames, myLoanedGames] = await Promise.all([
            BoardGame.find({ user: friendId })
                .populate('user', 'username firstName lastName')
                .sort({ createdAt: -1 }),
            BoardGame.find({
                user: userId,
                $or: [
                    { loanedTo: friendId },
                    { loanedToName: { $regex: new RegExp(req.user.firstName + '.*' + req.user.lastName, 'i') } }
                ]
            })
                .populate('user', 'username firstName lastName')
                .sort({ loanDate: -1 })
        ]);

        // Mark loaned games with additional info
        const loanedGamesWithFlag = myLoanedGames.map(game => ({
            ...game.toObject(),
            isLoanedToFriend: true
        }));

        // Combine all games - friend's games first, then loaned games
        const allGames = [...friendGames, ...loanedGamesWithFlag];

        successResponse(res, allGames, 'Friend collection retrieved successfully');
    } catch (error) {
        errorResponse(res, 'Failed to get friend collection', 500, error.message);
    }
};

// Get a specific game from a friend's collection
const getFriendGame = async (req, res) => {
    try {
        const { friendId, gameId } = req.params;
        const userId = req.user._id;

        // Check if they are actually friends
        const friendship = await Friendship.findOne({
            $or: [
                { requester: userId, recipient: friendId, status: 'accepted' },
                { requester: friendId, recipient: userId, status: 'accepted' }
            ]
        });

        if (!friendship) {
            return res.status(403).json({
                message: 'You can only view games of your friends'
            });
        }

        // First check if it's one of your games loaned to them
        const myLoanedGame = await BoardGame.findOne({
            _id: gameId,
            user: userId,
            $or: [
                { loanedTo: friendId },
                { loanedToName: { $regex: new RegExp(req.user.firstName + '.*' + req.user.lastName, 'i') } }
            ]
        }).populate('user', 'username firstName lastName');

        if (myLoanedGame) {
            return res.json({
                ...myLoanedGame.toObject(),
                isLoanedToFriend: true
            });
        }

        // Otherwise, get the friend's game
        const friendGame = await BoardGame.findOne({
            _id: gameId,
            user: friendId
        }).populate('user', 'username firstName lastName');

        if (!friendGame) {
            return res.status(404).json({
                message: 'Game not found'
            });
        }

        res.json(friendGame);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to get friend game',
            error: error.message
        });
    }
};

module.exports = {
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
};