import axios from 'axios';
import { API_URL, API_ENDPOINTS } from '../constants/apiConstants';

export const authService = {
    updateProfile: async (profileData) => {
        try {
            const response = await axios.put(`${API_URL}${API_ENDPOINTS.USER_PROFILE}`, profileData);
            return response.data.data || response.data;
        } catch (error) {
            throw new Error(error.response?.data?.message || 'Failed to update profile');
        }
    },

    deleteProfile: async () => {
        try {
            await axios.delete(`${API_URL}${API_ENDPOINTS.USER_PROFILE}`);
        } catch (error) {
            throw new Error(error.response?.data?.message || 'Failed to delete profile');
        }
    },

    changePassword: async (passwordData) => {
        try {
            const response = await axios.put(`${API_URL}/users/password`, {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword,
                confirmPassword: passwordData.confirmPassword
            });
            return { success: true, message: response.data.message };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Failed to change password'
            };
        }
    }
};