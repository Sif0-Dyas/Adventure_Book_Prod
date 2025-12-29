import { useState, useEffect } from 'react';
import { boardGameService } from '../services/boardGameService';
import { friendsService } from '../services/friendsService';

const ExpansionManager = ({ game, onGameUpdate, className = '' }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [friends, setFriends] = useState([]);
    const [friendsLoaded, setFriendsLoaded] = useState(false);
    const [expansionFriends, setExpansionFriends] = useState({});
    const [showExpansionDropdown, setShowExpansionDropdown] = useState(null);

    useEffect(() => {
        if (game?.expansions?.length > 0) {
            fetchAllFriends();
        }
    }, [game]);

    const fetchAllFriends = async () => {
        if (friendsLoaded) return;
        
        try {
            const friendsData = await friendsService.getFriends();
            setFriends(friendsData);
            setFriendsLoaded(true);
        } catch (error) {
            console.error('Error fetching friends:', error);
        }
    };

    const fetchFriendsForExpansion = async (expansionTitle) => {
        if (expansionFriends[expansionTitle]) return;
        
        try {
            const friendsWithExpansion = await friendsService.getFriendsWhoOwnExpansion(
                game.title,
                expansionTitle
            );
            setExpansionFriends(prev => ({
                ...prev,
                [expansionTitle]: friendsWithExpansion
            }));
        } catch (error) {
            console.error('Error fetching friends with expansion:', error);
        }
    };

    const handleExpansionLoanToggle = async (expansionId, friendId, isCurrentlyLoaned, friendName, expansionTitle) => {
        if (loading) return;

        // Check if expansion is already loaned to someone else
        const expansion = game.expansions.find(exp => exp._id === expansionId);
        const isExpansionAlreadyLoaned = Boolean(expansion?.loanedTo || expansion?.loanedToName);
        const currentLoanedToId = expansion?.loanedTo?._id || expansion?.loanedTo;

        if (!isCurrentlyLoaned && isExpansionAlreadyLoaned && currentLoanedToId !== friendId) {
            const currentBorrowerName = expansion.loanedTo?.username || expansion.loanedTo?.firstName || expansion.loanedToName || 'someone';
            const confirm = window.confirm(
                `The expansion "${expansionTitle}" is currently loaned to ${currentBorrowerName}. Do you want to change the loan to ${friendName} instead?`
            );
            if (!confirm) return;
        }

        setLoading(true);
        setError('');

        try {
            let updatedGame;
            if (isCurrentlyLoaned) {
                // Return the expansion
                const result = await boardGameService.returnExpansion(game._id, expansionId);
                updatedGame = result.data || result.boardGame || result;
            } else {
                // Loan the expansion
                const result = await boardGameService.loanExpansion(game._id, friendId, expansionId);
                updatedGame = result.data || result.boardGame || result;
            }
            
            if (onGameUpdate) {
                onGameUpdate(updatedGame);
            }
        } catch (error) {
            console.error('Expansion loan toggle error:', error);
            setError(error.response?.data?.message || 'Failed to update expansion loan status');
        } finally {
            setLoading(false);
        }
    };

    const handleExpansionManualLoanToggle = async (expansionId, isCurrentlyLoaned) => {
        if (loading) return;
        
        setLoading(true);
        setError('');
        
        try {
            let updatedGame;
            if (isCurrentlyLoaned) {
                // Return the expansion manually
                const result = await boardGameService.returnExpansionManually(game._id, expansionId);
                updatedGame = result.data || result.boardGame || result;
            } else {
                // Loan the expansion manually to "Someone"
                const result = await boardGameService.loanExpansionManually(game._id, expansionId, 'Someone');
                updatedGame = result.data || result.boardGame || result;
            }
            
            if (onGameUpdate) {
                onGameUpdate(updatedGame);
            }
        } catch (error) {
            console.error('Manual expansion loan toggle error:', error);
            setError(error.response?.data?.message || 'Failed to update expansion loan status');
        } finally {
            setLoading(false);
        }
    };

    if (!game?.expansions || game.expansions.length === 0) {
        return null;
    }

    const ownedExpansions = game.expansions.filter(expansion => expansion.owned);

    if (ownedExpansions.length === 0) {
        return null;
    }

    const handleExpansionDropdownToggle = (expansionTitle) => {
        const isCurrentlyShown = showExpansionDropdown === expansionTitle;
        setShowExpansionDropdown(isCurrentlyShown ? null : expansionTitle);
        
        if (!isCurrentlyShown) {
            fetchFriendsForExpansion(expansionTitle);
        }
    };

    return (
        <div className="space-y-4">
            {error && (
                <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg">
                    <span className="font-semibold">Error:</span>
                    <span className="ml-2">{error}</span>
                </div>
            )}
            
            <div className="space-y-4">
                {ownedExpansions.map((expansion) => {
                    const isExpansionLoaned = Boolean(expansion.loanedTo);
                    const loanedToFriendId = expansion.loanedTo?._id || expansion.loanedTo;
                    const expansionFriendsData = expansionFriends[expansion.title] || [];

                    return (
                        <div key={expansion._id} className="bg-gray-700 border border-gray-600 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex-1">
                                    <h4 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                                        <span>🧩</span>
                                        {expansion.title}
                                    </h4>
                                    <div className="text-sm text-gray-300 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span>Condition:</span>
                                            <span className="px-2 py-1 bg-gray-600 rounded text-xs">{expansion.condition}</span>
                                        </div>
                                        {isExpansionLoaned && expansion.loanDate && (
                                            <div className="flex items-center gap-2 text-orange-300">
                                                <span>📅</span>
                                                <span>On loan since {new Date(expansion.loanDate).toLocaleDateString()}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleExpansionDropdownToggle(expansion.title);
                                    }}
                                    className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
                                >
                                    {expansionFriendsData.length > 0 && (
                                        <span className="text-xs bg-blue-500 px-2 py-1 rounded">
                                            {expansionFriendsData.length} friend{expansionFriendsData.length !== 1 ? 's' : ''} own this
                                        </span>
                                    )}
                                    <span>⚙️</span>
                                    <span>Manage</span>
                                </button>
                            </div>

                            {showExpansionDropdown === expansion.title && (
                                <div className="mt-4 space-y-4 border-t border-gray-600 pt-4">
                                    {/* Friends who own this expansion */}
                                    {expansionFriendsData.length > 0 && (
                                        <div className="bg-gray-600 border border-gray-500 rounded-lg p-4">
                                            <h5 className="text-md font-semibold text-white mb-3 flex items-center gap-2">
                                                <span>👥</span>
                                                Friends who own "{expansion.title}":
                                            </h5>
                                            <div className="space-y-3">
                                                {expansionFriendsData.map((friendData) => (
                                                    <div key={friendData.user._id} className="bg-gray-700 border border-gray-600 rounded-lg p-3 flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                                                                <span className="text-sm">
                                                                    {friendData.user.firstName[0]}{friendData.user.lastName ? friendData.user.lastName[0] : ''}
                                                                </span>
                                                            </div>
                                                            <div>
                                                                <div className="text-white font-medium">
                                                                    {friendData.user.firstName} {friendData.user.lastName}
                                                                </div>
                                                                <div className="text-gray-400 text-sm">
                                                                    @{friendData.user.username}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <div className="px-2 py-1 bg-gray-600 rounded text-xs text-gray-200">
                                                                {friendData.expansions[0]?.condition}
                                                            </div>
                                                            {friendData.expansions[0]?.loanedTo && (
                                                                <div className="text-xs text-orange-300 mt-1">(On loan)</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    
                                    {/* Loan management */}
                                    {friends.length > 0 && (
                                        <div className="bg-gray-600 border border-gray-500 rounded-lg p-4">
                                            <h5 className="text-md font-semibold text-white mb-3 flex items-center gap-2">
                                                <span>🤝</span>
                                                Loan to friend:
                                            </h5>
                                            <div className="space-y-2">
                                                {friends.map((friend) => {
                                                    const isThisFriendBorrowing = isExpansionLoaned && loanedToFriendId === friend._id;
                                                    const isDisabled = loading;
                                                    
                                                    return (
                                                        <div key={friend._id} className="bg-gray-700 border border-gray-600 rounded-lg p-3 flex items-center justify-between">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-bold">
                                                                    <span className="text-sm">
                                                                        {friend.firstName[0]}{friend.lastName ? friend.lastName[0] : ''}
                                                                    </span>
                                                                </div>
                                                                <div>
                                                                    <div className="text-white font-medium">
                                                                        {friend.firstName} {friend.lastName}
                                                                    </div>
                                                                    <div className="text-gray-400 text-sm">
                                                                        @{friend.username}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            
                                                            <div 
                                                                onClick={(e) => {
                                                                    if (isDisabled) return;
                                                                    e.preventDefault();
                                                                    e.stopPropagation();
                                                                    const friendName = `${friend.firstName} ${friend.lastName}`.trim();
                                                                    handleExpansionLoanToggle(expansion._id, friend._id, isThisFriendBorrowing, friendName, expansion.title);
                                                                }}
                                                                className={`cursor-pointer flex items-center gap-3 ${isDisabled ? 'cursor-not-allowed opacity-50' : ''}`}
                                                            >
                                                                {loading ? (
                                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-300"></div>
                                                                ) : (
                                                                    <>
                                                                        {/* Toggle Switch */}
                                                                        <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                                                                            isThisFriendBorrowing ? 'bg-orange-600' : 'bg-gray-600'
                                                                        }`}>
                                                                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                                                                                isThisFriendBorrowing ? 'translate-x-6' : 'translate-x-1'
                                                                            }`} />
                                                                        </div>
                                                                        <span className={`font-medium text-sm ${isThisFriendBorrowing ? 'text-orange-300' : 'text-gray-300'}`}>
                                                                            {isThisFriendBorrowing ? 'Loaned' : 'Available'}
                                                                        </span>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {/* Manual Loan Status Toggle */}
                                    <div className="bg-gray-600 border border-gray-500 rounded-lg p-4 mt-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h5 className="text-md font-semibold text-white mb-2 flex items-center gap-2">
                                                    <span>📋</span>
                                                    Manual Loan Status
                                                </h5>
                                                {expansion.loanedToName && expansion.loanDate && (
                                                    <p className="text-gray-300 text-sm flex items-center gap-2">
                                                        <span>📅</span>
                                                        Since: {new Date(expansion.loanDate).toLocaleDateString()}
                                                    </p>
                                                )}
                                            </div>
                                            <div 
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    handleExpansionManualLoanToggle(expansion._id, expansion.loanedToName);
                                                }}
                                                className="cursor-pointer flex items-center gap-3"
                                            >
                                                {/* Toggle Switch */}
                                                <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                                                    expansion.loanedToName ? 'bg-orange-600' : 'bg-gray-600'
                                                }`}>
                                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                                                        expansion.loanedToName ? 'translate-x-6' : 'translate-x-1'
                                                    }`} />
                                                </div>
                                                <span className={`font-medium ${expansion.loanedToName ? 'text-orange-300' : 'text-green-300'}`}>
                                                    {expansion.loanedToName ? 'Loaned' : 'Available'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            
                            {(isExpansionLoaned || expansion.loanedToName) && (
                                <div className="mt-3 bg-orange-900/30 border border-orange-700 rounded-lg p-3">
                                    <div className="flex items-center gap-2 text-orange-200">
                                        <span>📦</span>
                                        <span className="font-medium">This expansion is currently on loan</span>
                                        {expansion.loanedToName && !isExpansionLoaned && (
                                            <span className="text-xs">(Manual loan)</span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {ownedExpansions.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                    <div className="text-4xl mb-2">🧩</div>
                    <p>No owned expansions to manage</p>
                </div>
            )}
        </div>
    );
};

export default ExpansionManager;