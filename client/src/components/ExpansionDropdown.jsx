import { useState, useRef, memo } from 'react';
import { createPortal } from 'react-dom';
import ExpansionManager from './ExpansionManager';

const ExpansionDropdown = ({ game, onGameUpdate, className = '' }) => {
    const [showDropdown, setShowDropdown] = useState(false);
    const buttonRef = useRef(null);

    if (!game?.expansions || game.expansions.length === 0) {
        return null;
    }

    const ownedExpansions = game.expansions.filter(expansion => expansion.owned);
    const totalExpansions = game.expansions.length;
    const loanedExpansionsCount = ownedExpansions.filter(expansion => expansion.loanedTo).length;

    const toggleDropdown = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setShowDropdown(!showDropdown);
    };

    const closeDropdown = () => {
        setShowDropdown(false);
    };

    return (
        <div className="relative">
            <button
                ref={buttonRef}
                onClick={toggleDropdown}
                className="bg-purple-600/90 hover:bg-purple-600 text-white text-xs font-medium px-2 py-1 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg flex items-center gap-1"
                title={`${totalExpansions} expansion${totalExpansions !== 1 ? 's' : ''}${loanedExpansionsCount > 0 ? ` (${loanedExpansionsCount} on loan)` : ''}`}
            >
                <span className="text-xs">🧩</span>
                <span className="text-xs">({totalExpansions}) expansion{totalExpansions !== 1 ? 's' : ''}</span>
                {loanedExpansionsCount > 0 && (
                    <span className="text-xs bg-orange-500 px-1 rounded">({loanedExpansionsCount} on loan)</span>
                )}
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
                                <span>🧩</span>
                                Expansions for "{game.title}"
                            </h3>
                            <button 
                                onClick={closeDropdown}
                                className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-gray-700 rounded-lg"
                            >
                                ✕
                            </button>
                        </div>
                        
                        <div className="p-4 overflow-y-auto max-h-[calc(80vh-80px)]">
                            <ExpansionManager
                                game={game}
                                onGameUpdate={onGameUpdate}
                            />
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

export default memo(ExpansionDropdown);