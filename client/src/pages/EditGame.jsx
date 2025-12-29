import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { boardGameService } from '../services/boardGameService';
import ExpansionInput from '../components/ExpansionInput';

const EditGame = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    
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
        isExpansion: false,
        expansions: []
    });

    useEffect(() => {
        const fetchGame = async () => {
            try {
                const game = await boardGameService.getGame(id);
                
                // Convert arrays back to comma-separated strings for editing
                const categoriesString = Array.isArray(game.categories) ? game.categories.join(', ') : game.categories || '';
                const mechanicsString = Array.isArray(game.mechanics) ? game.mechanics.join(', ') : game.mechanics || '';
                
                setFormData({
                    title: game.title || '',
                    designer: game.designer || '',
                    publisher: game.publisher || '',
                    yearPublished: game.yearPublished || '',
                    minPlayers: game.minPlayers || 1,
                    maxPlayers: game.maxPlayers || '',
                    playingTime: game.playingTime || '',
                    minAge: game.minAge || '',
                    complexity: game.complexity || '',
                    rating: game.rating || '',
                    description: game.description || '',
                    categories: categoriesString,
                    mechanics: mechanicsString,
                    imageUrl: game.imageUrl || '',
                    purchasePrice: game.purchasePrice || '',
                    purchaseDate: game.purchaseDate ? game.purchaseDate.split('T')[0] : '',
                    purchaseLocation: game.purchaseLocation || '',
                    condition: game.condition || 'New',
                    status: game.status || 'Owned',
                    timesPlayed: game.timesPlayed || 0,
                    lastPlayed: game.lastPlayed ? game.lastPlayed.split('T')[0] : '',
                    notes: game.notes || '',
                    missingPieces: game.missingPieces || false,
                    missingPiecesDetails: game.missingPiecesDetails || '',
                    isExpansion: game.isExpansion || false,
                    expansions: game.expansions || []
                });
                
                // Set current image as preview if it exists
                if (game.imageUrl) {
                    setImagePreview(game.imageUrl);
                }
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
    }, [id]);

    const handleImageUpload = (event) => {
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
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setSelectedImage(null);
        setImagePreview(null);
        setFormData(prev => ({ ...prev, imageUrl: '' }));
        // Reset file input
        const fileInput = document.getElementById('image-upload');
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
            const fileInput = document.getElementById('image-upload');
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
        setSaving(true);

        try {
            let gameData = {
                ...formData,
                // Convert empty strings to undefined for number fields and ensure proper types
                yearPublished: formData.yearPublished === '' ? undefined : Number(formData.yearPublished),
                minPlayers: formData.minPlayers === '' ? 1 : Number(formData.minPlayers),
                maxPlayers: formData.maxPlayers === '' ? undefined : Number(formData.maxPlayers),
                playingTime: formData.playingTime === '' ? undefined : Number(formData.playingTime),
                minAge: formData.minAge === '' ? undefined : Number(formData.minAge),
                complexity: formData.complexity === '' ? undefined : Number(formData.complexity),
                rating: formData.rating === '' ? undefined : Number(formData.rating),
                purchasePrice: formData.purchasePrice === '' ? undefined : Number(formData.purchasePrice),
                timesPlayed: formData.timesPlayed === '' ? 0 : Number(formData.timesPlayed),
                // Handle arrays
                categories: formData.categories ? formData.categories.split(',').map(c => c.trim()).filter(c => c) : [],
                mechanics: formData.mechanics ? formData.mechanics.split(',').map(m => m.trim()).filter(m => m) : [],
                expansions: (formData.expansions || []).map(expansion => {
                    // Clean up expansion data - remove temporary frontend IDs and preserve MongoDB IDs
                    const cleanExpansion = { ...expansion };
                    
                    // Remove temporary numeric IDs created by frontend
                    if (cleanExpansion.id && typeof cleanExpansion.id === 'number') {
                        delete cleanExpansion.id;
                    }
                    
                    // If the expansion doesn't have a valid MongoDB _id, remove any invalid _id
                    if (cleanExpansion._id && typeof cleanExpansion._id === 'number') {
                        delete cleanExpansion._id;
                    }
                    
                    return cleanExpansion;
                })
            };

            // Additional validation: if maxPlayers is less than minPlayers, adjust it
            if (gameData.maxPlayers && gameData.minPlayers && gameData.maxPlayers < gameData.minPlayers) {
                gameData.maxPlayers = gameData.minPlayers;
            }

            // Handle image upload if a new file was selected
            if (selectedImage) {
                // For now, convert to base64 and store (you might want to implement proper file upload later)
                const reader = new FileReader();
                const base64Promise = new Promise((resolve) => {
                    reader.onload = () => resolve(reader.result);
                    reader.readAsDataURL(selectedImage);
                });
                
                const base64Data = await base64Promise;
                gameData.imageUrl = base64Data;
            }

            await boardGameService.updateGame(id, gameData);
            setSuccess('Game updated successfully!');
            
            // Redirect back to game details after a short delay
            setTimeout(() => {
                navigate(`/game/${id}`);
            }, 1500);
        } catch (error) {
            console.error('Update error:', error);
            setError(error.response?.data?.message || 'Failed to update game');
        } finally {
            setSaving(false);
        }
    };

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
                        onClick={() => navigate(`/game/${id}`)}
                        className="text-blue-300 hover:text-blue-200 bg-blue-800 hover:bg-blue-700 font-medium mb-6 inline-flex items-center px-4 py-2 rounded-lg transition-all border border-blue-600 hover:border-blue-500"
                    >
                        ← Back to Game Details
                    </button>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">Edit Game</h1>
                    <p className="text-gray-300 text-lg">Update your game information</p>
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

                    {/* Image Section */}
                    <div className="mt-8">
                        <h4 className="text-xl font-bold text-white mb-4">Game Image</h4>
                        
                        {/* Current Image Preview */}
                        {imagePreview && (
                            <div className="mb-4">
                                <label className="block text-gray-200 font-medium mb-2">
                                    Current Image Preview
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
                                        onClick={removeImage}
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
                            <p className="text-gray-400 text-sm mt-1">Enter a direct link to an image</p>
                        </div>

                        {/* File Upload */}
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Or Upload New Image
                            </label>
                            <div className="flex items-center gap-4">
                                <input
                                    id="image-upload"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    style={{display: 'none'}}
                                />
                                <label
                                    htmlFor="image-upload"
                                    className="bg-gray-700 hover:bg-gray-600 text-gray-200 font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer border border-gray-600 hover:border-gray-500"
                                >
                                    Choose File
                                </label>
                                {selectedImage && (
                                    <span className="text-gray-300 text-sm">
                                        📁 {selectedImage.name}
                                    </span>
                                )}
                            </div>
                            <p className="text-gray-400 text-sm mt-1">JPG, PNG, GIF up to 5MB</p>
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

                    <div className="mt-6">
                        <label className="block text-gray-200 font-medium mb-2">
                            Personal Notes
                        </label>
                        <textarea
                            name="notes"
                            rows={3}
                            value={formData.notes}
                            onChange={handleChange}
                            placeholder="Your personal notes about this game..."
                            className="bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-full resize-vertical"
                        />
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

                    {/* Is Expansion Checkbox */}
                    <div className="mt-6">
                        <div className="flex items-start gap-4">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="isExpansion"
                                    checked={formData.isExpansion}
                                    onChange={handleChange}
                                    className="w-4 h-4 text-purple-600 bg-gray-700 border-gray-600 rounded focus:ring-purple-500 focus:ring-2"
                                />
                                <span className="text-gray-200 font-medium">This is an Expansion</span>
                            </label>
                        </div>
                        <p className="mt-2 text-sm text-gray-400 ml-7">
                            Mark this game as an expansion to display the expansion badge
                        </p>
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
                        onClick={() => navigate(`/game/${id}`)}
                        className="bg-gray-700 hover:bg-gray-600 text-gray-200 font-medium px-6 py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg border border-gray-600 hover:border-gray-500"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 flex-1 disabled:opacity-50"
                    >
                        {saving ? (
                            <span className="flex items-center justify-center gap-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                Saving...
                            </span>
                        ) : (
                            <span className="flex items-center justify-center gap-2">
                                <span>💾</span>
                                Update Game
                            </span>
                        )}
                    </button>
                </div>
            </form>
            </div>
        </div>
    );
};

export default EditGame;