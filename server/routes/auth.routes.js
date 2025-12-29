const express = require('express');
const router = express.Router();
const {
    googleLogin,
    googleCallback,
    discordLogin,
    discordCallback,
    microsoftLogin,
    microsoftCallback
} = require('../controllers/auth.controller');

// Google OAuth Routes
router.get('/google', googleLogin);
router.get('/google/callback', googleCallback);

// Discord OAuth Routes
router.get('/discord', discordLogin);
router.get('/discord/callback', discordCallback);

// Microsoft OAuth Routes
router.get('/microsoft', microsoftLogin);
router.get('/microsoft/callback', microsoftCallback);

// Health check for auth service
router.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'authentication',
        timestamp: new Date().toISOString(),
        availableProviders: ['google', 'discord', 'microsoft']
    });
});

module.exports = router;
