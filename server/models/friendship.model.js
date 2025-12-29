const mongoose = require('mongoose');

const FriendshipSchema = new mongoose.Schema({
    requester: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'declined', 'blocked'],
        default: 'pending'
    }
}, { 
    timestamps: true,
    // Ensure unique friendship pairs
    index: [
        { requester: 1, recipient: 1 },
        { unique: true }
    ]
});

// Prevent users from sending friend requests to themselves
FriendshipSchema.pre('save', function(next) {
    if (this.requester.toString() === this.recipient.toString()) {
        const error = new Error('Cannot send friend request to yourself');
        return next(error);
    }
    next();
});

// Method to get all friends for a user
FriendshipSchema.statics.getFriends = async function(userId) {
    const friendships = await this.find({
        $or: [
            { requester: userId, status: 'accepted' },
            { recipient: userId, status: 'accepted' }
        ]
    }).populate('requester recipient', 'username firstName lastName email');

    return friendships.map(friendship => {
        // Return the friend (not the current user)
        return friendship.requester._id.toString() === userId.toString() 
            ? friendship.recipient 
            : friendship.requester;
    });
};

// Method to get pending friend requests for a user
FriendshipSchema.statics.getPendingRequests = async function(userId) {
    return await this.find({
        recipient: userId,
        status: 'pending'
    }).populate('requester', 'username firstName lastName email');
};

// Method to get sent friend requests for a user
FriendshipSchema.statics.getSentRequests = async function(userId) {
    return await this.find({
        requester: userId,
        status: 'pending'
    }).populate('recipient', 'username firstName lastName email');
};

module.exports = mongoose.model('Friendship', FriendshipSchema);