import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { boardGameService } from '../services/boardGameService';
import { DEFAULT_FILTERS } from '../constants/gameConstants';
import { useFilters } from '../hooks/useFilters';
import GameCard from '../components/GameCard';

const Collection = () => {
    const [games, setGames] = useState([]);
    const [loanedGames, setLoanedGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { filters, updateFilter } = useFilters(DEFAULT_FILTERS);

    const fetchGames = useCallback(async () => {
        try {
            setLoading(true);
            setError('');
            const [ownedGames, borrowedGames] = await Promise.all([
                boardGameService.getAllGames(filters),
                boardGameService.getLoanedGames()
            ]);

            setGames(Array.isArray(ownedGames) ? ownedGames : []);
            setLoanedGames(Array.isArray(borrowedGames) ? borrowedGames : []);
        } catch (error) {
            console.error('Failed to load games:', error);
            setError('Failed to load games');
            setGames([]);
            setLoanedGames([]);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchGames();
    }, [fetchGames]);

    const handleFilterChange = (key, value) => {
        updateFilter(key, value);
    };

    const handleDelete = useCallback(async (id) => {
        if (window.confirm('Are you sure you want to delete this game?')) {
            try {
                // Optimistically remove from UI first for immediate feedback
                setGames(prevGames => Array.isArray(prevGames) ? prevGames.filter(game => game && game._id !== id) : []);
                
                // Then delete from server
                await boardGameService.deleteGame(id);
            } catch (error) {
                console.error('Delete failed:', error);
                setError('Failed to delete game');
                
                // Revert the optimistic update by refetching
                fetchGames();
            }
        }
    }, [fetchGames]);

    const handleGameUpdate = useCallback((updatedGame) => {
        if (!updatedGame || !updatedGame._id) return;

        setGames(prevGames => {
            if (!Array.isArray(prevGames)) return [];
            return prevGames.map(game => {
                if (!game || !game._id) return game;
                return game._id === updatedGame._id ? updatedGame : game;
            }).filter(game => game != null);
        });
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <div className="text-gray-400 text-lg">Loading your collection...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                        <div className="text-center sm:text-left">
                            <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
                                Adventurers Codex
                            </h1>
                            <p className="text-gray-300 text-lg">Your personal archive of epic journeys</p>
                        </div>
                        <Link 
                            to="/add-game"
                            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 text-base rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 inline-flex items-center space-x-2 whitespace-nowrap"
                        >
                            <span>✨</span>
                            <span>Add New Adventure</span>
                        </Link>
                    </div>

                    {error && (
                        <div className="mb-6 animate-slideUp">
                            <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg">
                                <span className="font-semibold">Error:</span>
                                <span className="ml-2">{error}</span>
                            </div>
                        </div>
                    )}

                    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 mb-8">
                        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                            <span>🔍</span>
                            Explore Your Adventures
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <input
                                type="text"
                                placeholder="Search adventures..."
                                value={filters.search}
                                onChange={(e) => handleFilterChange('search', e.target.value)}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                            />
                            
                            <select
                                value={filters.status}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                            >
                                <option value="">All Adventures</option>
                                <option value="Owned">In Collection</option>
                                <option value="Wishlist">Wish List</option>
                                <option value="Previously Owned">Previously Owned</option>
                                <option value="Want to Trade">For Trade</option>
                            </select>
                            
                            <select
                                value={filters.sortBy}
                                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                            >
                                <option value="title">Sort by Title</option>
                                <option value="yearPublished">Sort by Year</option>
                                <option value="rating">Sort by Rating</option>
                            </select>
                            
                            <select
                                value={filters.sortOrder}
                                onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                            >
                                <option value="asc">Ascending</option>
                                <option value="desc">Descending</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Your Collection Section - Owned Games Only */}
                <div className="mb-12">
                    {(() => {
                        const ownedGames = Array.isArray(games) ? games.filter(game => game && game._id && game.status !== 'Wishlist') : [];
                        return (
                            <>
                                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                                    <span>🎲</span>
                                    Your Collection ({ownedGames.length})
                                </h2>
                                
                                {ownedGames.length === 0 ? (
                                    <div className="text-center py-16">
                                        <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 max-w-md mx-auto p-8">
                                            <div className="text-6xl mb-4">📚</div>
                                            <h3 className="text-2xl font-semibold text-white mb-4">Your codex awaits its first entry</h3>
                                            <p className="text-gray-400 mb-6">Begin documenting your adventures and building your personal archive of epic journeys.</p>
                                            <Link 
                                                to="/add-game"
                                                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 inline-flex items-center space-x-2"
                                            >
                                                <span>🚀</span>
                                                <span>Begin Your Journey</span>
                                            </Link>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                        {ownedGames.filter(game => game && game._id).map((game) => (
                                            <div key={game._id} className="animate-fadeIn">
                                                <GameCard
                                                    game={game}
                                                    onGameUpdate={handleGameUpdate}
                                                    onDelete={handleDelete}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        );
                    })()}
                </div>

                {/* Wishlist Section */}
                {(() => {
                    const wishlistGames = Array.isArray(games) ? games.filter(game => game && game._id && game.status === 'Wishlist') : [];
                    return wishlistGames.length > 0 && (
                        <div className="mb-12">
                            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                                <span>⭐</span>
                                Your Wishlist ({wishlistGames.length})
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {wishlistGames.filter(game => game && game._id).map((game) => (
                                    <div key={`wishlist-${game._id}`} className="animate-fadeIn">
                                        <GameCard
                                            game={game}
                                            onGameUpdate={handleGameUpdate}
                                            onDelete={handleDelete}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })()}

                {/* Loaned Games Section - Moved Below Collection */}
                {Array.isArray(loanedGames) && loanedGames.length > 0 && (
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                            <span>📥</span>
                            Games On Loan to You ({Array.isArray(loanedGames) ? loanedGames.length : 0})
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {Array.isArray(loanedGames) && loanedGames.filter(game => game && game._id).map((game) => (
                                <div key={`loaned-${game._id}`} className="animate-fadeIn">
                                    <GameCard
                                        game={game}
                                        onGameUpdate={null}
                                        onDelete={null}
                                        readOnly={true}
                                        isLoanedToMe={true}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Collection;