import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { boardGameService } from '../services/boardGameService';
import { friendsService } from '../services/friendsService';
import FriendsWhoOwnGame from '../components/FriendsWhoOwnGame';
import ExpansionManager from '../components/ExpansionManager';

const GameDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [game, setGame] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [friendsDropdownOpen, setFriendsDropdownOpen] = useState(false);
    const [success, setSuccess] = useState('');
    const [addingToWishlist, setAddingToWishlist] = useState(false);
    const [gameExistsInCollection, setGameExistsInCollection] = useState(false);

    // Check if we're viewing from a friend's collection or a loaned game
    const friendId = location.state?.friendId;
    const isViewingFriendGame = Boolean(friendId);
    const isViewingLoanedGame = Boolean(location.state?.isLoanedToMe);
    const loanedGameData = location.state?.loanedGame;

    useEffect(() => {
        const fetchGame = async () => {
            try {
                let gameData;
                if (isViewingLoanedGame && loanedGameData) {
                    // Use the loaned game data passed from the GameCard
                    gameData = loanedGameData;
                    setGame(gameData);
                    setLoading(false);
                    return;
                } else if (isViewingFriendGame && friendId) {
                    // Fetch from friend's collection
                    gameData = await friendsService.getFriendGame(friendId, id);
                } else {
                    // Fetch from own collection
                    gameData = await boardGameService.getGame(id);
                }
                setGame(gameData);
            } catch (error) {
                console.error('Error fetching game:', error);
                setError('Failed to load game details');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchGame();
        }
    }, [id, friendId, isViewingFriendGame, isViewingLoanedGame, loanedGameData]);

    const handleGameUpdate = useCallback((updatedGame) => {
        setGame(updatedGame);
    }, []);

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this game?')) {
            setDeleting(true);
            try {
                await boardGameService.deleteGame(game._id);
                navigate('/collection', { replace: true });
            } catch (error) {
                console.error('Error deleting game:', error);
                setError('Failed to delete game');
                setDeleting(false);
            }
        }
    };

    const handleAddToCollection = async () => {
        try {
            const updatedGame = { ...game, status: 'Owned' };
            await boardGameService.updateGame(game._id, updatedGame);
            setGame(updatedGame);
        } catch (error) {
            console.error('Error adding to collection:', error);
            setError('Failed to add to collection');
        }
    };

    // Check if game exists in user's collection
    const checkGameExists = useCallback(async (gameTitle, bggId) => {
        try {
            const userGames = await boardGameService.getAllGames();
            const exists = userGames.some(userGame => 
                userGame.title.toLowerCase() === gameTitle.toLowerCase() ||
                (bggId && userGame.bggId && userGame.bggId === bggId)
            );
            setGameExistsInCollection(exists);
        } catch (error) {
            console.error('Error checking if game exists:', error);
        }
    }, []);

    // Add game to wishlist
    const handleAddToWishlist = async () => {
        if (!game) return;
        
        setAddingToWishlist(true);
        setError('');
        setSuccess('');
        
        try {
            // Create a new game object for the wishlist
            const wishlistGame = {
                title: game.title,
                designer: game.designer,
                publisher: game.publisher,
                yearPublished: game.yearPublished,
                imageUrl: game.imageUrl,
                status: 'Wishlist',
                condition: 'New',
                notes: isViewingFriendGame ? `Added from friend's collection` : isViewingLoanedGame ? `Added from loaned game` : '',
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
            setGameExistsInCollection(true);
        } catch (error) {
            console.error('Error adding to wishlist:', error);
            setError(`Failed to add "${game.title}" to wishlist: ${error.response?.data?.message || error.message}`);
        } finally {
            setAddingToWishlist(false);
        }
    };

    // Check if game exists when component loads or game changes
    useEffect(() => {
        if (game && (isViewingFriendGame || isViewingLoanedGame)) {
            checkGameExists(game.title, game.bggId);
        }
    }, [game, isViewingFriendGame, isViewingLoanedGame, checkGameExists]);

    // Auto-clear error messages after 4 seconds
    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => setError(''), 4000);
            return () => clearTimeout(timer);
        }
    }, [error]);

    // Auto-clear success messages after 4 seconds
    useEffect(() => {
        if (success) {
            const timer = setTimeout(() => setSuccess(''), 4000);
            return () => clearTimeout(timer);
        }
    }, [success]);

    // Handle case where game doesn't exist - set error and redirect
    useEffect(() => {
        if (!loading && !game && !error) {
            setError('Game not found - it may have been removed or doesn\'t exist');
            setTimeout(() => navigate('/collection', { replace: true }), 4000);
        }
    }, [loading, game, error, navigate]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
                <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                    <div className="animate-pulse">
                        <div className="h-8 bg-gray-700 rounded w-1/3 mb-6"></div>
                        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
                            <div className="h-64 bg-gray-700 rounded mb-6"></div>
                            <div className="space-y-4">
                                <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                                <div className="h-4 bg-gray-700 rounded w-1/2"></div>
                                <div className="h-4 bg-gray-700 rounded w-2/3"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <button
                        onClick={() => navigate('/collection')}
                        className="text-blue-300 hover:text-blue-200 bg-blue-800 hover:bg-blue-700 font-medium mb-6 inline-flex items-center px-4 py-2 rounded-lg transition-all border border-blue-600 hover:border-blue-500"
                    >
                        ← Back to Collection
                    </button>
                    {game ? (
                        <>
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">{game.title}</h1>
                            {game.yearPublished && (
                                <p className="text-gray-400 text-lg">({game.yearPublished})</p>
                            )}
                        </>
                    ) : (
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">Game Details</h1>
                    )}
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

                {game && (
                    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
                <div className="md:flex">
                    {game.imageUrl && (
                        <div className="md:flex-shrink-0">
                            <img
                                src={game.imageUrl}
                                alt={game.title}
                                className="h-64 w-full md:w-64 object-cover"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                }}
                            />
                        </div>
                    )}
                    
                    <div className="p-6 flex-1">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                    <span>🎲</span>
                                    Game Info
                                </h3>
                                <div className="space-y-3 text-sm text-gray-300">
                                    {game.designer && (
                                        <p><span className="font-medium text-white">Designer:</span> {game.designer}</p>
                                    )}
                                    {game.publisher && (
                                        <p><span className="font-medium text-white">Publisher:</span> {game.publisher}</p>
                                    )}
                                    <p><span className="font-medium text-white">Players:</span> {game.minPlayers}-{game.maxPlayers || '?'}</p>
                                    {game.playingTime && (
                                        <p><span className="font-medium text-white">Playing Time:</span> {game.playingTime} minutes</p>
                                    )}
                                    {game.minAge && (
                                        <p><span className="font-medium text-white">Min Age:</span> {game.minAge}+</p>
                                    )}
                                    {game.complexity && (
                                        <p><span className="font-medium text-white">Complexity:</span> {game.complexity}/5</p>
                                    )}
                                    {game.rating && (
                                        <p><span className="font-medium text-white">{isViewingLoanedGame ? 'Owner\'s Rating:' : 'Your Rating:'}</span> {game.rating}/10</p>
                                    )}
                                </div>
                            </div>
                            
                            <div>
                                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                    <span>📚</span>
                                    {isViewingLoanedGame ? 'Loan Info' : 'Collection Info'}
                                </h3>
                                <div className="space-y-3 text-sm text-gray-300">
                                    {isViewingLoanedGame ? (
                                        <>
                                            {game.user && (
                                                <p><span className="font-medium text-white">Owner:</span> {game.user.firstName} {game.user.lastName}</p>
                                            )}
                                            {game.loanDate && (
                                                <p><span className="font-medium text-white">Loaned Since:</span> {new Date(game.loanDate).toLocaleDateString()}</p>
                                            )}
                                            <p><span className="font-medium text-white">Condition:</span> {game.condition}</p>
                                            {game.missingPieces && game.missingPiecesDetails && game.missingPiecesDetails.trim() !== '' && (
                                                <p><span className="font-medium text-white">Missing Pieces:</span> {game.missingPiecesDetails}</p>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            <p><span className="font-medium text-white">Status:</span> {game.status}</p>
                                            <p><span className="font-medium text-white">Condition:</span> {game.condition}</p>
                                            {game.missingPieces && game.missingPiecesDetails && game.missingPiecesDetails.trim() !== '' && (
                                                <p><span className="font-medium text-white">Missing Pieces:</span> {game.missingPiecesDetails}</p>
                                            )}
                                        </>
                                    )}
                                    {game.purchasePrice && (
                                        <p><span className="font-medium text-white">Purchase Price:</span> ${game.purchasePrice}</p>
                                    )}
                                    {game.purchaseDate && (
                                        <p><span className="font-medium text-white">Purchase Date:</span> {new Date(game.purchaseDate).toLocaleDateString()}</p>
                                    )}
                                    {game.purchaseLocation && (
                                        <p><span className="font-medium text-white">Purchase Location:</span> {game.purchaseLocation}</p>
                                    )}
                                    {game.lastPlayed && (
                                        <p><span className="font-medium text-white">Last Played:</span> {new Date(game.lastPlayed).toLocaleDateString()}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {(game.categories && game.categories.length > 0) && (
                            <div className="mt-6">
                                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                                    <span>🏷️</span>
                                    Categories
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {game.categories.map((category, index) => (
                                        <span
                                            key={index}
                                            className="bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-medium px-3 py-1 rounded-full"
                                        >
                                            {category}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {(game.mechanics && game.mechanics.length > 0) && (
                            <div className="mt-4">
                                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                                    <span>⚙️</span>
                                    Mechanics
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {game.mechanics.map((mechanic, index) => (
                                        <span
                                            key={index}
                                            className="bg-green-600/20 text-green-400 border border-green-500/30 text-xs font-medium px-3 py-1 rounded-full"
                                        >
                                            {mechanic}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {game.description && (
                            <div className="mt-6">
                                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                                    <span>📝</span>
                                    Description
                                </h3>
                                <p className="text-gray-300 text-sm leading-relaxed">
                                    {game.description}
                                </p>
                            </div>
                        )}

                        {game.notes && (
                            <div className="mt-6">
                                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                                    <span>📋</span>
                                    Notes
                                </h3>
                                <p className="text-gray-400 text-sm">
                                    {game.notes}
                                </p>
                            </div>
                        )}

                        {/* Friends and Loan Management - Only for owned games (not wishlist) */}
                        {!isViewingFriendGame && !isViewingLoanedGame && game.status !== 'Wishlist' && (
                            <div className="mt-6">
                                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                    <span>👥</span>
                                    Friends & Loans
                                </h3>
                                <FriendsWhoOwnGame
                                    key={`friends-${game._id}`}
                                    gameTitle={game.title}
                                    game={game}
                                    onGameUpdate={handleGameUpdate}
                                    className="mb-4"
                                    externalDropdownState={{
                                        isOpen: friendsDropdownOpen,
                                        setIsOpen: setFriendsDropdownOpen
                                    }}
                                />
                            </div>
                        )}

                        {/* Expansion Management - Only for own games */}
                        {!isViewingFriendGame && !isViewingLoanedGame && game.expansions && game.expansions.length > 0 && (
                            <div className="mt-6">
                                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                    <span>🧩</span>
                                    Expansions
                                </h3>
                                <ExpansionManager
                                    game={game}
                                    onGameUpdate={handleGameUpdate}
                                    className="mb-4"
                                />
                            </div>
                        )}

                        {/* View-only Expansions list for friend games */}
                        {isViewingFriendGame && game.expansions && game.expansions.length > 0 && (
                            <div className="mt-6">
                                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                    <span>🧩</span>
                                    Expansions
                                </h3>
                                <div className="space-y-2">
                                    {game.expansions.map((expansion, index) => (
                                        <div key={index} className="bg-gray-700 border border-gray-600 rounded-lg p-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-white font-medium">{expansion.title}</span>
                                                <div className="flex items-center gap-2">
                                                    {expansion.owned && (
                                                        <span className="bg-green-600/20 text-green-400 border border-green-500/30 text-xs font-medium px-2 py-1 rounded-full">
                                                            Owned
                                                        </span>
                                                    )}
                                                    {expansion.loanedTo && (
                                                        <span className="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-md">
                                                            On Loan
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            {expansion.condition && (
                                                <p className="text-gray-400 text-sm mt-1">Condition: {expansion.condition}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                
                {/* Action Buttons - Only for own games */}
                {!isViewingFriendGame && !isViewingLoanedGame && (
                    <div className="mt-8 pt-6 border-t border-gray-700 flex flex-wrap gap-4">
                        {game.status === 'Wishlist' ? (
                            // Wishlist item buttons
                            <>
                                <button
                                    onClick={handleAddToCollection}
                                    className="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-gray-800 inline-flex items-center gap-2"
                                >
                                    <span>✅</span>
                                    Add to Collection
                                </button>
                                <button
                                    onClick={() => navigate(`/edit-game/${game._id}`)}
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 inline-flex items-center gap-2"
                                >
                                    <span>🔧</span>
                                    Customize & Add
                                </button>
                            </>
                        ) : (
                            // Regular collection item buttons
                            <button
                                onClick={() => navigate(`/edit-game/${game._id}`)}
                                className="bg-yellow-600 hover:bg-yellow-700 text-white font-medium py-3 px-6 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-gray-800 inline-flex items-center gap-2"
                            >
                                <span>✏️</span>
                                Edit Game
                            </button>
                        )}
                        <button
                            onClick={handleDelete}
                            disabled={deleting}
                            className="bg-red-600 hover:bg-red-700 disabled:bg-red-400 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-800 inline-flex items-center gap-2"
                        >
                            <span>🗑️</span>
                            {deleting ? 'Deleting...' : 'Delete Game'}
                        </button>
                        </div>
                    )}

                {/* Add to Wishlist Button - For friend games and loaned games */}
                {(isViewingFriendGame || isViewingLoanedGame) && (
                    <div className="mt-8 pt-6 border-t border-gray-700">
                        {gameExistsInCollection ? (
                            <div className="bg-gray-700/50 border border-gray-600 rounded-lg p-4 text-center">
                                <p className="text-gray-400 font-medium">
                                    ✅ This game is already in your collection
                                </p>
                            </div>
                        ) : (
                            <button
                                onClick={handleAddToWishlist}
                                disabled={addingToWishlist}
                                className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-yellow-400 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-gray-800 inline-flex items-center gap-2 w-full justify-center"
                            >
                                <span>⭐</span>
                                {addingToWishlist ? 'Adding to Wishlist...' : 'Add to Wishlist'}
                            </button>
                        )}
                    </div>
                )}

                {/* Read-only indicator for friend games */}
                {isViewingFriendGame && (
                    <div className="mt-8 pt-6 border-t border-gray-700">
                        <div className="bg-blue-600/20 border border-blue-500/30 rounded-lg p-4 text-center">
                            <p className="text-blue-400 font-medium">
                                👁️ You are viewing this game from a friend's collection
                            </p>
                            {game.isLoanedToFriend && (
                                <p className="text-orange-400 text-sm mt-2">
                                    📤 This is your game that you've loaned out
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </div>
                )}
            </div>
        </div>
    );
};

export default GameDetail;