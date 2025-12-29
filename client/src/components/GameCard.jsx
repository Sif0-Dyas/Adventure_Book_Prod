import { memo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import FriendsWhoOwnGame from './FriendsWhoOwnGame';
import ExpansionDropdown from './ExpansionDropdown';

const GameCard = memo(({ game, onGameUpdate, onDelete, readOnly = false, isLoanedToMe = false, isLoanedToFriend = false, friendId = null, onAddToWishlist = null }) => {
    const [showImageModal, setShowImageModal] = useState(false);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Owned':
                return 'bg-green-600/20 text-green-400 border-green-500/30';
            case 'Wishlist':
                return 'bg-yellow-600/20 text-yellow-400 border-yellow-500/30';
            case 'Previously Owned':
                return 'bg-gray-600/20 text-gray-400 border-gray-500/30';
            case 'Want to Trade':
                return 'bg-purple-600/20 text-purple-400 border-purple-500/30';
            default:
                return 'bg-blue-600/20 text-blue-400 border-blue-500/30';
        }
    };

    return (
        <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group hover:scale-[1.02] hover:shadow-2xl hover:shadow-blue-500/10 overflow-hidden relative">
            {/* Expansion Badge */}
            {game.isExpansion || (game.title && (
                game.title.toLowerCase().includes('expansion') ||
                game.title.toLowerCase().includes(' expansion:') ||
                game.title.toLowerCase().includes('extend') ||
                game.title.toLowerCase().includes('add-on')
            )) ? (
                <div className="absolute top-2 left-2 z-10 bg-purple-600 text-white text-xs font-bold px-2 py-1 rounded-md">
                    🧩 EXPANSION
                </div>
            ) : null}
            
            {/* Game Image */}
            <div 
                className="relative h-48 bg-gray-700 overflow-hidden cursor-pointer"
                onClick={() => game.imageUrl && setShowImageModal(true)}
            >
                {game.imageUrl ? (
                    <img
                        src={game.imageUrl}
                        alt={game.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.parentElement.classList.add('flex', 'items-center', 'justify-center');
                            e.target.parentElement.innerHTML = '<div class="text-gray-500 text-4xl">🎲</div>';
                        }}
                    />
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-gray-500 text-4xl">🎲</div>
                    </div>
                )}

                {/* Status Badges - Bottom of Image */}
                <div className="absolute bottom-2 left-2 z-10 flex gap-2">
                    {isLoanedToMe && (
                        <div className="bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-md">
                            📥 ON LOAN
                        </div>
                    )}
                    {isLoanedToFriend && (
                        <div className="bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-md">
                            📤 LOANED OUT
                        </div>
                    )}
                    {!isLoanedToMe && !isLoanedToFriend && (game.loanedTo || game.loanedToName) && (
                        <div className="bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-md">
                            📤 On Loan
                        </div>
                    )}
                    {game.status === 'Wishlist' && (
                        <div className="bg-yellow-600 text-white text-xs font-bold px-3 py-1 rounded-md">
                            ⭐ WISHLIST
                        </div>
                    )}
                </div>
            </div>

            {/* Card Content */}
            <div className="p-4">
                <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2 leading-tight">
                    {game.title}
                </h3>
                
                <div className="space-y-2 mb-4">
                    {isLoanedToMe && game.user && (
                        <p className="text-blue-400 text-sm flex items-center gap-1">
                            <span>👤</span>
                            <span>Owner: {game.user.firstName} {game.user.lastName}</span>
                        </p>
                    )}
                    {isLoanedToMe && game.loanDate && (
                        <p className="text-gray-400 text-sm flex items-center gap-1">
                            <span>📅</span>
                            <span>Loaned {new Date(game.loanDate).toLocaleDateString()}</span>
                        </p>
                    )}
                    {!isLoanedToMe && game.createdAt && (
                        <p className="text-gray-400 text-sm flex items-center gap-1">
                            <span>📅</span>
                            <span>Added {new Date(game.createdAt).toLocaleDateString()}</span>
                        </p>
                    )}
                </div>

                {/* Status and Rating */}
                <div className="flex justify-between items-center mb-4">
                    <div className="flex gap-2">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full border ${getStatusColor(game.status)}`}>
                            {game.status}
                        </span>
                        {game.missingPieces && (
                            <span className="text-xs font-medium px-2 py-1 rounded-full border bg-red-600/20 text-red-400 border-red-500/30">
                                Missing Pieces
                            </span>
                        )}
                    </div>
                    {game.rating && (
                        <div className="flex items-center gap-1 bg-yellow-600/20 text-yellow-400 px-2 py-1 rounded-full text-sm">
                            <span>⭐</span>
                            <span className="font-medium">{game.rating}/10</span>
                        </div>
                    )}
                </div>

                {/* Friends and Expansions Management - Only show for editable cards */}
                {!readOnly && (
                    <div className="flex gap-2 mb-4">
                        <FriendsWhoOwnGame 
                            gameTitle={game.title}
                            game={game}
                            onGameUpdate={onGameUpdate}
                        />
                        <ExpansionDropdown
                            game={game}
                            onGameUpdate={onGameUpdate}
                        />
                    </div>
                )}
                
                {/* Action Buttons */}
                <div className="flex gap-2">
                    <Link 
                        to={`/game/${game._id}`}
                        state={{ 
                            ...(friendId ? { friendId } : {}),
                            ...(isLoanedToMe ? { isLoanedToMe: true, loanedGame: game } : {})
                        }}
                        className={`${readOnly && !(friendId && !isLoanedToMe && !isLoanedToFriend && onAddToWishlist) ? 'w-full' : 'flex-1'} bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 text-center text-sm inline-flex items-center justify-center gap-1`}
                    >
                        <span>🔍</span>
                        <span>View</span>
                    </Link>
                    {friendId && !isLoanedToMe && !isLoanedToFriend && onAddToWishlist && (
                        <button 
                            onClick={() => onAddToWishlist(game)}
                            className="bg-yellow-600 hover:bg-yellow-700 text-white font-medium px-3 py-2 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-gray-800 text-sm flex items-center justify-center"
                            title="Add to wishlist"
                        >
                            ⭐
                        </button>
                    )}
                    {!readOnly && onDelete && (
                        <button 
                            onClick={() => onDelete(game._id)}
                            className="bg-red-600 hover:bg-red-700 text-white font-medium px-3 py-2 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-800 text-sm flex items-center justify-center"
                            title="Remove game"
                        >
                            🗑️
                        </button>
                    )}
                </div>
            </div>

            {/* Image Modal */}
            {showImageModal && game.imageUrl && createPortal(
                <div 
                    className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[9999]"
                    onClick={() => setShowImageModal(false)}
                >
                    <div 
                        className="relative max-w-4xl max-h-[90vh] mx-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={game.imageUrl}
                            alt={game.title}
                            className="max-w-full max-h-full object-contain rounded-lg"
                        />
                        <button 
                            onClick={() => setShowImageModal(false)}
                            className="absolute top-4 right-4 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-colors"
                        >
                            ✕
                        </button>
                        <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg">
                            <h3 className="font-semibold">{game.title}</h3>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
});

GameCard.displayName = 'GameCard';

export default GameCard;