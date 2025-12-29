const crypto = require('crypto');

// CSRF token generator
const generateCSRFToken = () => {
    return crypto.randomBytes(32).toString('hex');
};

// CSRF protection middleware for API endpoints
const csrfProtection = (req, res, next) => {
    // Skip CSRF for GET, HEAD, OPTIONS requests
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return next();
    }
    
    // For API endpoints, verify CSRF token from header
    const csrfToken = req.headers['x-csrf-token'];
    const sessionToken = req.headers['x-session-token'];
    
    if (!csrfToken || !sessionToken) {
        return res.status(403).json({
            message: 'CSRF token required',
            error: 'Missing CSRF or session token'
        });
    }
    
    // Simple CSRF validation - in production, use more sophisticated validation
    // This checks that the token is properly formatted and not empty
    if (typeof csrfToken !== 'string' || csrfToken.length < 32) {
        return res.status(403).json({
            message: 'Invalid CSRF token',
            error: 'CSRF token format invalid'
        });
    }
    
    next();
};

// Generate CSRF token endpoint
const getCSRFToken = (req, res) => {
    const csrfToken = generateCSRFToken();
    const sessionToken = generateCSRFToken();
    
    res.json({
        csrfToken,
        sessionToken,
        expires: Date.now() + (15 * 60 * 1000) // 15 minutes
    });
};

// Enhanced CSRF protection with SameSite cookies for web clients
const enhancedCSRFProtection = (req, res, next) => {
    // Skip for safe methods
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return next();
    }
    
    // Check for double submit cookie pattern
    const csrfCookie = req.cookies?.['csrf-token'];
    const csrfHeader = req.headers['x-csrf-token'];
    
    if (csrfCookie && csrfHeader) {
        if (csrfCookie !== csrfHeader) {
            return res.status(403).json({
                message: 'CSRF token mismatch',
                error: 'Cookie and header tokens do not match'
            });
        }
        return next();
    }
    
    // Fallback to header-based validation for API clients
    return csrfProtection(req, res, next);
};

module.exports = {
    csrfProtection,
    enhancedCSRFProtection,
    getCSRFToken,
    generateCSRFToken
};