// Game status constants
export const GAME_STATUS = {
    OWNED: 'Owned',
    WISHLIST: 'Wishlist',
    PREVIOUSLY_OWNED: 'Previously Owned',
    WANT_TO_TRADE: 'Want to Trade'
};

// Game condition constants
export const GAME_CONDITION = {
    NEW: 'New',
    LIKE_NEW: 'Like New',
    GOOD: 'Good',
    FAIR: 'Fair',
    POOR: 'Poor'
};

// Sort options
export const SORT_OPTIONS = {
    TITLE: 'title',
    YEAR: 'yearPublished',
    RATING: 'rating',
    CREATED: 'createdAt'
};

// Sort orders
export const SORT_ORDER = {
    ASC: 'asc',
    DESC: 'desc'
};

// Default filter values
export const DEFAULT_FILTERS = {
    status: '',
    search: '',
    sortBy: SORT_OPTIONS.TITLE,
    sortOrder: SORT_ORDER.ASC
};

// Game categories for filtering/organization
export const GAME_CATEGORIES = {
    STRATEGY: 'Strategy',
    FAMILY: 'Family',
    PARTY: 'Party',
    COOPERATIVE: 'Cooperative',
    EURO: 'Euro Game',
    THEMATIC: 'Thematic',
    WAR: 'War Game',
    ABSTRACT: 'Abstract',
    DECK_BUILDING: 'Deck Building',
    ROLE_PLAYING: 'Role Playing'
};

// Player count ranges
export const PLAYER_COUNTS = {
    SOLO: '1',
    TWO_PLAYER: '2',
    SMALL_GROUP: '3-4',
    MEDIUM_GROUP: '5-6',
    LARGE_GROUP: '7+'
};

// Playing time ranges
export const PLAY_TIME_RANGES = {
    QUICK: '< 30 min',
    SHORT: '30-60 min', 
    MEDIUM: '60-90 min',
    LONG: '90-120 min',
    EPIC: '> 120 min'
};

// Complexity ratings (1-5 scale)
export const COMPLEXITY_LEVELS = {
    BEGINNER: 1,
    EASY: 2,
    MODERATE: 3,
    ADVANCED: 4,
    EXPERT: 5
};