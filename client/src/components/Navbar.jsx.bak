import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { friendsService } from '../services/friendsService';
import { NAV_STYLES, BUTTON_STYLES } from '../constants/styleConstants';

const Navbar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

    useEffect(() => {
        const fetchPendingRequests = async () => {
            if (user) {
                try {
                    const requests = await friendsService.getPendingRequests();
                    setPendingRequestsCount(requests?.length || 0);
                } catch (error) {
                    console.error('Error fetching pending requests:', error);
                }
            }
        };

        fetchPendingRequests();

        // Poll every 30 seconds to update the count
        const interval = setInterval(fetchPendingRequests, 30000);

        return () => clearInterval(interval);
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => {
        return location.pathname === path;
    };

    const getLinkClassName = (path, isMobile = false) => {
        const isCurrentActive = isActive(path) || (path === '/collection' && isActive('/'));
        if (isMobile) {
            return isCurrentActive ? NAV_STYLES.MOBILE_LINK_ACTIVE : NAV_STYLES.MOBILE_LINK_INACTIVE;
        }
        return isCurrentActive ? NAV_STYLES.LINK_ACTIVE : NAV_STYLES.LINK_INACTIVE;
    };

    return (
        <nav className="bg-gray-800/90 backdrop-blur-md border-b border-gray-700 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <div className="flex items-center space-x-8">
                        <Link 
                            to="/" 
                            className="flex items-center space-x-2 text-xl font-bold text-white hover:text-blue-400 transition-colors"
                        >
                            <span className="text-2xl">🎲</span>
                            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                                Adventure Book
                            </span>
                        </Link>
                        
                        {user && (
                            <div className="hidden md:flex items-center space-x-6">
                                <Link 
                                    to="/collection"
                                    className={getLinkClassName('/collection')}
                                >
                                    📚 My Codex
                                </Link>
                                <Link 
                                    to="/game-search"
                                    className={getLinkClassName('/game-search')}
                                >
                                    🔍 Discover
                                </Link>
                                <Link
                                    to="/friends"
                                    className={`${getLinkClassName('/friends')} relative`}
                                >
                                    👥 Friends
                                    {pendingRequestsCount > 0 && (
                                        <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                                            {pendingRequestsCount}
                                        </span>
                                    )}
                                </Link>
                                <Link 
                                    to="/stats"
                                    className={getLinkClassName('/stats')}
                                >
                                    📊 Stats
                                </Link>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center space-x-4">
                        {user ? (
                            <div className="flex items-center space-x-4">
                                <span className="text-gray-300 text-sm hidden sm:block">
                                    Welcome, <span className="text-white font-medium">{user.firstName}</span>
                                </span>
                                <Link 
                                    to="/settings"
                                    className={getLinkClassName('/settings')}
                                >
                                    ⚙️ Settings
                                </Link>
                                <button 
                                    onClick={handleLogout}
                                    className={`${BUTTON_STYLES.SECONDARY} text-sm`}
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-3">
                                <Link 
                                    to="/login"
                                    className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                                >
                                    Login
                                </Link>
                                <Link 
                                    to="/register"
                                    className={`${BUTTON_STYLES.PRIMARY} text-sm`}
                                >
                                    Register
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
                
                {/* Mobile menu */}
                {user && (
                    <div className="md:hidden pb-3 pt-2 border-t border-gray-700">
                        <div className="flex flex-wrap gap-2">
                            <Link 
                                to="/collection"
                                className={getLinkClassName('/collection', true)}
                            >
                                📚 My Codex
                            </Link>
                            <Link 
                                to="/game-search"
                                className={getLinkClassName('/game-search', true)}
                            >
                                🔍 Discover
                            </Link>
                            <Link
                                to="/friends"
                                className={`${getLinkClassName('/friends', true)} relative`}
                            >
                                👥 Friends
                                {pendingRequestsCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                                        {pendingRequestsCount}
                                    </span>
                                )}
                            </Link>
                            <Link 
                                to="/stats"
                                className={getLinkClassName('/stats', true)}
                            >
                                📊 Stats
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;