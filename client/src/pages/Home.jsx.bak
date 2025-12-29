import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
    const { user } = useAuth();

    if (user) {
        return (
            <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        Welcome back, {user.firstName}! 🎲
                    </h1>
                    <p className="text-xl text-gray-600">
                        Ready to explore your tabletop adventures?
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <Link
                        to="/collection"
                        className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
                    >
                        <div className="text-center">
                            <div className="text-4xl mb-4">📚</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">My Codex</h3>
                            <p className="text-gray-600">Browse and manage your tabletop gaming library</p>
                        </div>
                    </Link>

                    <Link
                        to="/add-game"
                        className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
                    >
                        <div className="text-center">
                            <div className="text-4xl mb-4">➕</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">Add Adventure</h3>
                            <p className="text-gray-600">Add a new game or RPG to your codex</p>
                        </div>
                    </Link>

                    <Link
                        to="/stats"
                        className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
                    >
                        <div className="text-center">
                            <div className="text-4xl mb-4">📊</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">Statistics</h3>
                            <p className="text-gray-600">View insights about your collection</p>
                        </div>
                    </Link>
                </div>

                <div className="mt-16 text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-8">Quick Actions</h2>
                    <div className="flex justify-center space-x-4">
                        <Link
                            to="/collection?status=Wishlist"
                            className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full hover:bg-blue-200 transition-colors"
                        >
                            View Wishlist
                        </Link>
                        <Link
                            to="/collection?sortBy=timesPlayed&sortOrder=desc"
                            className="bg-green-100 text-green-800 px-4 py-2 rounded-full hover:bg-green-200 transition-colors"
                        >
                            Most Played
                        </Link>
                        <Link
                            to="/collection?sortBy=rating&sortOrder=desc"
                            className="bg-purple-100 text-purple-800 px-4 py-2 rounded-full hover:bg-purple-200 transition-colors"
                        >
                            Highest Rated
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
            <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h1 className="text-6xl font-bold text-gray-900 mb-4">
                        🎲 Adventure Book
                    </h1>
                    <p className="text-2xl text-gray-600 mb-8">
                        Your ultimate companion for tabletop RPGs and board games
                    </p>
                    
                    <div className="mb-12">
                        <Link
                            to="/register"
                            className="bg-blue-600 hover:bg-blue-700 text-white text-lg px-8 py-3 rounded-lg mr-4"
                        >
                            Get Started
                        </Link>
                        <Link
                            to="/login"
                            className="bg-white hover:bg-gray-50 text-blue-600 text-lg px-8 py-3 rounded-lg border border-blue-600"
                        >
                            Sign In
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <div className="text-4xl mb-4">📚</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">Organize Your Adventures</h3>
                            <p className="text-gray-600">Keep track of all your RPGs and board games with detailed information, character sheets, and campaign notes.</p>
                        </div>
                        
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <div className="text-4xl mb-4">📊</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">Track Your Journey</h3>
                            <p className="text-gray-600">Monitor your gaming sessions with detailed statistics about campaigns, playtime, and memorable moments.</p>
                        </div>
                        
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <div className="text-4xl mb-4">🎯</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">Plan Future Quests</h3>
                            <p className="text-gray-600">Keep track of games and supplements you want to explore in your next tabletop adventures.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;