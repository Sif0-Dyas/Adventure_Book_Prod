const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const logger = require('../config/logger.config');

// Generate secure secret if not provided
const secret = process.env.JWT_SECRET || (() => {
    logger.warn('⚠️  JWT_SECRET not set! Using randomly generated secret (tokens will not persist across restarts)');
    return crypto.randomBytes(64).toString('hex');
})();

const generateToken = (payload) => {
    if (!payload || typeof payload !== 'object') {
        throw new Error('Invalid payload for JWT token generation');
    }
    
    return jwt.sign(payload, secret, { 
        expiresIn: '7d',
        issuer: 'adventure-book',
        audience: 'adventure-book-client'
    });
};

const verifyToken = (token) => {
    if (!token || typeof token !== 'string') {
        throw new Error('Invalid token provided');
    }
    
    return jwt.verify(token, secret, {
        issuer: 'adventure-book',
        audience: 'adventure-book-client'
    });
};

module.exports = {
    generateToken,
    verifyToken
};