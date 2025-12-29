import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../constants/apiConstants';

const ExpansionInput = ({ expansions, onExpansionsChange, gameTitle = '', className = '' }) => {
    const [newExpansion, setNewExpansion] = useState({
        title: '',
        owned: false,
        condition: 'New',
        notes: ''
    });
    
    const [bggSearchQuery, setBggSearchQuery] = useState('');
    const [bggSearchResults, setBggSearchResults] = useState([]);
    const [bggSearchLoading, setBggSearchLoading] = useState(false);
    const [searchError, setSearchError] = useState('');

    const handleBggSearch = async () => {
        if (!bggSearchQuery.trim()) return;
        
        setBggSearchLoading(true);
        setSearchError('');
        setBggSearchResults([]);
        
        try {
            const searchParams = {
                q: bggSearchQuery.trim(),
                type: 'boardgame,boardgameexpansion',
                limit: 50,
            };
            
            const response = await axios.get(`${API_URL}/bgg/search-expansions`, {
                params: searchParams
            });
            
            if (response.data.success && response.data.expansions) {
                const seenIds = new Set();
                const uniqueResults = response.data.expansions.filter(expansion => {
                    if (seenIds.has(expansion.id)) {
                        return false;
                    }
                    seenIds.add(expansion.id);
                    return true;
                });
                
                setBggSearchResults(uniqueResults);
                if (uniqueResults.length === 0) {
                    setSearchError(`No results found for "${bggSearchQuery}".`);
                }
            } else {
                setSearchError('Unexpected response from search API');
            }
        } catch (error) {
            setSearchError(`Search failed: ${error.response?.data?.error || error.message}`);
            setBggSearchResults([]);
        } finally {
            setBggSearchLoading(false);
        }
    };

    const addExpansionFromBgg = (bggExpansion) => {
        const expansion = {
            title: bggExpansion.title,
            owned: true,
            condition: 'New',
            notes: `Found on BoardGameGeek (ID: ${bggExpansion.bggId || bggExpansion.id})`,
            id: Date.now()
        };
        
        onExpansionsChange([...expansions, expansion]);
        
        setBggSearchQuery('');
        setBggSearchResults([]);
        setSearchError('');
    };

    const handleAddExpansion = () => {
        if (!newExpansion.title.trim()) return;
        
        const expansion = {
            ...newExpansion,
            title: newExpansion.title.trim(),
            id: Date.now()
        };
        
        onExpansionsChange([...expansions, expansion]);
        
        setNewExpansion({
            title: '',
            owned: false,
            condition: 'New',
            notes: ''
        });
    };

    const handleRemoveExpansion = (index) => {
        const updatedExpansions = expansions.filter((_, i) => i !== index);
        onExpansionsChange(updatedExpansions);
    };

    const handleToggleOwned = (index) => {
        const updatedExpansions = expansions.map((expansion, i) => 
            i === index ? { ...expansion, owned: !expansion.owned } : expansion
        );
        onExpansionsChange(updatedExpansions);
    };

    return (
        <div>
            <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <span>🧩</span>
                Expansions
            </h3>
            
            {/* Existing expansions */}
            {expansions.length > 0 && (
                <div className="mb-6">
                    <h4 className="text-lg font-semibold text-gray-200 mb-4">Added Expansions</h4>
                    <div className="space-y-3">
                        {expansions.map((expansion, index) => (
                            <div key={expansion._id || expansion.id || index} className="bg-gray-700 border border-gray-600 rounded-lg p-4 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={expansion.owned}
                                            onChange={() => handleToggleOwned(index)}
                                            className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
                                        />
                                        {expansion.owned && (
                                            <span className="text-green-400 font-bold">✓</span>
                                        )}
                                    </label>
                                    <div>
                                        <span className="text-white font-medium">
                                            {expansion.title}
                                        </span>
                                        <div className="flex items-center gap-3 text-sm text-gray-400">
                                            <span>({expansion.condition})</span>
                                            {expansion.owned && (
                                                <span className="px-2 py-1 bg-green-900/50 border border-green-700 text-green-200 rounded text-xs">Owned</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleRemoveExpansion(index)}
                                    className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors"
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* BGG Search Section */}
            <div className="mb-6 bg-gray-700 border border-gray-600 rounded-lg p-4">
                <h4 className="text-lg font-semibold text-gray-200 mb-4 flex items-center gap-2">
                    <span>🔍</span>
                    Search BoardGameGeek for Expansions
                </h4>
                <div className="flex gap-3 mb-4">
                    <input
                        type="text"
                        value={bggSearchQuery}
                        onChange={(e) => setBggSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleBggSearch();
                            }
                        }}
                        placeholder={gameTitle ? `Search expansions for "${gameTitle}"...` : "Search for expansions..."}
                        disabled={bggSearchLoading}
                        className="flex-1 bg-gray-600 border border-gray-500 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                    <button
                        type="button"
                        onClick={handleBggSearch}
                        disabled={bggSearchLoading || !bggSearchQuery.trim()}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 text-white rounded-lg font-medium transition-colors"
                    >
                        {bggSearchLoading ? (
                            <span className="flex items-center gap-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                Searching...
                            </span>
                        ) : (
                            'Search BGG'
                        )}
                    </button>
                </div>
                
                {searchError && (
                    <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-4">
                        {searchError}
                    </div>
                )}

                {bggSearchResults.length > 0 && (
                    <div>
                        <div className="text-gray-300 mb-4">
                            Found {bggSearchResults.length} result{bggSearchResults.length !== 1 ? 's' : ''} for "{bggSearchQuery}":
                        </div>
                        <div className="space-y-3 max-h-80 overflow-y-auto">
                            {bggSearchResults.map((expansion) => (
                                <div key={expansion.id} className="bg-gray-600 border border-gray-500 rounded-lg p-3">
                                    <div className="flex items-start gap-3">
                                        {expansion.imageUrl && (
                                            <img
                                                src={expansion.imageUrl}
                                                alt={expansion.title}
                                                className="w-12 h-12 object-cover rounded-lg flex-shrink-0"
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                }}
                                            />
                                        )}
                                        <div className="flex-1">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <h5 className="text-white font-medium mb-1">
                                                        {expansion.title}
                                                    </h5>
                                                    <div className="text-gray-300 text-sm space-y-1">
                                                        {expansion.designer && <p><span className="font-medium">Designer:</span> {expansion.designer}</p>}
                                                        {expansion.publisher && <p><span className="font-medium">Publisher:</span> {expansion.publisher}</p>}
                                                        <div className="flex flex-wrap gap-2">
                                                            {expansion.yearPublished && <span className="px-2 py-1 bg-gray-500 rounded text-xs">{expansion.yearPublished}</span>}
                                                            {expansion.bggRating && <span className="px-2 py-1 bg-yellow-900/50 border border-yellow-700 text-yellow-200 rounded text-xs">⭐ {expansion.bggRating.toFixed(1)}</span>}
                                                            {expansion.minPlayers && expansion.maxPlayers && (
                                                                <span className="px-2 py-1 bg-gray-500 rounded text-xs">{expansion.minPlayers}-{expansion.maxPlayers} players</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => addExpansionFromBgg(expansion)}
                                                    className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                                                >
                                                    Add
                                                </button>
                                            </div>
                                            {expansion.description && (
                                                <p className="text-gray-400 text-sm mt-2">
                                                    {expansion.description.substring(0, 150)}{expansion.description.length > 150 ? '...' : ''}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Add new expansion manually */}
            <div className="bg-gray-700 border border-gray-600 rounded-lg p-4">
                <h4 className="text-lg font-semibold text-gray-200 mb-4 flex items-center gap-2">
                    <span>➕</span>
                    Add Expansion Manually
                </h4>
                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Expansion Name *
                            </label>
                            <input
                                type="text"
                                placeholder="Enter expansion name"
                                value={newExpansion.title}
                                onChange={(e) => setNewExpansion(prev => ({ ...prev, title: e.target.value }))}
                                className="w-full bg-gray-600 border border-gray-500 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-gray-200 font-medium mb-2">
                                Condition
                            </label>
                            <select
                                value={newExpansion.condition}
                                onChange={(e) => setNewExpansion(prev => ({ ...prev, condition: e.target.value }))}
                                className="w-full bg-gray-600 border border-gray-500 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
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
                    
                    <div>
                        <label className="block text-gray-200 font-medium mb-2">
                            Notes
                        </label>
                        <textarea
                            placeholder="Optional notes about this expansion..."
                            rows="2"
                            value={newExpansion.notes}
                            onChange={(e) => setNewExpansion(prev => ({ ...prev, notes: e.target.value }))}
                            className="w-full bg-gray-600 border border-gray-500 text-white placeholder-gray-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-vertical"
                        />
                    </div>
                
                    <div className="flex items-center justify-between">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={newExpansion.owned}
                                onChange={(e) => setNewExpansion(prev => ({ ...prev, owned: e.target.checked }))}
                                className="w-4 h-4 text-blue-600 bg-gray-600 border-gray-500 rounded focus:ring-blue-500 focus:ring-2"
                            />
                            <span className="text-gray-200">I own this expansion</span>
                        </label>
                        
                        <button
                            type="button"
                            onClick={handleAddExpansion}
                            disabled={!newExpansion.title.trim()}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 text-white rounded-lg font-medium transition-colors"
                        >
                            Add Expansion
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExpansionInput;