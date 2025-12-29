import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { GoogleSignInButton, DiscordSignInButton, MicrosoftSignInButton } from '../components/OAuthButtons';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showForgotPassword, setShowForgotPassword] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    // Check for OAuth token in URL on component mount
    useEffect(() => {
        const handleOAuthCallback = async () => {
            const urlParams = new URLSearchParams(window.location.search);
            const token = urlParams.get('token');

            if (token) {
                // Store the token
                localStorage.setItem('token', token);

                // Set axios authorization header
                const axios = (await import('axios')).default;
                axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

                // Reload the page to trigger AuthContext to fetch the profile
                window.location.href = '/collection';
            }
        };

        handleOAuthCallback();
    }, [navigate]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(formData.email, formData.password);

        if (result.success) {
            navigate('/collection');
        } else {
            setError(result.message);
        }
        
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div className="text-center">
                    <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
                        Welcome Back
                    </h2>
                    <p className="text-gray-300 text-lg">
                        Sign in to your Adventure Book account
                    </p>
                </div>
                <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-8">
                    {/* OAuth Buttons */}
                    <div className="space-y-3 mb-6">
                        <GoogleSignInButton />
                        <DiscordSignInButton />
                        <MicrosoftSignInButton />
                    </div>

                    {/* Divider */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-700"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-gray-800 text-gray-400">Or continue with email</span>
                        </div>
                    </div>

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {error && (
                            <div className="bg-red-900/50 border border-red-700 text-red-200 px-6 py-4 rounded-lg">
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold">Error:</span>
                                    <span>{error}</span>
                                </div>
                            </div>
                        )}
                        
                        <div className="space-y-6">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                                    Email Address
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Enter your email address"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                                        Password
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setShowForgotPassword(true)}
                                        className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded-lg font-medium transition-colors"
                            >
                                {loading ? 'Signing in...' : 'Sign In'}
                            </button>
                        </div>

                        <div className="text-center border-t border-gray-700 pt-6">
                            <span className="text-sm text-gray-300">
                                Don't have an account?{' '}
                                <Link
                                    to="/register"
                                    className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
                                >
                                    Create Account →
                                </Link>
                            </span>
                        </div>
                    </form>
                </div>
            </div>

            {/* Forgot Password Modal */}
            {showForgotPassword && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-xl max-w-2xl w-full mx-4 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-white">Reset Password</h2>
                            <button
                                onClick={() => setShowForgotPassword(false)}
                                className="text-gray-400 hover:text-white transition-colors text-2xl"
                            >
                                ×
                            </button>
                        </div>

                        <div className="space-y-4 text-gray-300">
                            <p className="text-lg">
                                To reset your password, please contact an administrator or use the command-line tool.
                            </p>

                            <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
                                <h3 className="text-white font-semibold mb-2">Option 1: Contact Support</h3>
                                <p className="text-sm">
                                    Contact your system administrator to reset your password manually.
                                </p>
                            </div>

                            <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
                                <h3 className="text-white font-semibold mb-3">Option 2: Command Line Reset (For Admins)</h3>
                                <p className="text-sm mb-3">
                                    If you have server access, run this command in your terminal:
                                </p>
                                <div className="bg-black rounded-lg p-3 font-mono text-sm overflow-x-auto">
                                    <code className="text-green-400">
                                        docker-compose exec server node scripts/resetPassword.js your@email.com NewPassword123!
                                    </code>
                                </div>
                                <p className="text-xs text-gray-400 mt-3">
                                    Replace <code className="text-blue-400">your@email.com</code> with your email and{' '}
                                    <code className="text-blue-400">NewPassword123!</code> with your desired password.
                                </p>
                            </div>

                            <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-4">
                                <h3 className="text-blue-400 font-semibold mb-2">Password Requirements:</h3>
                                <ul className="text-sm space-y-1 list-disc list-inside">
                                    <li>At least 8 characters</li>
                                    <li>One uppercase letter (A-Z)</li>
                                    <li>One lowercase letter (a-z)</li>
                                    <li>One number (0-9)</li>
                                    <li>One special character (@$!%*?&)</li>
                                </ul>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <button
                                onClick={() => setShowForgotPassword(false)}
                                className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Login;