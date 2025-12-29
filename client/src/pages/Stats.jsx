import { useState, useEffect } from 'react';
import { boardGameService } from '../services/boardGameService';

const Stats = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const data = await boardGameService.getStats();
            setStats(data);
        } catch (error) {
            setError('Failed to load statistics');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex justify-center items-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <div className="text-gray-400 text-lg">Loading statistics...</div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
                <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                    <div className="bg-red-900/50 border border-red-700 text-red-200 px-6 py-4 rounded-lg">
                        <span className="font-semibold">Error:</span>
                        <span className="ml-2">{error}</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">Collection Statistics</h1>
                    <p className="text-gray-300 text-lg">Overview of your board game collection</p>
                </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6">
                    <div className="flex items-center">
                        <div className="text-3xl mr-4">🎲</div>
                        <div>
                            <h3 className="text-lg font-semibold text-white">Total Games</h3>
                            <p className="text-3xl font-bold text-blue-600">{stats?.totalGames || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6">
                    <div className="flex items-center">
                        <div className="text-3xl mr-4">✅</div>
                        <div>
                            <h3 className="text-lg font-semibold text-white">Owned Games</h3>
                            <p className="text-3xl font-bold text-green-600">{stats?.ownedGames || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6">
                    <div className="flex items-center">
                        <div className="text-3xl mr-4">💭</div>
                        <div>
                            <h3 className="text-lg font-semibold text-white">Wishlist Games</h3>
                            <p className="text-3xl font-bold text-yellow-600">{stats?.wishlistGames || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6">
                    <div className="flex items-center">
                        <div className="text-3xl mr-4">📤</div>
                        <div>
                            <h3 className="text-lg font-semibold text-white">Games Loaned Out</h3>
                            <p className="text-3xl font-bold text-orange-600">{stats?.loanedOutGames || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6">
                    <div className="flex items-center">
                        <div className="text-3xl mr-4">📥</div>
                        <div>
                            <h3 className="text-lg font-semibold text-white">Games Borrowed</h3>
                            <p className="text-3xl font-bold text-blue-500">{stats?.gamesBorrowed || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6">
                    <div className="flex items-center">
                        <div className="text-3xl mr-4">⭐</div>
                        <div>
                            <h3 className="text-lg font-semibold text-white">Average Rating</h3>
                            <p className="text-3xl font-bold text-yellow-600">
                                {stats?.averageRating ? stats.averageRating.toFixed(1) : 'N/A'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Loan History Section */}
            <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 mb-8">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                    <span>📊</span>
                    Loan Activity
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="text-center p-4 bg-gray-700 rounded-lg">
                        <div className="text-2xl font-bold text-green-400 mb-1">{stats?.totalLoansGiven || 0}</div>
                        <div className="text-gray-300">Total Loans Given</div>
                        <div className="text-sm text-gray-400 mt-1">Games you've loaned to others</div>
                    </div>
                    <div className="text-center p-4 bg-gray-700 rounded-lg">
                        <div className="text-2xl font-bold text-purple-400 mb-1">{stats?.totalLoansReceived || 0}</div>
                        <div className="text-gray-300">Total Loans Received</div>
                        <div className="text-sm text-gray-400 mt-1">Games you've borrowed from others</div>
                    </div>
                </div>
            </div>

            {stats?.totalGames === 0 && (
                <div className="text-center py-12 bg-gray-800 border border-gray-700 rounded-xl shadow-lg mt-8">
                    <div className="text-6xl mb-4">📊</div>
                    <h3 className="text-lg font-medium text-white mb-2">No games in your collection yet</h3>
                    <p className="text-gray-400 mb-6">Start building your collection to see statistics!</p>
                    <a
                        href="/add-game"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
                    >
                        Add Your First Game
                    </a>
                </div>
            )}
            </div>
        </div>
    );
};

export default Stats;