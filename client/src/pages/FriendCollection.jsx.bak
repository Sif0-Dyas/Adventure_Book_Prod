import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { friendsService } from '../services/friendsService';
import { boardGameService } from '../services/boardGameService';
import GameCard from '../components/GameCard';

const FriendCollection = () => {
    const { friendId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const [games, setGames] = useState([]);
    const [loanedGames, setLoanedGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [stats, setStats] = useState({
        total: 0,
        owned: 0,
        wishlist: 0,
        previouslyOwned: 0,
        wantToTrade: 0
    });

    const friendName = location.state?.friendName || 'Friend';

    useEffect(() => {
        const fetchCollection = async () => {
            try {
                setLoading(true);
                const allGames = await friendsService.getFriendCollection(friendId);
                
                // Separate friend's games from loaned games
                const friendGames = allGames.filter(game => !game.isLoanedToFriend);
                const myLoanedGames = allGames.filter(game => game.isLoanedToFriend);
                
                setGames(friendGames);
                setLoanedGames(myLoanedGames);
                
                // Calculate stats (only for friend's games, not loaned games)
                const newStats = {
                    total: friendGames.length,
                    owned: friendGames.filter(g => g.status === 'Owned').length,
                    wishlist: friendGames.filter(g => g.status === 'Wishlist').length,
                    previouslyOwned: friendGames.filter(g => g.status === 'Previously Owned').length,
                    wantToTrade: friendGames.filter(g => g.status === 'Want to Trade').length
                };
                setStats(newStats);
            } catch (error) {
                console.error('Error fetching friend collection:', error);
                setError('Failed to load friend\'s collection');
            } finally {
                setLoading(false);
            }
        };

        if (friendId) {
            fetchCollection();
        }
    }, [friendId]);

    // Auto-clear error and success messages after 4 seconds
    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => setError(''), 4000);
            return () => clearTimeout(timer);
        }
    }, [error]);

    useEffect(() => {
        if (success) {
            const timer = setTimeout(() => setSuccess(''), 4000);
            return () => clearTimeout(timer);
        }
    }, [success]);

    const handleAddToWishlist = async (game) => {
        try {
            setError('');
            setSuccess('');
            
            // Check if game already exists in user's collection
            const userGames = await boardGameService.getAllGames();
            const exists = userGames.some(userGame => 
                userGame.title.toLowerCase() === game.title.toLowerCase() ||
                (game.bggId && userGame.bggId && userGame.bggId === game.bggId)
            );
            
            if (exists) {
                setError(`"${game.title}" is already in your collection.`);
                return;
            }
            
            // Create a new game object for the wishlist
            const wishlistGame = {
                title: game.title,
                designer: game.designer,
                publisher: game.publisher,
                yearPublished: game.yearPublished,
                imageUrl: game.imageUrl,
                status: 'Wishlist',
                condition: 'New', // Default condition for wishlist items
                notes: `Added from ${friendName}'s collection`,
                bggId: game.bggId,
                minPlayers: game.minPlayers,
                maxPlayers: game.maxPlayers,
                playingTime: game.playingTime,
                minAge: game.minAge,
                complexity: game.complexity,
                description: game.description,
                categories: game.categories,
                mechanics: game.mechanics
            };

            await boardGameService.createGame(wishlistGame);
            setSuccess(`"${game.title}" has been added to your wishlist!`);
        } catch (error) {
            console.error('Error adding to wishlist:', error);
            setError(`Failed to add "${game.title}" to wishlist: ${error.response?.data?.message || error.message}`);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="animate-pulse">
                        <div className="h-8 bg-gray-700 rounded w-1/3 mb-6"></div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {[...Array(8)].map((_, i) => (
                                <div key={i} className="bg-gray-800 border border-gray-700 rounded-xl h-96"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="bg-red-900/50 border border-red-700 text-red-200 px-6 py-4 rounded-lg mb-6">
                        <span className="font-semibold">Error:</span>
                        <span className="ml-2">{error}</span>
                    </div>
                    <button
                        onClick={() => navigate('/friends')}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 inline-flex items-center gap-2"
                    >
                        <span>←</span>
                        Back to Friends
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
                            {friendName}'s Collection
                        </h1>
                        <p className="text-gray-300 text-lg">
                            {stats.total} games in collection
                        </p>
                    </div>
                    <button
                        onClick={() => navigate('/friends')}
                        className="bg-gray-700 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:ring-offset-gray-800 inline-flex items-center gap-2"
                    >
                        <span>←</span>
                        Back to Friends
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
                        <div className="text-2xl font-bold text-white">{stats.total}</div>
                        <div className="text-gray-400 text-sm">Total</div>
                    </div>
                    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
                        <div className="text-2xl font-bold text-green-400">{stats.owned}</div>
                        <div className="text-gray-400 text-sm">Owned</div>
                    </div>
                    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
                        <div className="text-2xl font-bold text-yellow-400">{stats.wishlist}</div>
                        <div className="text-gray-400 text-sm">Wishlist</div>
                    </div>
                    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
                        <div className="text-2xl font-bold text-gray-400">{stats.previouslyOwned}</div>
                        <div className="text-gray-400 text-sm">Previously Owned</div>
                    </div>
                    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
                        <div className="text-2xl font-bold text-purple-400">{stats.wantToTrade}</div>
                        <div className="text-gray-400 text-sm">Want to Trade</div>
                    </div>
                </div>

                {/* Success/Error Messages */}
                {error && (
                    <div className="mb-6 animate-slideUp">
                        <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg">
                            <span className="font-semibold">Error:</span>
                            <span className="ml-2">{error}</span>
                        </div>
                    </div>
                )}
                {success && (
                    <div className="mb-6 animate-slideUp">
                        <div className="bg-green-900/50 border border-green-700 text-green-200 px-4 py-3 rounded-lg">
                            <span className="font-semibold">Success:</span>
                            <span className="ml-2">{success}</span>
                        </div>
                    </div>
                )}

                {/* Games You've Loaned to This Friend */}
                {loanedGames.length > 0 && (
                    <div className="mb-12">
                        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                            <span>📤</span>
                            Your Games On Loan to {friendName} ({loanedGames.length})
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {loanedGames.map((game) => (
                                <div key={`loaned-${game._id}`} className="animate-fadeIn">
                                    <GameCard
                                        game={game}
                                        onGameUpdate={null}
                                        onDelete={null}
                                        readOnly={true}
                                        isLoanedToFriend={true}
                                        friendId={friendId}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Friend's Collection */}
                <div>
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                        <span>🎲</span>
                        {friendName}'s Collection ({games.length})
                    </h2>
                    
                    {games.length === 0 ? (
                        <div className="text-center py-16">
                            <div className="text-6xl mb-6">🎲</div>
                            <h3 className="text-2xl font-bold text-white mb-4">No Games Yet</h3>
                            <p className="text-gray-400 text-lg">
                                {friendName} hasn't added any games to their collection yet.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {games.map((game) => (
                                <GameCard 
                                    key={game._id} 
                                    game={game}
                                    onDelete={null}
                                    onGameUpdate={null}
                                    readOnly={true}
                                    friendId={friendId}
                                    onAddToWishlist={handleAddToWishlist}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FriendCollection;