import { useState, useRef } from 'react';
import { boardGameService } from '../services/boardGameService';
import { friendsService } from '../services/friendsService';

const GameLoanManager = ({ game, friends, onLoanChange, className = '', loanOperationRef = null }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const internalLoanOperationInProgress = useRef(false);
    
    // Use external ref if provided, otherwise use internal ref
    const loanOperationInProgress = loanOperationRef || internalLoanOperationInProgress;

    const handleLoanToggle = async (friendId, isCurrentlyLoaned, friendName) => {
        if (loading) return;

        // Check if game is already loaned to someone else
        const isGameAlreadyLoaned = Boolean(game.loanedTo || game.loanedToName);
        const currentLoanedToId = game.loanedTo?._id || game.loanedTo;

        if (!isCurrentlyLoaned && isGameAlreadyLoaned && currentLoanedToId !== friendId) {
            const currentBorrowerName = game.loanedTo?.username || game.loanedTo?.firstName || game.loanedToName || 'someone';
            const confirm = window.confirm(
                `This game is currently loaned to ${currentBorrowerName}. Do you want to change the loan to ${friendName} instead?`
            );
            if (!confirm) return;
        }

        loanOperationInProgress.current = true;
        setLoading(true);
        setError('');

        try {
            let updatedGame;
            if (isCurrentlyLoaned) {
                // Return the game
                const result = await boardGameService.returnGame(game._id);
                updatedGame = result.data || result.boardGame || result;
            } else {
                // Loan the game
                const result = await boardGameService.loanGame(game._id, friendId);
                updatedGame = result.data || result.boardGame || result;
            }
            
            if (onLoanChange) {
                onLoanChange(updatedGame);
            }
        } catch (error) {
            console.error('Loan toggle error:', error);
            setError(error.response?.data?.message || 'Failed to update loan status');
        } finally {
            setLoading(false);
            setTimeout(() => {
                loanOperationInProgress.current = false;
            }, 100);
        }
    };

    if (!friends || friends.length === 0) {
        return (
            <div className="text-center py-4 text-gray-400">
                <div className="text-2xl mb-2">👥</div>
                <p>No friends to loan to</p>
            </div>
        );
    }

    const isGameLoaned = Boolean(game.loanedTo);
    const loanedToFriendId = game.loanedTo?._id || game.loanedTo;

    return (
        <div onClick={(e) => e.stopPropagation()}>
            {error && (
                <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-4">
                    <span className="font-semibold">Error:</span>
                    <span className="ml-2">{error}</span>
                </div>
            )}
            
            <div className="space-y-2">
                {friends.map((friend) => {
                    const isThisFriendBorrowing = isGameLoaned && loanedToFriendId === friend._id;
                    const isDisabled = loading;
                    
                    return (
                        <div key={friend._id} onClick={(e) => e.stopPropagation()} className="bg-gray-700 border border-gray-600 rounded-lg p-3 flex items-center justify-between">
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
                                    {isThisFriendBorrowing && (
                                        <div className="text-orange-300 text-xs flex items-center gap-1 mt-1">
                                            <span>📅</span>
                                            <span>Since {new Date(game.loanDate).toLocaleDateString()}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            <div 
                                onClick={(e) => {
                                    if (isDisabled) return;
                                    e.preventDefault();
                                    e.stopPropagation();
                                    const friendName = `${friend.firstName} ${friend.lastName}`.trim();
                                    handleLoanToggle(friend._id, isThisFriendBorrowing, friendName);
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
            
            {isGameLoaned && (
                <div className="mt-4 bg-orange-900/30 border border-orange-700 rounded-lg p-3">
                    <div className="flex items-center gap-2 text-orange-200">
                        <span>📚</span>
                        <span className="font-medium">This game is currently on loan</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GameLoanManager;