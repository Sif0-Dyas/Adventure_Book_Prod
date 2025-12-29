import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { authService } from '../services/authService';

const Settings = () => {
    const { user, logout, updateUser } = useAuth();
    const { currentTheme, changeTheme, themes } = useTheme();
    const [formData, setFormData] = useState({
        firstName: user?.firstName || '',
        email: user?.email || '',
        username: user?.username || ''
    });
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    useEffect(() => {
        if (user) {
            setFormData({
                firstName: user.firstName || '',
                email: user.email || '',
                username: user.username || ''
            });
        }
    }, [user]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const result = await authService.updateProfile(formData);
            if (result.success) {
                updateUser(result.user);
                setMessage({ type: 'success', text: 'Profile updated successfully!' });
                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            } else {
                setMessage({ type: 'error', text: result.error });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'An error occurred while updating your profile.' });
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setPasswordLoading(true);
        setPasswordMessage({ type: '', text: '' });

        try {
            const result = await authService.changePassword(passwordData);
            if (result.success) {
                setPasswordMessage({ type: 'success', text: 'Password changed successfully!' });
                setPasswordData({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                });
                setTimeout(() => setPasswordMessage({ type: '', text: '' }), 5000);
            } else {
                setPasswordMessage({ type: 'error', text: result.error });
            }
        } catch (error) {
            setPasswordMessage({ type: 'error', text: 'An error occurred while changing your password.' });
        } finally {
            setPasswordLoading(false);
        }
    };

    const handlePasswordInputChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleDeleteAccount = async () => {
        try {
            const result = await authService.deleteAccount();
            if (result.success) {
                logout();
            } else {
                setMessage({ type: 'error', text: result.error });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'An error occurred while deleting your account.' });
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">Settings</h1>
                    <p className="text-gray-300 text-lg">Manage your account settings and preferences</p>
                </div>

                <div className="space-y-8">
                    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6">
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-white mb-2">Profile Settings</h2>
                            <p className="text-gray-300">Update your personal information</p>
                        </div>
                        
                        {message.text && (
                            <div className={`px-6 py-4 rounded-lg mb-6 ${
                                message.type === 'success' 
                                    ? 'bg-green-900/50 border border-green-700 text-green-200' 
                                    : 'bg-red-900/50 border border-red-700 text-red-200'
                            }`}>
                                <span className="font-semibold">{message.type === 'success' ? 'Success:' : 'Error:'}</span>
                                <span className="ml-2">{message.text}</span>
                            </div>
                        )}
                    
                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label htmlFor="firstName" className="block text-sm font-medium text-gray-300 mb-2">
                                        First Name
                                    </label>
                                    <input
                                        type="text"
                                        id="firstName"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleInputChange}
                                        placeholder="Enter your first name"
                                        className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                                
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        placeholder="Enter your email"
                                        className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                                
                                <div className="md:col-span-2">
                                    <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-2">
                                        Username
                                    </label>
                                    <input
                                        type="text"
                                        id="username"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleInputChange}
                                        placeholder="Enter your username"
                                        className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                            </div>
                            
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full md:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded-lg font-medium transition-colors"
                            >
                                {loading ? 'Updating...' : 'Update Profile'}
                            </button>
                        </form>
                </div>

                    {/* Password Change Section */}
                    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6">
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-white mb-2">Change Password</h2>
                            <p className="text-gray-300">Update your password to keep your account secure</p>
                        </div>

                        {passwordMessage.text && (
                            <div className={`px-6 py-4 rounded-lg mb-6 ${
                                passwordMessage.type === 'success'
                                    ? 'bg-green-900/50 border border-green-700 text-green-200'
                                    : 'bg-red-900/50 border border-red-700 text-red-200'
                            }`}>
                                <span className="font-semibold">{passwordMessage.type === 'success' ? 'Success:' : 'Error:'}</span>
                                <span className="ml-2">{passwordMessage.text}</span>
                            </div>
                        )}

                        <form onSubmit={handlePasswordChange}>
                            <div className="space-y-4 mb-6">
                                <div>
                                    <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-300 mb-2">
                                        Current Password
                                    </label>
                                    <input
                                        type="password"
                                        id="currentPassword"
                                        name="currentPassword"
                                        value={passwordData.currentPassword}
                                        onChange={handlePasswordInputChange}
                                        required
                                        className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="Enter your current password"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="newPassword" className="block text-sm font-medium text-gray-300 mb-2">
                                        New Password
                                    </label>
                                    <input
                                        type="password"
                                        id="newPassword"
                                        name="newPassword"
                                        value={passwordData.newPassword}
                                        onChange={handlePasswordInputChange}
                                        required
                                        className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="Enter your new password"
                                    />
                                    <p className="mt-2 text-sm text-gray-400">
                                        Must contain: 8+ characters, uppercase, lowercase, number, special character (@$!%*?&)
                                    </p>
                                </div>
                                <div>
                                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">
                                        Confirm New Password
                                    </label>
                                    <input
                                        type="password"
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        value={passwordData.confirmPassword}
                                        onChange={handlePasswordInputChange}
                                        required
                                        className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="Confirm your new password"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={passwordLoading}
                                className="w-full md:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded-lg font-medium transition-colors"
                            >
                                {passwordLoading ? 'Changing Password...' : 'Change Password'}
                            </button>
                        </form>
                    </div>

                    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6">
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-white mb-2">Theme Preferences</h2>
                            <p className="text-gray-300">Coming soon!</p>
                        </div>
                        
                        <div className="space-y-4">
                            {Object.entries(themes).map(([themeId, theme]) => (
                                <label key={themeId} className="flex items-center p-4 bg-gray-700 border border-gray-600 rounded-lg cursor-pointer hover:bg-gray-600 transition-colors">
                                    <input
                                        type="radio"
                                        name="theme"
                                        value={themeId}
                                        checked={currentTheme === themeId}
                                        onChange={() => changeTheme(themeId)}
                                        className="mr-4 w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 focus:ring-blue-500 focus:ring-2"
                                    />
                                    <div className="flex items-center">
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 mr-4"></div>
                                        <div>
                                            <h3 className="text-white font-medium">{theme.name}</h3>
                                            <p className="text-gray-400 text-sm">{theme.description}</p>
                                        </div>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                        <div className="bg-red-900/30 border border-red-700 rounded-lg p-4">
                            <h3 className="text-red-400 font-semibold mb-2">Delete Account</h3>
                            <p className="text-gray-300 mb-4">This will permanently delete your account and all associated data. This action cannot be undone.</p>
                            
                            <button
                                onClick={() => setShowDeleteConfirm(true)}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                            >
                                Delete My Account
                            </button>
                        </div>
                    
            </div>

                {showDeleteConfirm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-xl p-6 max-w-md w-full mx-4">
                            <div>
                                <h2 className="text-2xl font-bold text-red-400 mb-4">Confirm Account Deletion</h2>
                                <p className="text-gray-300 mb-6">Are you absolutely sure you want to delete your account? This action cannot be undone and will permanently delete all your data.</p>
                                
                                <div className="flex gap-4">
                                    <button
                                        onClick={() => setShowDeleteConfirm(false)}
                                        className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleDeleteAccount}
                                        className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                                    >
                                        Yes, Delete My Account
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Settings;