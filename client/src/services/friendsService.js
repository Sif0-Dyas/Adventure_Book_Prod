import axios from 'axios';
import { API_URL, API_ENDPOINTS } from '../constants/apiConstants';

export const friendsService = {
    // Get all friends
    getFriends: async () => {
        const response = await axios.get(`${API_URL}${API_ENDPOINTS.FRIENDS}`);
        return response.data.data || response.data;
    },

    // Get pending friend requests
    getPendingRequests: async () => {
        const response = await axios.get(`${API_URL}${API_ENDPOINTS.FRIENDS_PENDING}`);
        return response.data.data || response.data;
    },

    // Get sent friend requests
    getSentRequests: async () => {
        const response = await axios.get(`${API_URL}${API_ENDPOINTS.FRIENDS_SENT}`);
        return response.data.data || response.data;
    },

    // Search users
    searchUsers: async (query) => {
        const response = await axios.get(`${API_URL}${API_ENDPOINTS.FRIENDS_SEARCH}`, {
            params: { query }
        });
        return response.data.data || response.data;
    },

    // Send friend request
    sendFriendRequest: async (recipientId) => {
        const response = await axios.post(`${API_URL}/friends/request`, {
            recipientId
        });
        return response.data.data || response.data;
    },

    // Accept friend request
    acceptFriendRequest: async (requestId) => {
        const response = await axios.put(`${API_URL}/friends/accept/${requestId}`);
        return response.data.data || response.data;
    },

    // Decline friend request
    declineFriendRequest: async (requestId) => {
        const response = await axios.delete(`${API_URL}/friends/decline/${requestId}`);
        return response.data.data || response.data;
    },

    // Remove friend
    removeFriend: async (friendId) => {
        const response = await axios.delete(`${API_URL}/friends/${friendId}`);
        return response.data.data || response.data;
    },

    // Get friends who own a specific game
    getFriendsWhoOwnGame: async (gameTitle) => {
        const response = await axios.get(`${API_URL}/friends/who-owns`, {
            params: { title: gameTitle }
        });
        return response.data.data || response.data;
    },

    // Get friends who own a specific expansion
    getFriendsWhoOwnExpansion: async (gameTitle, expansionTitle) => {
        const response = await axios.get(`${API_URL}/friends/who-owns-expansion`, {
            params: { name: expansionTitle }
        });
        return response.data.data || response.data;
    },

    // Get a friend's collection
    getFriendCollection: async (friendId) => {
        const response = await axios.get(`${API_URL}/friends/${friendId}/collection`);
        return response.data.data || response.data;
    },

    // Get a specific game from a friend's collection
    getFriendGame: async (friendId, gameId) => {
        const response = await axios.get(`${API_URL}/friends/${friendId}/games/${gameId}`);
        return response.data.data || response.data;
    }
};