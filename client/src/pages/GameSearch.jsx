import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { boardGameService } from '../services/boardGameService';
import { GAME_STATUS } from '../constants/gameConstants';
import { API_URL, API_ENDPOINTS } from '../constants/apiConstants';
import FriendsWhoOwnGame from '../components/FriendsWhoOwnGame';

const SEARCH_CONFIG = {
    type: 'boardgame',
    limit: 50,
    minQueryLength: 1
};

const DESCRIPTION_MAX_LENGTH = 200;
const SUCCESS_TIMEOUT = 5000;

const GameImage = ({ game }) => {
    if (!game.imageUrl) return null;
    
    return (
        <div className="flex-shrink-0">
            <img
                src={game.imageUrl}
                alt={game.title}
                className="w-20 h-20 object-cover rounded-lg"
                onError={(e) => {
                    e.target.style.display = 'none';
                }}
            />
        </div>
    );
};

const GameInfo = ({ game }) => {
    const title = game.title || game.name;
    
    return (
        <div className="flex-1">
            <h4 className="text-white font-semibold text-lg mb-2">{title}</h4>
            {game.designer && (
                <p className="text-gray-300 text-sm mb-1">Designer: {game.designer}</p>
            )}
            {game.yearPublished && (
                <p className="text-gray-300 text-sm mb-2">Year: {game.yearPublished}</p>
            )}
            
            <div className="flex flex-wrap gap-3 text-sm text-gray-400 mb-3">
                {game.minPlayers && game.maxPlayers && (
                    <span>👥 {game.minPlayers}-{game.maxPlayers} players</span>
                )}
                {game.playTime && <span>⏱ {game.playTime} min</span>}
                {game.bggRating && <span>⭐ {game.bggRating.toFixed(1)}</span>}
            </div>
            
            {game.description && (
                <p className="text-gray-400 text-sm leading-relaxed">
                    {game.description.substring(0, DESCRIPTION_MAX_LENGTH)}
                    {game.description.length > DESCRIPTION_MAX_LENGTH ? '...' : ''}
                </p>
            )}
        </div>
    );
};

const GameActions = ({ game, loading, onAddToWishlist, onCustomizeAdd }) => (
    <div className="flex flex-col gap-3 mt-4">
        <div className="flex gap-2">
            <button
                onClick={() => onAddToWishlist(game)}
                disabled={loading}
                className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-600 text-white font-medium px-4 py-2 rounded-lg transition-colors flex-1"
            >
                {loading ? 'Adding...' : '⭐ Add to Wishlist'}
            </button>
            <button
                onClick={() => onCustomizeAdd(game)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition-colors flex-1"
            >
                🔧 Customize & Add
            </button>
        </div>
        <FriendsWhoOwnGame gameTitle={game.title || game.name} />
    </div>
);

const GameCard = ({ game, loading, onAddToWishlist, onCustomizeAdd }) => (
    <div className="bg-gray-700 border border-gray-600 rounded-lg p-4 hover:border-gray-500 transition-colors">
        <div className="flex gap-4">
            <GameImage game={game} />
            <GameInfo game={game} />
        </div>
        <GameActions 
            game={game} 
            loading={loading} 
            onAddToWishlist={onAddToWishlist} 
            onCustomizeAdd={onCustomizeAdd} 
        />
    </div>
);

const SearchResults = ({ results, loading, onAddToWishlist, onCustomizeAdd, onClose }) => (
    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                <span>🔍</span>
                Search Results
            </h3>
            <button
                onClick={onClose}
                className="text-gray-400 hover:text-white transition-colors p-1"
            >
                ✕
            </button>
        </div>
        <div className="grid grid-cols-1 gap-4">
            {results.map((game) => (
                <GameCard
                    key={game.id}
                    game={game}
                    loading={loading}
                    onAddToWishlist={onAddToWishlist}
                    onCustomizeAdd={onCustomizeAdd}
                />
            ))}
        </div>
    </div>
);

const AlertMessage = ({ type, message }) => {
    const isError = type === 'error';
    const bgColor = isError ? 'bg-red-900/50' : 'bg-green-900/50';
    const borderColor = isError ? 'border-red-700' : 'border-green-700';
    const textColor = isError ? 'text-red-200' : 'text-green-200';
    const label = isError ? 'Error' : 'Success';
    
    return (
        <div className="mb-6 animate-slideUp">
            <div className={`${bgColor} border ${borderColor} ${textColor} px-4 py-3 rounded-lg`}>
                <span className="font-semibold">{label}:</span>
                <span className="ml-2">{message}</span>
            </div>
        </div>
    );
};

const GameSearch = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [showResults, setShowResults] = useState(false);


    const resetSearch = () => {
        setSearchQuery('');
        setSearchResults([]);
        setShowResults(false);
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;
        
        setSearchLoading(true);
        setError('');
        setSearchResults([]);
        setShowResults(false);
        
        try {
            const response = await axios.get(`${API_URL}${API_ENDPOINTS.BGG_SEARCH}`, {
                params: {
                    q: searchQuery.trim(),
                    type: SEARCH_CONFIG.type,
                    limit: SEARCH_CONFIG.limit
                }
            });
            
            if (response.data.success && response.data.games) {
                setSearchResults(response.data.games);
                setShowResults(true);
                if (response.data.games.length === 0) {
                    setError(`No results found for "${searchQuery}".`);
                }
            } else {
                setError('Unexpected response from search API');
            }
        } catch (error) {
            setError(`Search failed: ${error.response?.data?.error || error.message}`);
            setSearchResults([]);
        } finally {
            setSearchLoading(false);
        }
    };

    const createGameData = (game, customizations = {}, status = GAME_STATUS.OWNED) => ({
        title: customizations.title || game.title || game.name,
        designer: customizations.designer || game.designer,
        yearPublished: customizations.yearPublished || game.yearPublished,
        imageUrl: customizations.imageUrl || game.imageUrl,
        status,
        condition: customizations.condition || 'New',
        notes: customizations.notes || '',
        bggId: game.bggId || game.id,
        minPlayers: game.minPlayers,
        maxPlayers: game.maxPlayers,
        playTime: game.playTime,
        rating: customizations.rating || null,
        expansions: customizations.expansions || []
    });

    const handleAddGame = async (game, customizations = {}, status = GAME_STATUS.OWNED) => {
        setLoading(true);
        setError('');
        
        try {
            const gameData = createGameData(game, customizations, status);
            await boardGameService.createGame(gameData);
            
            const statusText = status === GAME_STATUS.WISHLIST ? 'wishlist' : 'collection';
            setSuccess(`Successfully added "${gameData.title}" to your ${statusText}!`);
            setTimeout(() => setSuccess(''), SUCCESS_TIMEOUT);
            
            resetSearch();
        } catch (error) {
            const action = status === GAME_STATUS.WISHLIST ? 'add to wishlist' : 'add game';
            setError(`Failed to ${action}: ${error.response?.data?.error || error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToWishlist = (game, customizations = {}) => 
        handleAddGame(game, customizations, GAME_STATUS.WISHLIST);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">Discover Adventures</h2>
                    <p className="text-gray-300 text-lg">Search for games and add them to your codex or wishlist</p>
                </div>
                
                <div className="max-w-2xl mx-auto mb-8">
                    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6">
                        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                            <span>🔍</span>
                            Search BoardGameGeek
                        </h3>
                        <form onSubmit={handleSearch} className="space-y-4">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Enter game name to search BGG..."
                                disabled={searchLoading}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                            />
                            <button
                                type="submit"
                                disabled={searchLoading || !searchQuery.trim()}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 w-full"
                            >
                                {searchLoading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                        Searching...
                                    </span>
                                ) : (
                                    <span className="flex items-center justify-center gap-2">
                                        <span>🎲</span>
                                        Search BGG
                                    </span>
                                )}
                            </button>
                        </form>
                        <p className="text-gray-400 text-sm mt-3">Search BoardGameGeek database for game information</p>
                    </div>
                    
                </div>

                {error && <AlertMessage type="error" message={error} />}
                {success && <AlertMessage type="success" message={success} />}
                {showResults && searchResults.length > 0 && (
                    <SearchResults 
                        results={searchResults}
                        loading={loading}
                        onAddToWishlist={handleAddToWishlist}
                        onCustomizeAdd={(game) => navigate('/add-game', {
                            state: {
                                prefillData: {
                                    ...game,
                                    bggId: game.bggId || game.id,
                                    source: game.source || 'bgg'
                                }
                            }
                        })}
                        onClose={() => {
                            setShowResults(false);
                            setSearchResults([]);
                        }}
                    />
                )}

            </div>
        </div>
    );
};

export default GameSearch;