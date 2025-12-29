const User = require('../models/user.model')
const BoardGame = require('../models/boardgame.model')

// Get all users with pagination and search
module.exports.getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 50
    const search = req.query.search || ''
    const skip = (page - 1) * limit

    const searchQuery = search ? {
      $or: [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } }
      ]
    } : {}

    const users = await User.find(searchQuery)
      .select('-password')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })

    const totalUsers = await User.countDocuments(searchQuery)

    res.json({
      users,
      totalUsers,
      currentPage: page,
      totalPages: Math.ceil(totalUsers / limit)
    })
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users', error: err.message })
  }
}

// Get all board games
module.exports.getAllGames = async (req, res) => {
  try {
    const games = await BoardGame.find()
      .populate('createdBy', 'username email')
      .sort({ createdAt: -1 })
      .limit(100)

    res.json(games)
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch games', error: err.message })
  }
}

// Get statistics (removed sessions - not applicable to Adventure Book)
// Sessions functionality can be added later if needed

// Delete user by ID
module.exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params

    // Prevent admin from deleting themselves
    if (id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' })
    }

    const user = await User.findByIdAndDelete(id)

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json({
      message: 'User deleted successfully',
      deletedUser: {
        id: user._id,
        username: user.username,
        email: user.email
      }
    })
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete user', error: err.message })
  }
}

// Update user role
module.exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params
    const { role } = req.body

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Must be "user" or "admin"' })
    }

    // Prevent admin from demoting themselves
    if (id === req.user._id.toString() && role !== 'admin') {
      return res.status(400).json({ message: 'Cannot change your own role' })
    }

    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    ).select('-password')

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json({
      message: 'User role updated successfully',
      user
    })
  } catch (err) {
    res.status(500).json({ message: 'Failed to update user role', error: err.message })
  }
}

// Get system statistics
module.exports.getSystemStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments()
    const totalGames = await BoardGame.countDocuments()
    const adminUsers = await User.countDocuments({ role: 'admin' })

    res.json({
      totalUsers,
      totalGames,
      adminUsers
    })
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch system stats', error: err.message })
  }
}
