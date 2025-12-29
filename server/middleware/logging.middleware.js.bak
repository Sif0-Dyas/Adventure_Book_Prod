const logger = require('../config/logger.config');

/**
 * Request logging middleware
 * Logs all incoming requests with relevant details
 */
const requestLogger = (req, res, next) => {
    const startTime = Date.now();

    // Log the incoming request
    logger.info('Incoming request', {
        method: req.method,
        url: req.url,
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.get('user-agent'),
        userId: req.user?.userId
    });

    // Log response when finished
    res.on('finish', () => {
        const duration = Date.now() - startTime;
        const logLevel = res.statusCode >= 400 ? 'warn' : 'info';

        logger[logLevel]('Request completed', {
            method: req.method,
            url: req.url,
            statusCode: res.statusCode,
            duration: `${duration}ms`,
            userId: req.user?.userId
        });
    });

    next();
};

/**
 * Error logging middleware
 * Logs all errors with full context
 */
const errorLogger = (err, req, res, next) => {
    logger.error('Request error', {
        message: err.message,
        stack: err.stack,
        method: req.method,
        url: req.url,
        statusCode: err.status || 500,
        userId: req.user?.userId,
        ip: req.ip || req.connection.remoteAddress
    });

    next(err);
};

/**
 * Security event logger
 * Logs security-related events (failed logins, rate limiting, etc.)
 */
const logSecurityEvent = (eventType, req, additionalInfo = {}) => {
    logger.warn('Security event', {
        event: eventType,
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.get('user-agent'),
        url: req.url,
        method: req.method,
        userId: req.user?.userId,
        ...additionalInfo,
        timestamp: new Date().toISOString()
    });
};

module.exports = {
    requestLogger,
    errorLogger,
    logSecurityEvent
};
