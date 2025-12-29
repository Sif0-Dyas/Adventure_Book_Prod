import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { boardGameService } from '../services/boardGameService';
import FriendsWhoOwnGame from '../components/FriendsWhoOwnGame';
import ExpansionInput from '../components/ExpansionInput';
import { API_URL } from '../constants/apiConstants';

const AddGame = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [bggSearchQuery, setBggSearchQuery] = useState('');
    const [bggSearchResults, setBggSearchResults] = useState([]);
    const [bggSearchLoading, setBggSearchLoading] = useState(false);
    const [showBggResults, setShowBggResults] = useState(false);
    const [bggPagination, setBggPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        total: 0,
        hasMore: false
    });
    
    const bggResultsRef = useRef(null);
    
    const [formData, setFormData] = useState({
        title: '',
        designer: '',
        publisher: '',
        yearPublished: '',
        minPlayers: 1,
        maxPlayers: '',
        playingTime: '',
        minAge: '',
        complexity: '',
        rating: '',
        description: '',
        categories: '',
        mechanics: '',
        imageUrl: '',
        purchasePrice: '',
        purchaseDate: '',
        purchaseLocation: '',
        condition: 'New',
        status: 'Owned',
        timesPlayed: 0,
        lastPlayed: '',
        notes: '',
        missingPieces: false,
        missingPiecesDetails: '',
        expansions: []
    });

    // Handle prefilled data from GameSearch
    useEffect(() => {
        if (location.state?.prefillData) {
            const prefillData = location.state.prefillData;
            setFormData(prev => ({
                ...prev,
                ...prefillData
            }));
            
            // Set image preview if available
            if (prefillData.imageUrl) {
                setImagePreview(prefillData.imageUrl);
            }
        }
    }, [location]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : type === 'number' ? (value === '' ? '' : Number(value)) : value
        }));
    };

    const handleExpansionsChange = (expansions) => {
        setFormData(prev => ({
            ...prev,
            expansions
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const gameData = {
                ...formData,
                categories: formData.categories ? formData.categories.split(',').map(c => c.trim()) : [],
                mechanics: formData.mechanics ? formData.mechanics.split(',').map(m => m.trim()) : [],
                expansions: (formData.expansions || []).map(expansion => {
                    // Clean up expansion data - remove temporary frontend IDs
                    const cleanExpansion = { ...expansion };
                    
                    // Remove temporary numeric IDs created by frontend
                    if (cleanExpansion.id && typeof cleanExpansion.id === 'number') {
                        delete cleanExpansion.id;
                    }
                    
                    // Remove any invalid _id fields
                    if (cleanExpansion._id && typeof cleanExpansion._id === 'number') {
                        delete cleanExpansion._id;
                    }
                    
                    return cleanExpansion;
                })
            };

            await boardGameService.createGame(gameData);
            navigate('/collection');
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to add game');
        } finally {
            setLoading(false);
        }
    };


    const handleFormImageUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                setError('Please upload an image file (JPG, PNG, etc.)');
                return;
            }

            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                setError('Image is too large. Please use an image smaller than 5MB.');
                return;
            }

            setSelectedImage(file);
            setError(''); // Clear any previous errors

            // Create preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setImagePreview(e.target.result);
                setFormData(prev => ({ ...prev, imageUrl: e.target.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const removeFormImage = () => {
        setSelectedImage(null);
        setImagePreview(null);
        setFormData(prev => ({ ...prev, imageUrl: '' }));
        // Reset file input
        const fileInput = document.getElementById('form-image-upload');
        if (fileInput) {
            fileInput.value = '';
        }
    };

    const handleImageUrlChange = (e) => {
        const url = e.target.value;
        setFormData(prev => ({ ...prev, imageUrl: url }));
        
        // Clear uploaded file if user enters URL
        if (url && selectedImage) {
            setSelectedImage(null);
            const fileInput = document.getElementById('form-image-upload');
            if (fileInput) {
                fileInput.value = '';
            }
        }
        
        // Set preview to URL if it looks like a valid image URL
        if (url && (url.includes('.jpg') || url.includes('.jpeg') || url.includes('.png') || url.includes('.gif') || url.includes('.webp'))) {
            setImagePreview(url);
        } else if (!url) {
            setImagePreview(null);
        }
    };


    const handleBggSearch = async (e, page = 1) => {
        if (e) e.preventDefault();
        if (!bggSearchQuery.trim()) return;
        
        setBggSearchLoading(true);
        if (page === 1) {
            setError('');
            setBggSearchResults([]);
        }
        
        try {
            console.log('Searching BGG for:', bggSearchQuery, 'Page:', page);
            const response = await axios.get(`${API_URL}/bgg/search`, {
                params: {
                    q: bggSearchQuery.trim(),
                    limit: 20,
                    page: page
                }
            });
            
            if (response.data.success && response.data.games) {
                setBggSearchResults(response.data.games);
                setBggPagination({
                    currentPage: response.data.currentPage || page,
                    totalPages: response.data.totalPages || 1,
                    total: response.data.total || response.data.games.length,
                    hasMore: response.data.hasMore || false
                });
                setShowBggResults(true);
                
                // Scroll to results after a brief delay to allow DOM update
                setTimeout(() => {
                    if (bggResultsRef.current) {
                        bggResultsRef.current.scrollIntoView({ 
                            behavior: 'smooth', 
                            block: 'start',
                            inline: 'nearest'
                        });
                    }
                }, 100);
                
                if (response.data.games.length === 0) {
                    setError(`No games found on BoardGameGeek for "${bggSearchQuery}"`);
                } else {
                    const totalText = response.data.total ? ` (${response.data.total} total)` : '';
                    setSuccess(`Found ${response.data.games.length} games on page ${page}${totalText}`);
                    setTimeout(() => setSuccess(''), 3000);
                }
            } else {
                setError('Unexpected response from BGG search API');
            }
        } catch (error) {
            console.error('BGG search error:', error);
            setError(`BGG search failed: ${error.response?.data?.error || error.message}`);
            setBggSearchResults([]);
            setShowBggResults(false);
        } finally {
            setBggSearchLoading(false);
        }
    };

    const selectBggGame = (game) => {
        // Pre-fill form with BGG data
        setFormData(prev => ({
            ...prev,
            title: game.title || prev.title,
            designer: game.designer || prev.designer,
            publisher: game.publisher || prev.publisher,
            yearPublished: game.yearPublished || prev.yearPublished,
            minPlayers: game.minPlayers || prev.minPlayers,
            maxPlayers: game.maxPlayers || prev.maxPlayers,
            playingTime: game.playingTime || prev.playingTime,
            minAge: game.minAge || prev.minAge,
            complexity: game.complexity ? Math.round(parseFloat(game.complexity) * 10) / 10 : prev.complexity,
            description: game.description || prev.description,
            categories: game.categories ? game.categories.join(', ') : prev.categories,
            mechanics: game.mechanics ? game.mechanics.join(', ') : prev.mechanics,
            imageUrl: game.imageUrl || prev.imageUrl,
            notes: `Found on BoardGameGeek (ID: ${game.bggId})`
        }));
        
        // Set image preview if available
        if (game.imageUrl) {
            setImagePreview(game.imageUrl);
        }
        
        // Clear search results
        setShowBggResults(false);
        setBggSearchResults([]);
        setBggSearchQuery('');
        
        setSuccess(`Game information loaded from BoardGameGeek!`);
        setTimeout(() => setSuccess(''), 5000);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
                        Add New Board Game
                    </h1>
                    <p className="text-gray-300 text-lg">Add a new game to your collection</p>
                    
                    {/* Search Options */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                        {/* BGG Search */}
                        <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6">
                            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                                <span>🔍</span>
                                Search BoardGameGeek
                            </h3>
                            <form onSubmit={handleBggSearch} className="space-y-4">
                                <input
                                    type="text"
                                    value={bggSearchQuery}
                                    onChange={(e) => setBggSearchQuery(e.target.value)}
                                    placeholder="Enter game name to search BGG..."
                                    disabled={bggSearchLoading}
                                    className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                                />
                                <button
                                    type="submit"
                                    disabled={bggSearchLoading || !bggSearchQuery.trim()}
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 w-full"
                                >
                                    {bggSearchLoading ? (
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
                        </div>
                        
                    </div>
                </div>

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

                {/* BGG Search Results */}
                {showBggResults && bggSearchResults.length > 0 && (
                    <div ref={bggResultsRef} className="mb-8 bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6 relative">
                        {/* Loading overlay */}
                        {bggSearchLoading && (
                            <div className="absolute inset-0 bg-gray-800/80 backdrop-blur-sm rounded-xl flex items-center justify-center z-10">
                                <div className="text-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-3"></div>
                                    <p className="text-white font-medium">Loading game details...</p>
                                    <p className="text-gray-400 text-sm">This may take a few moments</p>
                                </div>
                            </div>
                        )}
                        
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-2xl font-bold text-white">BoardGameGeek Results</h3>
                                <p className="text-gray-400 text-sm mt-1">
                                    Page {bggPagination.currentPage} of {bggPagination.totalPages} 
                                    {bggPagination.total > 0 && ` (${bggPagination.total} total results available)`}
                                </p>
                            </div>
                            <button
                                onClick={() => {
                                    setShowBggResults(false);
                                    setBggSearchResults([]);
                                }}
                                className="text-gray-400 hover:text-white transition-colors p-2"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="space-y-4">
                            {bggSearchResults.map((game) => (
                                <div
                                    key={game.id}
                                    onClick={() => selectBggGame(game)}
                                    className="bg-gray-700 border border-gray-600 rounded-lg p-4 cursor-pointer hover:bg-gray-600 transition-colors"
                                >
                                    <div className="flex items-start gap-4">
                                        {game.imageUrl && (
                                            <img
                                                src={game.imageUrl}
                                                alt={game.title}
                                                className="w-16 h-16 object-cover rounded-lg"
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                }}
                                            />
                                        )}
                                        <div className="flex-1">
                                            <h4 className="text-white font-bold text-lg mb-2">{game.title}</h4>
                                            <div className="text-gray-300 text-sm space-y-1">
                                                {game.designer && <p><strong>Designer:</strong> {game.designer}</p>}
                                                {game.publisher && <p><strong>Publisher:</strong> {game.publisher}</p>}
                                                <div className="flex flex-wrap gap-4 text-xs">
                                                    {game.yearPublished && <span className="px-2 py-1 bg-gray-600 rounded">{game.yearPublished}</span>}
                                                    {game.minPlayers && game.maxPlayers && (
                                                        <span className="px-2 py-1 bg-gray-600 rounded">{game.minPlayers}-{game.maxPlayers} players</span>
                                                    )}
                                                    {game.playingTime && <span className="px-2 py-1 bg-gray-600 rounded">{game.playingTime} min</span>}
                                                    {game.bggRating && <span className="px-2 py-1 bg-yellow-900/50 border border-yellow-700 text-yellow-200 rounded">⭐ {game.bggRating.toFixed(1)}</span>}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {game.description && (
                                        <p className="text-gray-400 text-sm mt-3 leading-relaxed">
                                            {game.description.substring(0, 200)}{game.description.length > 200 ? '...' : ''}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                        
                        {/* Pagination Controls */}
                        {bggPagination.totalPages > 1 && (
                            <div className="flex items-center justify-center gap-4 mt-6 pt-4 border-t border-gray-700">
                                <button
                                    onClick={() => handleBggSearch(null, bggPagination.currentPage - 1)}
                                    disabled={bggPagination.currentPage === 1 || bggSearchLoading}
                                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-500 text-white rounded-lg font-medium transition-colors"
                                >
                                    ← Previous
                                </button>
                                
                                <div className="flex items-center gap-2">
                                    {Array.from({ length: Math.min(5, bggPagination.totalPages) }, (_, i) => {
                                        let page;
                                        if (bggPagination.totalPages <= 5) {
                                            page = i + 1;
                                        } else {
                                            const current = bggPagination.currentPage;
                                            const start = Math.max(1, current - 2);
                                            page = start + i;
                                            if (page > bggPagination.totalPages) return null;
                                        }
                                        
                                        return (
                                            <button
                                                key={page}
                                                onClick={() => handleBggSearch(null, page)}
                                                disabled={bggSearchLoading}
                                                className={`px-3 py-2 rounded-lg font-medium transition-colors ${
                                                    page === bggPagination.currentPage
                                                        ? 'bg-blue-600 text-white'
                                                        : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                                                }`}
                                            >
                                                {page}
                                            </button>
                                        );
                                    })}
                                </div>
                                
                                <button
                                    onClick={() => handleBggSearch(null, bggPagination.currentPage + 1)}
                                    disabled={bggPagination.currentPage === bggPagination.totalPages || bggSearchLoading}
                                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-500 text-white rounded-lg font-medium transition-colors"
                                >
                                    Next →
                                </button>
                            </div>
                        )}
                    </div>
                )}

            <form onSubmit={handleSubmit} className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-8 space-y-8">
                <div>
                    <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                        <span>📝</span>
                        Game Information
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Title *
                            </label>
                            <input
                                type="text"
                                name="title"
                                required
                                value={formData.title}
                                onChange={handleChange}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                                placeholder="Enter game title"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Year Published
                            </label>
                            <input
                                type="number"
                                name="yearPublished"
                                min="1800"
                                max={new Date().getFullYear() + 5}
                                value={formData.yearPublished}
                                onChange={handleChange}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                                placeholder="e.g. 2020"
                            />
                        </div>
                    </div>

                    {/* Friends who own this game */}
                    {formData.title && formData.title.trim().length > 2 && (
                        <div>
                            <FriendsWhoOwnGame 
                                gameTitle={formData.title}
                            />
                        </div>
                    )}

                    {/* Image Section */}
                    <div className="mt-8">
                        <h4 className="text-xl font-bold text-white mb-4">Game Image</h4>
                        
                        {/* Current Image Preview */}
                        {imagePreview && (
                            <div className="mb-4">
                                <label className="block text-gray-200 font-medium mb-2">
                                    Image Preview
                                </label>
                                <div className="relative inline-block">
                                    <img 
                                        src={imagePreview} 
                                        alt="Game preview" 
                                        className="w-32 h-32 object-cover rounded-lg border border-gray-600"
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={removeFormImage}
                                        className="absolute -top-2 -right-2 bg-red-600 hover:bg-red-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm transition-colors"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Image URL Input */}
                        <div className="mb-4">
                            <label className="block text-gray-200 font-medium mb-2">
                                Image URL
                            </label>
                            <input
                                type="url"
                                name="imageUrl"
                                placeholder="https://example.com/image.jpg"
                                value={formData.imageUrl}
                                onChange={handleImageUrlChange}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                            />
                        </div>

                        {/* File Upload */}
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Or Upload Image
                            </label>
                            <div className="flex items-center gap-4">
                                <input
                                    id="form-image-upload"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFormImageUpload}
                                    style={{display: 'none'}}
                                />
                                <label htmlFor="form-image-upload" className="bg-gray-700 hover:bg-gray-600 text-gray-200 font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer border border-gray-600 hover:border-gray-500">
                                    Choose File
                                </label>
                                {selectedImage && (
                                    <span className="text-gray-300 text-sm">
                                        {selectedImage.name}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Min Players
                            </label>
                            <input
                                type="number"
                                name="minPlayers"
                                min="1"
                                value={formData.minPlayers}
                                onChange={handleChange}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                                placeholder="1"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Max Players
                            </label>
                            <input
                                type="number"
                                name="maxPlayers"
                                min="1"
                                value={formData.maxPlayers}
                                onChange={handleChange}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                                placeholder="e.g. 4"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Playing Time (min)
                            </label>
                            <input
                                type="number"
                                name="playingTime"
                                min="1"
                                value={formData.playingTime}
                                onChange={handleChange}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                                placeholder="e.g. 60"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Min Age
                            </label>
                            <input
                                type="number"
                                name="minAge"
                                min="0"
                                value={formData.minAge}
                                onChange={handleChange}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                                placeholder="e.g. 10"
                            />
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Complexity (1-5)
                            </label>
                            <input
                                type="number"
                                name="complexity"
                                min="1"
                                max="5"
                                step="0.1"
                                value={formData.complexity}
                                onChange={handleChange}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                                placeholder="e.g. 3.2"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Your Rating (1-10)
                            </label>
                            <input
                                type="number"
                                name="rating"
                                min="1"
                                max="10"
                                step="0.1"
                                value={formData.rating}
                                onChange={handleChange}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                                placeholder="e.g. 8.5"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Categories
                            </label>
                            <input
                                type="text"
                                name="categories"
                                placeholder="Strategy, Economic, Thematic (comma separated)"
                                value={formData.categories}
                                onChange={handleChange}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Mechanics
                            </label>
                            <input
                                type="text"
                                name="mechanics"
                                placeholder="Worker Placement, Engine Building (comma separated)"
                                value={formData.mechanics}
                                onChange={handleChange}
                                className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                            />
                        </div>
                    </div>

                    <div className="mt-6">
                        <label className="block text-gray-200 font-medium mb-2">
                            Description
                        </label>
                        <textarea
                            name="description"
                            rows={3}
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Brief description of the game..."
                            className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full resize-vertical"
                        />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Status
                            </label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                            >
                                <option value="Owned">Owned</option>
                                <option value="Wishlist">Wishlist</option>
                                <option value="Previously Owned">Previously Owned</option>
                                <option value="Want to Trade">Want to Trade</option>
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Condition
                            </label>
                            <select
                                name="condition"
                                value={formData.condition}
                                onChange={handleChange}
                                className="bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full"
                            >
                                <option value="New">New</option>
                                <option value="Like New">Like New</option>
                                <option value="Very Good">Very Good</option>
                                <option value="Good">Good</option>
                                <option value="Fair">Fair</option>
                                <option value="Poor">Poor</option>
                            </select>
                        </div>
                    </div>

                    {/* Missing Pieces Section */}
                    <div className="mt-6">
                        <div className="flex items-start gap-4">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="missingPieces"
                                    checked={formData.missingPieces}
                                    onChange={handleChange}
                                    className="w-4 h-4 text-red-600 bg-gray-700 border-gray-600 rounded focus:ring-red-500 focus:ring-2"
                                />
                                <span className="text-gray-200 font-medium">Missing Pieces</span>
                            </label>
                        </div>
                        
                        {formData.missingPieces && (
                            <div className="mt-4">
                                <label className="block text-gray-200 font-medium mb-2">
                                    Details of Missing Pieces
                                </label>
                                <textarea
                                    name="missingPiecesDetails"
                                    rows={3}
                                    value={formData.missingPiecesDetails}
                                    onChange={handleChange}
                                    placeholder="Describe which pieces are missing (e.g., 2 red cubes, 1 meeple, etc.)"
                                    className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all w-full resize-vertical"
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* Expansions Section */}
                <ExpansionInput
                    expansions={formData.expansions}
                    onExpansionsChange={handleExpansionsChange}
                    gameTitle={formData.title}
                />

                <div className="flex gap-4 pt-6 border-t border-gray-700">
                    <button
                        type="button"
                        onClick={() => navigate('/collection')}
                        className="bg-gray-700 hover:bg-gray-600 text-gray-200 font-medium px-6 py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg border border-gray-600 hover:border-gray-500"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 flex-1"
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                Adding...
                            </span>
                        ) : (
                            <span className="flex items-center justify-center gap-2">
                                <span>✨</span>
                                Add Game
                            </span>
                        )}
                    </button>
                </div>
            </form>
            </div>

        </div>
    );
};

export default AddGame;