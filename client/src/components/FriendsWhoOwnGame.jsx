import { useState, useEffect, useRef, memo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { friendsService } from '../services/friendsService';
import { boardGameService } from '../services/boardGameService';
import GameLoanManager from './GameLoanManager';

const FriendsWhoOwnGame = ({ gameTitle, game = null, onGameUpdate = null, className = '', externalDropdownState = null }) => {
    const [friendsWithGame, setFriendsWithGame] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [internalShowDropdown, setInternalShowDropdown] = useState(false);
    
    const showDropdown = externalDropdownState?.isOpen ?? internalShowDropdown;
    const originalSetShowDropdown = externalDropdownState?.setIsOpen ?? setInternalShowDropdown;
    
    const setShowDropdown = useCallback((isOpen) => {
        if (!isOpen && loanOperationInProgress.current) {
            return;
        }
        originalSetShowDropdown(isOpen);
    }, [originalSetShowDropdown]);
    
    const [allFriends, setAllFriends] = useState([]);
    const [friendsLoaded, setFriendsLoaded] = useState(false);
    const buttonRef = useRef(null);
    const loanOperationInProgress = useRef(false);

    useEffect(() => {
        if (gameTitle && gameTitle.trim()) {
            fetchFriendsWhoOwnGame();
        }
    }, [gameTitle]);

    const fetchFriendsWhoOwnGame = async () => {
        if (!gameTitle || !gameTitle.trim()) return;
        
        setLoading(true);
        setError('');
        
        try {
            const friends = await friendsService.getFriendsWhoOwnGame(gameTitle.trim());
            setFriendsWithGame(friends);
        } catch (error) {
            console.error('Error fetching friends who own game:', error);
            setError('Failed to load friends data');
        } finally {
            setLoading(false);
        }
    };

    const fetchAllFriends = async () => {
        if (friendsLoaded) return;
        
        try {
            const friends = await friendsService.getFriends();
            setAllFriends(friends);
            setFriendsLoaded(true);
        } catch (error) {
            console.error('Error fetching friends:', error);
        }
    };

    const toggleDropdown = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!showDropdown) {
            if (game) {
                await fetchAllFriends();
            }
        }
        setShowDropdown(!showDropdown);
    };

    const closeDropdown = () => {
        setShowDropdown(false);
    };

    const handleToggleManualLoan = async () => {
        loanOperationInProgress.current = true;
        try {
            if (game.loanedToName) {
                const response = await boardGameService.returnGameManually(game._id);
                
                if (onGameUpdate && response.boardGame) {
                    onGameUpdate(response.boardGame);
                }
            } else {
                const response = await boardGameService.loanGameManually(game._id, 'Someone');
                
                if (onGameUpdate && response.boardGame) {
                    onGameUpdate(response.boardGame);
                }
            }
        } catch (error) {
            console.error('Error toggling manual loan:', error);
            setError('Failed to update loan status');
        } finally {
            setTimeout(() => {
                loanOperationInProgress.current = false;
            }, 100);
        }
    };

    if (loading) {
        return (
            <div className="relative">
                <button 
                    disabled
                    className="bg-blue-600/50 text-white text-xs font-medium px-2 py-1 rounded-lg flex items-center gap-1"
                >
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                    <span className="text-xs">Loading...</span>
                </button>
            </div>
        );
    }

    if (error || !gameTitle) {
        return null;
    }
    
    if (friendsWithGame.length === 0 && !game) {
        return null;
    }

    const totalFriends = friendsWithGame.length;

    return (
        <div className="relative">
            <button
                ref={buttonRef}
                onClick={toggleDropdown}
                onKeyDown={(e) => {
                    if (e.key === 'Escape' && showDropdown) {
                        setShowDropdown(false);
                    }
                }}
                className="bg-blue-600/90 hover:bg-blue-600 text-white text-xs font-medium px-2 py-1 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg flex items-center gap-1"
                title={`${totalFriends} friend${totalFriends !== 1 ? 's' : ''} own this game`}
            >
                <span className="text-xs">👥</span>
                <span className="text-xs">Friends ({totalFriends})</span>
                <span className="text-xs">{showDropdown ? '▲' : '▼'}</span>
            </button>

            {showDropdown && createPortal(
                <div 
                    className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]"
                    onClick={closeDropdown}
                >
                    <div 
                        className="bg-gray-800 border border-gray-700 rounded-xl shadow-xl max-w-4xl w-full mx-4 max-h-[80vh] overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between p-4 border-b border-gray-700 bg-gray-800 sticky top-0 z-10">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <span>👥</span>
                                Friends & Loans for "{gameTitle}"
                            </h3>
                            <button 
                                onClick={closeDropdown}
                                className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-gray-700 rounded-lg"
                            >
                                ✕
                            </button>
                        </div>
                        
                        <div className="p-4 overflow-y-auto max-h-[calc(80vh-80px)] space-y-6">
                            {friendsWithGame.length > 0 && (
                                <div className="bg-gray-700 border border-gray-600 rounded-lg p-4">
                                    <div className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                        <span>🎮</span>
                                        Friends who own "{gameTitle}":
                                    </div>
                                    <div className="space-y-3">
                                        {friendsWithGame.map((friendData) => (
                                            <div key={friendData.user._id} className="bg-gray-600 border border-gray-500 rounded-lg p-3">
                                                <div className="flex items-center gap-3 mb-2">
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
                                                <div className="flex flex-wrap gap-2 ml-13">
                                                    {friendData.games.map((gameData, index) => (
                                                        <div key={index} className="flex items-center gap-2">
                                                            <span className="px-2 py-1 bg-green-900/50 border border-green-700 text-green-200 rounded text-xs">
                                                                {gameData.status}
                                                            </span>
                                                            <span className="px-2 py-1 bg-gray-500 rounded text-xs text-gray-200">
                                                                {gameData.condition}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        
                            {game && allFriends.length > 0 && (
                                <div className="bg-gray-700 border border-gray-600 rounded-lg p-4">
                                    <div className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                        <span>🤝</span>
                                        Loan Management:
                                    </div>
                                    <GameLoanManager
                                        game={game}
                                        friends={allFriends}
                                        onLoanChange={onGameUpdate}
                                        loanOperationRef={loanOperationInProgress}
                                    />
                                </div>
                            )}
                            
                            {game && (
                                <div className="bg-gray-700 border border-gray-600 rounded-lg p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                                                <span>📋</span>
                                                Manual Loan Status
                                            </h4>
                                            {game.loanedToName && game.loanDate && (
                                                <p className="text-gray-300 text-sm flex items-center gap-2">
                                                    <span>📅</span>
                                                    Since: {new Date(game.loanDate).toLocaleDateString()}
                                                </p>
                                            )}
                                        </div>
                                        <div 
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handleToggleManualLoan();
                                            }}
                                            className="cursor-pointer flex items-center gap-3"
                                        >
                                            {/* Toggle Switch */}
                                            <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                                                game.loanedToName ? 'bg-orange-600' : 'bg-gray-600'
                                            }`}>
                                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                                                    game.loanedToName ? 'translate-x-6' : 'translate-x-1'
                                                }`} />
                                            </div>
                                            <span className={`font-medium ${game.loanedToName ? 'text-orange-300' : 'text-green-300'}`}>
                                                {game.loanedToName ? 'Loaned' : 'Available'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                            
                            {game && allFriends.length === 0 && friendsWithGame.length === 0 && (
                                <div className="text-center py-8 bg-gray-700 border border-gray-600 rounded-lg">
                                    <div className="text-4xl mb-4">👥</div>
                                    <h3 className="text-lg font-medium text-white mb-2">No friends found</h3>
                                    <p className="text-gray-400">Add friends to see who owns this game and loan it out!</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

export default memo(FriendsWhoOwnGame);