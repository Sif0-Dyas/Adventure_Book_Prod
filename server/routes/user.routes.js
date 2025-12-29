const express = require('express');
const router = express.Router();
const { register, login, getProfile, updateProfile, changePassword } = require('../controllers/user.controller.refactored');
const { authenticate } = require('../middleware/auth.middleware');
const { enhancedCSRFProtection } = require('../middleware/csrf.middleware');
const {
    validateRegistration,
    validateLogin,
    validateProfileUpdate,
    handleValidationErrors
} = require('../middleware/validation.middleware');

// State-changing routes require CSRF protection
router.post('/register', enhancedCSRFProtection, validateRegistration, handleValidationErrors, register);
router.post('/login', enhancedCSRFProtection, validateLogin, handleValidationErrors, login);
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, enhancedCSRFProtection, validateProfileUpdate, handleValidationErrors, updateProfile);
router.put('/password', authenticate, enhancedCSRFProtection, changePassword);

module.exports = router;