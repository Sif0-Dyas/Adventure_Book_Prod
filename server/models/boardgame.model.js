const mongoose = require('mongoose');

const BoardGameSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Game title is required"],
        minlength: [1, "Game title must be at least 1 character"]
    },
    designer: {
        type: String,
        default: ""
    },
    publisher: {
        type: String,
        default: ""
    },
    yearPublished: {
        type: Number,
        min: [1800, "Year must be after 1800"],
        max: [new Date().getFullYear() + 5, "Year cannot be more than 5 years in the future"]
    },
    minPlayers: {
        type: Number,
        min: [1, "Minimum players must be at least 1"],
        default: 1
    },
    maxPlayers: {
        type: Number,
        min: [1, "Maximum players must be at least 1"],
        validate: {
            validator: function(v) {
                // Skip validation if maxPlayers is not set or if minPlayers is not available
                if (!v) return true;
                return !this.minPlayers || v >= this.minPlayers;
            },
            message: "Maximum players must be greater than or equal to minimum players"
        }
    },
    playingTime: {
        type: Number,
        min: [1, "Playing time must be at least 1 minute"]
    },
    minAge: {
        type: Number,
        min: [0, "Minimum age cannot be negative"]
    },
    complexity: {
        type: Number,
        min: [1, "Complexity must be between 1 and 5"],
        max: [5, "Complexity must be between 1 and 5"]
    },
    rating: {
        type: Number,
        min: [1, "Rating must be between 1 and 10"],
        max: [10, "Rating must be between 1 and 10"]
    },
    description: {
        type: String,
        default: ""
    },
    isExpansion: {
        type: Boolean,
        default: false
    },
    categories: [{
        type: String
    }],
    mechanics: [{
        type: String
    }],
    imageUrl: {
        type: String,
        default: ""
    },
    purchasePrice: {
        type: Number,
        min: [0, "Price cannot be negative"]
    },
    purchaseDate: {
        type: Date
    },
    purchaseLocation: {
        type: String,
        default: ""
    },
    condition: {
        type: String,
        enum: ['New', 'Like New', 'Very Good', 'Good', 'Fair', 'Poor'],
        default: 'New'
    },
    status: {
        type: String,
        enum: ['Owned', 'Wishlist', 'Previously Owned', 'Want to Trade'],
        default: 'Owned'
    },
    timesPlayed: {
        type: Number,
        min: [0, "Times played cannot be negative"],
        default: 0
    },
    lastPlayed: {
        type: Date
    },
    notes: {
        type: String,
        default: ""
    },
    missingPieces: {
        type: Boolean,
        default: false
    },
    missingPiecesDetails: {
        type: String,
        default: ""
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    loanedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    loanedToName: {
        type: String,
        default: null
    },
    loanDate: {
        type: Date,
        default: null
    },
    expansions: [{
        title: {
            type: String,
            required: true
        },
        owned: {
            type: Boolean,
            default: false
        },
        condition: {
            type: String,
            enum: ['New', 'Like New', 'Very Good', 'Good', 'Fair', 'Poor'],
            default: 'New'
        },
        loanedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },
        loanedToName: {
            type: String,
            default: null
        },
        loanDate: {
            type: Date,
            default: null
        },
        notes: {
            type: String,
            default: ""
        }
    }]
}, { timestamps: true });

module.exports = mongoose.model('BoardGame', BoardGameSchema);