import axios from 'axios';
import { API_URL, API_ENDPOINTS } from '../constants/apiConstants';

export const boardGameService = {
    getAllGames: async (params = {}) => {
        const response = await axios.get(`${API_URL}${API_ENDPOINTS.BOARDGAMES}`, { params });
        return response.data.data || response.data;
    },

    getGame: async (id) => {
        const response = await axios.get(`${API_URL}${API_ENDPOINTS.BOARDGAMES}/${id}`);
        return response.data.data || response.data;
    },

    createGame: async (gameData) => {
        const response = await axios.post(`${API_URL}${API_ENDPOINTS.BOARDGAMES}`, gameData);
        return response.data.data || response.data;
    },

    updateGame: async (id, gameData) => {
        const response = await axios.put(`${API_URL}${API_ENDPOINTS.BOARDGAMES}/${id}`, gameData);
        return response.data.data || response.data;
    },

    deleteGame: async (id) => {
        const response = await axios.delete(`${API_URL}${API_ENDPOINTS.BOARDGAMES}/${id}`);
        return response.data.data || response.data;
    },

    getStats: async () => {
        const response = await axios.get(`${API_URL}${API_ENDPOINTS.BOARDGAME_STATS}`);
        return response.data.data || response.data;
    },

    loanGame: async (gameId, friendId) => {
        const response = await axios.put(`${API_URL}/boardgames/${gameId}/loan`, {
            friendId
        });
        return response.data.data || response.data;
    },

    returnGame: async (gameId) => {
        const response = await axios.put(`${API_URL}/boardgames/${gameId}/return`);
        return response.data.data || response.data;
    },

    loanExpansion: async (gameId, friendId, expansionId) => {
        const response = await axios.put(`${API_URL}/boardgames/${gameId}/loan-expansion`, {
            friendId,
            expansionId
        });
        return response.data.data || response.data;
    },

    returnExpansion: async (gameId, expansionId) => {
        const response = await axios.put(`${API_URL}/boardgames/${gameId}/return-expansion`, {
            expansionId
        });
        return response.data.data || response.data;
    },

    loanGameManually: async (gameId, loanedToName) => {
        const response = await axios.put(`${API_URL}/boardgames/${gameId}/loan-manual`, {
            loanedToName
        });
        return response.data.data || response.data;
    },

    returnGameManually: async (gameId) => {
        const response = await axios.put(`${API_URL}/boardgames/${gameId}/return-manual`);
        return response.data.data || response.data;
    },

    loanExpansionManually: async (gameId, expansionId, loanedToName) => {
        const response = await axios.put(`${API_URL}/boardgames/${gameId}/loan-expansion-manual`, {
            expansionId,
            loanedToName
        });
        return response.data.data || response.data;
    },

    returnExpansionManually: async (gameId, expansionId) => {
        const response = await axios.put(`${API_URL}/boardgames/${gameId}/return-expansion-manual`, {
            expansionId
        });
        return response.data.data || response.data;
    },

    // Get games loaned to the current user
    getLoanedGames: async () => {
        const response = await axios.get(`${API_URL}${API_ENDPOINTS.LOANED_GAMES}`);
        return response.data.data || response.data;
    }
};