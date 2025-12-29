import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { friendsService } from '../services/friendsService';

const Friends = () => {
    const navigate = useNavigate();
    const [friends, setFriends] = useState([]);
    const [pendingRequests, setPendingRequests] = useState([]);
    const [sentRequests, setSentRequests] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [searchLoading, setSearchLoading] = useState(false);

    useEffect(() => {
        fetchFriendsData();
    }, []);

    const fetchFriendsData = async () => {
        try {
            setLoading(true);
            const [friendsData, pendingData, sentData] = await Promise.all([
                friendsService.getFriends(),
                friendsService.getPendingRequests(),
                friendsService.getSentRequests()
            ]);
            
            setFriends(friendsData);
            setPendingRequests(pendingData);
            setSentRequests(sentData);
        } catch (error) {
            setError('Failed to load friends data');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;
        
        setSearchLoading(true);
        setError('');
        
        try {
            const results = await friendsService.searchUsers(searchQuery);
            setSearchResults(results);
        } catch (error) {
            setError('Failed to search users');
        } finally {
            setSearchLoading(false);
        }
    };

    const handleSendRequest = async (userId) => {
        try {
            await friendsService.sendFriendRequest(userId);
            setSuccess('Friend request sent!');
            setTimeout(() => setSuccess(''), 3000);
            setSearchResults(prev => prev.filter(user => user._id !== userId));
        } catch (error) {
            setError('Failed to send friend request');
        }
    };

    const handleAcceptRequest = async (requestId) => {
        try {
            await friendsService.acceptFriendRequest(requestId);
            setSuccess('Friend request accepted!');
            setTimeout(() => setSuccess(''), 3000);
            fetchFriendsData();
        } catch (error) {
            setError('Failed to accept friend request');
        }
    };

    const handleDeclineRequest = async (requestId) => {
        try {
            await friendsService.declineFriendRequest(requestId);
            setSuccess('Friend request declined');
            setTimeout(() => setSuccess(''), 3000);
            fetchFriendsData();
        } catch (error) {
            setError('Failed to decline friend request');
        }
    };

    const handleRemoveFriend = async (friendId) => {
        if (!window.confirm('Are you sure you want to remove this friend?')) {
            return;
        }

        try {
            await friendsService.removeFriend(friendId);
            setSuccess('Friend removed');
            setTimeout(() => setSuccess(''), 3000);
            fetchFriendsData();
        } catch (error) {
            setError('Failed to remove friend');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex justify-center items-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <div className="text-gray-400 text-lg">Loading friends...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">Friends</h1>
                    <p className="text-gray-300 text-lg">Manage your gaming friends and see who owns what games</p>
                </div>

                {error && (
                    <div className="bg-red-900/50 border border-red-700 text-red-200 px-6 py-4 rounded-lg mb-6">
                        <span className="font-semibold">Error:</span>
                        <span className="ml-2">{error}</span>
                    </div>
                )}

                {success && (
                    <div className="bg-green-900/50 border border-green-700 text-green-200 px-6 py-4 rounded-lg mb-6">
                        <span className="font-semibold">Success:</span>
                        <span className="ml-2">{success}</span>
                    </div>
                )}

                <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6 mb-8">
                    <h2 className="text-2xl font-bold text-white mb-4">Add Friends</h2>
                    <form onSubmit={handleSearch} className="mb-6">
                        <div className="flex gap-4">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by username or email..."
                                disabled={searchLoading}
                                className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            <button
                                type="submit"
                                disabled={searchLoading || !searchQuery.trim()}
                                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded-lg font-medium transition-colors"
                            >
                                {searchLoading ? 'Searching...' : 'Search'}
                            </button>
                        </div>
                    </form>

                    {searchResults.length > 0 && (
                        <div>
                            <h3 className="text-lg font-semibold text-white mb-4">Search Results:</h3>
                            <div className="space-y-3">
                                {searchResults.map((user) => (
                                    <div key={user._id} className="bg-gray-700 border border-gray-600 rounded-lg p-4 flex items-center justify-between">
                                        <div>
                                            <p className="text-white font-medium">
                                                {user.firstName} {user.lastName}
                                            </p>
                                            <p className="text-gray-400">{user.email}</p>
                                        </div>
                                        <button
                                            onClick={() => handleSendRequest(user._id)}
                                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                                        >
                                            Add Friend
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6">
                        <h2 className="text-2xl font-bold text-white mb-4">
                            Your Friends ({friends.length})
                        </h2>
                        {friends.length === 0 ? (
                            <div className="text-center py-8">
                                <div className="text-4xl mb-4">👥</div>
                                <p className="text-gray-400 mb-4">
                                    No friends yet. Search for users above to add friends!
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {friends.map((friend) => (
                                    <div key={friend._id} className="bg-gray-700 border border-gray-600 rounded-lg p-4 flex items-center justify-between">
                                        <div>
                                            <p className="text-white font-medium">
                                                {friend.firstName} {friend.lastName}
                                            </p>
                                            <p className="text-gray-400">@{friend.username}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => navigate(`/friend-collection/${friend._id}`, {
                                                    state: { friendName: `${friend.firstName} ${friend.lastName}` }
                                                })}
                                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                                            >
                                                View Collection
                                            </button>
                                            <button
                                                onClick={() => handleRemoveFriend(friend._id)}
                                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6">
                        <h2 className="text-2xl font-bold text-white mb-4">
                            Pending Requests ({pendingRequests.length})
                        </h2>
                        {pendingRequests.length === 0 ? (
                            <div className="text-center py-8">
                                <div className="text-4xl mb-4">📥</div>
                                <p className="text-gray-400">No pending requests</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {pendingRequests.map((request) => (
                                    <div key={request._id} className="bg-gray-700 border border-gray-600 rounded-lg p-4">
                                        <div className="flex items-center justify-between mb-3">
                                            <div>
                                                <p className="text-white font-medium">
                                                    {request.requester.firstName} {request.requester.lastName}
                                                </p>
                                                <p className="text-gray-400">@{request.requester.username}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => handleAcceptRequest(request._id)}
                                                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                                            >
                                                Accept
                                            </button>
                                            <button
                                                onClick={() => handleDeclineRequest(request._id)}
                                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                                            >
                                                Decline
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6 mt-8">
                    <h2 className="text-2xl font-bold text-white mb-4">
                        Sent Requests ({sentRequests.length})
                    </h2>
                    {sentRequests.length === 0 ? (
                        <div className="text-center py-8">
                            <div className="text-4xl mb-4">📤</div>
                            <p className="text-gray-400">No sent requests</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {sentRequests.map((request) => (
                                <div key={request._id} className="bg-gray-700 border border-gray-600 rounded-lg p-4 flex items-center justify-between">
                                    <div>
                                        <p className="text-white font-medium">
                                            {request.recipient.firstName} {request.recipient.lastName}
                                        </p>
                                        <p className="text-gray-400">@{request.recipient.username}</p>
                                    </div>
                                    <span className="px-3 py-1 bg-yellow-900/50 border border-yellow-700 text-yellow-200 rounded-lg text-sm">Pending...</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Friends;