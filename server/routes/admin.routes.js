const router = require('express').Router()
const adminController = require('../controllers/admin.controller')
const { authenticate } = require('../middleware/auth.middleware')
const { isAdmin } = require('../middleware/admin.middleware')

// All admin routes require authentication AND admin role
router.get('/users', authenticate, isAdmin, adminController.getAllUsers)
router.get('/games', authenticate, isAdmin, adminController.getAllGames)
router.delete('/users/:id', authenticate, isAdmin, adminController.deleteUser)
router.put('/users/:id/role', authenticate, isAdmin, adminController.updateUserRole)
router.get('/stats', authenticate, isAdmin, adminController.getSystemStats)

module.exports = router
