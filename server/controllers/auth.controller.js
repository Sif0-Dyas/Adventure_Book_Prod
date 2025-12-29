const axios = require('axios');
const crypto = require('crypto');
const User = require('../models/user.model');
const { generateToken } = require('../utils/jwt');
const { asyncHandler, AppError } = require('../middleware/asyncHandler.middleware');
const logger = require('../config/logger.config');

const SERVER_URL = process.env.SERVER_URL || 'http://localhost:8002';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3001';

// Store for OAuth state parameters (in production, use Redis or similar)
const oauthStates = new Map();

// Clean up old states every 10 minutes
setInterval(() => {
    const now = Date.now();
    for (const [key, value] of oauthStates.entries()) {
        if (now - value.timestamp > 600000) { // 10 minutes
            oauthStates.delete(key);
        }
    }
}, 600000);

// Helper function to generate OAuth state parameter
const generateOAuthState = () => {
    return crypto.randomBytes(32).toString('hex');
};

// Helper function to set secure auth cookie
const setAuthCookie = (res, token) => {
    const isProduction = process.env.NODE_ENV === 'production';
    res.cookie('auth_token', token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'strict' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/'
    });
};

// Helper function to find or create OAuth user
const findOrCreateOAuthUser = async (provider, profile) => {
    try {
        // Check if user exists with this OAuth provider
        let user = await User.findOne({
            [`oauth.${provider}.id`]: profile.id
        });

        if (user) {
            logger.info(`Existing ${provider} user logged in`, { userId: user._id });
            return user;
        }

        // Check if user exists with this email
        user = await User.findOne({ email: profile.email });

        if (user) {
            // Link OAuth account to existing user
            if (!user.oauth) user.oauth = {};
            user.oauth[provider] = { id: profile.id, profile: profile.fullProfile };
            await user.save();
            logger.info(`Linked ${provider} to existing user`, { userId: user._id });
            return user;
        }

        // Generate unique username from email
        let username = profile.email.split('@')[0];

        // Remove spaces and special characters that might cause issues
        username = username.replace(/[\s]/g, '_');

        // Ensure it starts with a letter or number
        if (!/^[a-zA-Z0-9]/.test(username)) {
            username = 'user' + username;
        }

        // Truncate if too long
        if (username.length > 15) {
            username = username.substring(0, 15);
        }

        // Check if username exists and add number if needed
        let usernameExists = await User.findOne({ username });
        let counter = 1;
        const originalUsername = username;

        while (usernameExists) {
            username = `${originalUsername}${counter}`;
            usernameExists = await User.findOne({ username });
            counter++;
        }

        // Create new user
        const newUser = new User({
            email: profile.email,
            username: username,
            firstName: profile.given_name || profile.email.split('@')[0],
            lastName: profile.family_name || '',
            profilePicture: profile.picture || '',
            oauth: {
                [provider]: {
                    id: profile.id,
                    profile: profile.fullProfile
                }
            }
        });

        await newUser.save();
        logger.info(`New ${provider} user created`, { userId: newUser._id, username: username });
        return newUser;
    } catch (error) {
        logger.error(`Error in findOrCreateOAuthUser (${provider}):`, error);
        throw error;
    }
};

// ==================== GOOGLE OAUTH ====================

const googleLogin = asyncHandler(async (req, res) => {
    if (!process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID === 'placeholder-client-id') {
        throw new AppError('Google OAuth not configured', 501);
    }

    // Generate state parameter for CSRF protection
    const state = generateOAuthState();
    oauthStates.set(state, { timestamp: Date.now(), provider: 'google' });

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
        `client_id=${process.env.GOOGLE_CLIENT_ID}` +
        `&redirect_uri=${encodeURIComponent(`${SERVER_URL}/api/auth/google/callback`)}` +
        `&response_type=code` +
        `&scope=${encodeURIComponent('openid email profile')}` +
        `&state=${state}` +
        `&access_type=offline` +
        `&prompt=consent`;

    res.redirect(authUrl);
});

const googleCallback = asyncHandler(async (req, res) => {
    const { code, state } = req.query;

    // Verify state parameter to prevent CSRF
    if (!state || !oauthStates.has(state)) {
        logger.warn('Invalid or missing OAuth state parameter');
        return res.redirect(`${CLIENT_URL}/login?error=invalid_state`);
    }

    // Delete state after use
    oauthStates.delete(state);

    if (!code) {
        return res.redirect(`${CLIENT_URL}/login?error=oauth_failed`);
    }

    try {
        // Exchange code for tokens
        const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
            code,
            client_id: process.env.GOOGLE_CLIENT_ID,
            client_secret: process.env.GOOGLE_CLIENT_SECRET,
            redirect_uri: `${SERVER_URL}/api/auth/google/callback`,
            grant_type: 'authorization_code'
        });

        const { access_token } = tokenResponse.data;

        // Get user info
        const userResponse = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
            headers: { Authorization: `Bearer ${access_token}` }
        });

        const googleUser = userResponse.data;

        // Verify email exists
        if (!googleUser.email) {
            logger.warn('Google OAuth: No email provided');
            return res.redirect(`${CLIENT_URL}/login?error=no_email`);
        }

        const normalizedProfile = {
            id: googleUser.id,
            email: googleUser.email,
            given_name: googleUser.given_name,
            family_name: googleUser.family_name,
            picture: googleUser.picture,
            fullProfile: googleUser
        };

        const user = await findOrCreateOAuthUser('google', normalizedProfile);
        const token = generateToken({ id: user._id, username: user.username });

        // Set secure HTTP-only cookie instead of URL parameter
        setAuthCookie(res, token);
        res.redirect(`${CLIENT_URL}/login?success=true`);
    } catch (error) {
        logger.error('Google OAuth callback error:', error);
        return res.redirect(`${CLIENT_URL}/login?error=oauth_failed`);
    }
});

// ==================== DISCORD OAUTH ====================

const discordLogin = asyncHandler(async (req, res) => {
    if (!process.env.DISCORD_CLIENT_ID || process.env.DISCORD_CLIENT_ID === 'placeholder-client-id') {
        throw new AppError('Discord OAuth not configured', 501);
    }

    // Generate state parameter for CSRF protection
    const state = generateOAuthState();
    oauthStates.set(state, { timestamp: Date.now(), provider: 'discord' });

    const authUrl = `https://discord.com/api/oauth2/authorize?` +
        `client_id=${process.env.DISCORD_CLIENT_ID}` +
        `&redirect_uri=${encodeURIComponent(`${SERVER_URL}/api/auth/discord/callback`)}` +
        `&response_type=code` +
        `&scope=${encodeURIComponent('identify email')}` +
        `&state=${state}`;

    res.redirect(authUrl);
});

const discordCallback = asyncHandler(async (req, res) => {
    const { code, state } = req.query;

    // Verify state parameter to prevent CSRF
    if (!state || !oauthStates.has(state)) {
        logger.warn('Invalid or missing OAuth state parameter');
        return res.redirect(`${CLIENT_URL}/login?error=invalid_state`);
    }

    // Delete state after use
    oauthStates.delete(state);

    if (!code) {
        return res.redirect(`${CLIENT_URL}/login?error=oauth_failed`);
    }

    try {
        // Exchange code for tokens
        const tokenResponse = await axios.post('https://discord.com/api/oauth2/token',
            new URLSearchParams({
                client_id: process.env.DISCORD_CLIENT_ID,
                client_secret: process.env.DISCORD_CLIENT_SECRET,
                grant_type: 'authorization_code',
                code,
                redirect_uri: `${SERVER_URL}/api/auth/discord/callback`
            }),
            {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            }
        );

        const { access_token } = tokenResponse.data;

        // Get user info
        const userResponse = await axios.get('https://discord.com/api/users/@me', {
            headers: { Authorization: `Bearer ${access_token}` }
        });

        const discordUser = userResponse.data;

        // Verify email exists
        if (!discordUser.email) {
            logger.warn('Discord OAuth: No email provided');
            return res.redirect(`${CLIENT_URL}/login?error=no_email`);
        }

        const normalizedProfile = {
            id: discordUser.id,
            email: discordUser.email,
            given_name: discordUser.username,
            family_name: '',
            picture: discordUser.avatar ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png` : null,
            fullProfile: discordUser
        };

        const user = await findOrCreateOAuthUser('discord', normalizedProfile);
        const token = generateToken({ id: user._id, username: user.username });

        // Set secure HTTP-only cookie instead of URL parameter
        setAuthCookie(res, token);
        res.redirect(`${CLIENT_URL}/login?success=true`);
    } catch (error) {
        logger.error('Discord OAuth callback error:', error);
        return res.redirect(`${CLIENT_URL}/login?error=oauth_failed`);
    }
});

// ==================== MICROSOFT OAUTH ====================

const microsoftLogin = asyncHandler(async (req, res) => {
    if (!process.env.MICROSOFT_CLIENT_ID || process.env.MICROSOFT_CLIENT_ID === 'placeholder-client-id') {
        throw new AppError('Microsoft OAuth not configured', 501);
    }

    // Generate state parameter for CSRF protection
    const state = generateOAuthState();
    oauthStates.set(state, { timestamp: Date.now(), provider: 'microsoft' });

    const authUrl = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?` +
        `client_id=${process.env.MICROSOFT_CLIENT_ID}` +
        `&response_type=code` +
        `&redirect_uri=${encodeURIComponent(`${SERVER_URL}/api/auth/microsoft/callback`)}` +
        `&scope=${encodeURIComponent('openid email profile User.Read')}` +
        `&state=${state}` +
        `&response_mode=query`;

    res.redirect(authUrl);
});

const microsoftCallback = asyncHandler(async (req, res) => {
    const { code, state } = req.query;

    // Verify state parameter to prevent CSRF
    if (!state || !oauthStates.has(state)) {
        logger.warn('Invalid or missing OAuth state parameter');
        return res.redirect(`${CLIENT_URL}/login?error=invalid_state`);
    }

    // Delete state after use
    oauthStates.delete(state);

    if (!code) {
        return res.redirect(`${CLIENT_URL}/login?error=oauth_failed`);
    }

    try {
        // Exchange code for tokens
        const tokenResponse = await axios.post('https://login.microsoftonline.com/common/oauth2/v2.0/token',
            new URLSearchParams({
                client_id: process.env.MICROSOFT_CLIENT_ID,
                client_secret: process.env.MICROSOFT_CLIENT_SECRET,
                code,
                redirect_uri: `${SERVER_URL}/api/auth/microsoft/callback`,
                grant_type: 'authorization_code'
            }),
            {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            }
        );

        const { access_token } = tokenResponse.data;

        // Get user info
        const userResponse = await axios.get('https://graph.microsoft.com/v1.0/me', {
            headers: { Authorization: `Bearer ${access_token}` }
        });

        const msUser = userResponse.data;

        // Verify email exists
        const email = msUser.mail || msUser.userPrincipalName;
        if (!email) {
            logger.warn('Microsoft OAuth: No email provided');
            return res.redirect(`${CLIENT_URL}/login?error=no_email`);
        }

        const normalizedProfile = {
            id: msUser.id,
            email: email,
            given_name: msUser.givenName,
            family_name: msUser.surname,
            picture: null, // Microsoft Graph photo requires additional API call
            fullProfile: msUser
        };

        const user = await findOrCreateOAuthUser('microsoft', normalizedProfile);
        const token = generateToken({ id: user._id, username: user.username });

        // Set secure HTTP-only cookie instead of URL parameter
        setAuthCookie(res, token);
        res.redirect(`${CLIENT_URL}/login?success=true`);
    } catch (error) {
        logger.error('Microsoft OAuth callback error:', error);
        return res.redirect(`${CLIENT_URL}/login?error=oauth_failed`);
    }
});

module.exports = {
    googleLogin,
    googleCallback,
    discordLogin,
    discordCallback,
    microsoftLogin,
    microsoftCallback
};
