const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const DiscordStrategy = require('passport-discord').Strategy;
const MicrosoftStrategy = require('passport-microsoft').Strategy;
const User = require('../models/user.model');

// Environment variables for OAuth configuration
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const MICROSOFT_CLIENT_ID = process.env.MICROSOFT_CLIENT_ID;
const MICROSOFT_CLIENT_SECRET = process.env.MICROSOFT_CLIENT_SECRET;
const SERVER_URL = process.env.SERVER_URL || 'http://localhost:8002';

// Helper function to find or create OAuth user
const findOrCreateOAuthUser = async (provider, profile) => {
    try {
        // Check if user exists with this OAuth provider
        let user = await User.findOne({
            [`oauth.${provider}.id`]: profile.id
        });

        if (user) {
            // Update last login
            user.lastLoginAt = new Date();
            await user.save();
            return user;
        }

        // Check if user exists with this email
        user = await User.findOne({ email: profile.email });

        if (user) {
            // Link OAuth account to existing user
            if (!user.oauth) user.oauth = {};
            user.oauth[provider] = { id: profile.id, profile: profile.fullProfile };
            user.lastLoginAt = new Date();
            await user.save();
            return user;
        }

        // Create new user
        const newUser = new User({
            email: profile.email,
            username: profile.email.split('@')[0], // Generate username from email
            firstName: profile.given_name || '',
            lastName: profile.family_name || '',
            profilePicture: profile.picture,
            oauth: {
                [provider]: {
                    id: profile.id,
                    profile: profile.fullProfile
                }
            },
            lastLoginAt: new Date()
        });

        await newUser.save();
        return newUser;
    } catch (error) {
        console.error(`Error in findOrCreateOAuthUser (${provider}):`, error);
        throw error;
    }
};

// Configure Google OAuth Strategy
if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET &&
    GOOGLE_CLIENT_ID !== 'placeholder-client-id' &&
    GOOGLE_CLIENT_SECRET !== 'placeholder-client-secret') {

    passport.use(new GoogleStrategy({
        clientID: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        callbackURL: `${SERVER_URL}/api/auth/google/callback`,
        scope: ['profile', 'email']
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            const normalizedProfile = {
                id: profile.id,
                email: profile.emails?.[0]?.value,
                given_name: profile.name?.givenName,
                family_name: profile.name?.familyName,
                picture: profile.photos?.[0]?.value,
                fullProfile: profile._json
            };

            if (!normalizedProfile.email) {
                return done(new Error('Email not provided by Google'), null);
            }

            const user = await findOrCreateOAuthUser('google', normalizedProfile);
            return done(null, user);
        } catch (error) {
            console.error('Google OAuth Error:', error);
            return done(error, null);
        }
    }));
} else {
    console.warn('⚠️  Google OAuth not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env file');
}

// Configure Discord OAuth Strategy
if (DISCORD_CLIENT_ID && DISCORD_CLIENT_SECRET &&
    DISCORD_CLIENT_ID !== 'placeholder-client-id' &&
    DISCORD_CLIENT_SECRET !== 'placeholder-client-secret') {

    passport.use(new DiscordStrategy({
        clientID: DISCORD_CLIENT_ID,
        clientSecret: DISCORD_CLIENT_SECRET,
        callbackURL: `${SERVER_URL}/api/auth/discord/callback`,
        scope: ['identify', 'email']
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            const normalizedProfile = {
                id: profile.id,
                email: profile.email,
                given_name: profile.username,
                family_name: '',
                picture: profile.avatar ? `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.png` : null,
                fullProfile: profile
            };

            if (!normalizedProfile.email) {
                return done(new Error('Email not provided by Discord'), null);
            }

            const user = await findOrCreateOAuthUser('discord', normalizedProfile);
            return done(null, user);
        } catch (error) {
            console.error('Discord OAuth Error:', error);
            return done(error, null);
        }
    }));
} else {
    console.warn('⚠️  Discord OAuth not configured. Please set DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET in .env file');
}

// Configure Microsoft OAuth Strategy
if (MICROSOFT_CLIENT_ID && MICROSOFT_CLIENT_SECRET &&
    MICROSOFT_CLIENT_ID !== 'placeholder-client-id' &&
    MICROSOFT_CLIENT_SECRET !== 'placeholder-client-secret') {

    passport.use(new MicrosoftStrategy({
        clientID: MICROSOFT_CLIENT_ID,
        clientSecret: MICROSOFT_CLIENT_SECRET,
        callbackURL: `${SERVER_URL}/api/auth/microsoft/callback`,
        scope: ['user.read']
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            const normalizedProfile = {
                id: profile.id,
                email: profile.emails?.[0]?.value || profile._json?.mail || profile._json?.userPrincipalName,
                given_name: profile.name?.givenName,
                family_name: profile.name?.familyName,
                picture: profile._json?.picture,
                fullProfile: profile._json
            };

            if (!normalizedProfile.email) {
                return done(new Error('Email not provided by Microsoft'), null);
            }

            const user = await findOrCreateOAuthUser('microsoft', normalizedProfile);
            return done(null, user);
        } catch (error) {
            console.error('Microsoft OAuth Error:', error);
            return done(error, null);
        }
    }));
} else {
    console.warn('⚠️  Microsoft OAuth not configured. Please set MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET in .env file');
}

// Serialize user for session
passport.serializeUser((user, done) => {
    done(null, user._id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (error) {
        done(error, null);
    }
});

module.exports = passport;
