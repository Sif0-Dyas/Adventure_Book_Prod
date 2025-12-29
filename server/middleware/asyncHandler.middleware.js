/**
 * Async Error Handler Middleware
 * Wraps async route handlers to catch errors and pass them to error handling middleware
 * Eliminates the need for try-catch blocks in every controller function
 *
 * Security Features:
 * - Sanitizes error messages to prevent sensitive data leakage
 * - Environment-specific error responses
 * - Structured error logging
 */

const logger = require('../config/logger.config');

/**
 * Wraps an async function and catches any errors
 * @param {Function} fn - Async function to wrap
 * @returns {Function} Express middleware function
 */
const asyncHandler = (fn) => {
    return (req, res, next) => {
        try {
            Promise.resolve(fn(req, res, next)).catch(next);
        } catch (error) {
            next(error);
        }
    };
};

/**
 * Custom Application Error class for better error handling
 */
class AppError extends Error {
    constructor(message, statusCode = 500, details = null) {
        super(message);
        this.statusCode = statusCode;
        this.details = details;
        this.isOperational = true; // Distinguish operational errors from programming errors
        Error.captureStackTrace(this, this.constructor);
    }
}

/**
 * Sanitize error message to remove sensitive information
 * @param {string} message - Original error message
 * @returns {string} Sanitized error message
 */
const sanitizeErrorMessage = (message) => {
    if (!message) return 'An error occurred';

    // Remove MongoDB connection strings (do this first, before file paths)
    message = message.replace(/mongodb(\+srv)?:\/\/[^\s]+/g, 'mongodb://[REDACTED]');

    // Remove potential credentials (user:pass patterns) but keep the @
    message = message.replace(/(\w+):([^\s@]+)@/g, '[CREDENTIALS]@');

    // Remove IP addresses
    message = message.replace(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g, '[IP]');

    // Remove potential API keys or tokens (32+ character hex strings)
    message = message.replace(/\b[a-f0-9]{32,}\b/gi, '[TOKEN]');

    // Remove email addresses
    message = message.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[EMAIL]');

    // Remove file paths - be more specific to avoid matching URLs
    // Only match paths that start with / or drive letter, not protocol URLs
    message = message.replace(/(?<!:)\/[\w\-./]+/g, '[PATH]');
    message = message.replace(/[A-Z]:\\[\w\-\\]+/g, '[PATH]');

    // Remove potential environment variable values
    message = message.replace(/process\.env\.\w+/g, '[ENV_VAR]');

    return message;
};

/**
 * Sanitize error details object
 * @param {any} details - Error details
 * @returns {any} Sanitized details
 */
const sanitizeErrorDetails = (details) => {
    if (!details) return null;

    // If it's a string, sanitize it
    if (typeof details === 'string') {
        return sanitizeErrorMessage(details);
    }

    // If it's an array, sanitize each element
    if (Array.isArray(details)) {
        return details.map(d => typeof d === 'string' ? sanitizeErrorMessage(d) : d);
    }

    // If it's an object, sanitize values
    if (typeof details === 'object') {
        const sanitized = {};
        for (const [key, value] of Object.entries(details)) {
            // Don't include sensitive keys
            if (['password', 'token', 'secret', 'apiKey', 'sessionId'].includes(key)) {
                sanitized[key] = '[REDACTED]';
            } else if (typeof value === 'string') {
                sanitized[key] = sanitizeErrorMessage(value);
            } else {
                sanitized[key] = value;
            }
        }
        return sanitized;
    }

    return details;
};

/**
 * Get user-friendly error message based on error type
 * @param {Error} err - Error object
 * @returns {string} User-friendly message
 */
const getUserFriendlyMessage = (err) => {
    // Map technical errors to user-friendly messages
    const errorMessages = {
        'ValidationError': 'Please check your input and try again',
        'CastError': 'Invalid data format provided',
        'JsonWebTokenError': 'Authentication failed',
        'TokenExpiredError': 'Your session has expired',
        'MongoError': 'Database operation failed',
        'MongoServerError': 'Database operation failed',
        'SyntaxError': 'Invalid request format'
    };

    return errorMessages[err.name] || err.message;
};

/**
 * Centralized error handler middleware
 * Handles all errors thrown in the application with security-focused sanitization
 */
const globalErrorHandler = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    const isDevelopment = process.env.NODE_ENV !== 'production';
    const isTest = process.env.NODE_ENV === 'test';

    // Log error details (always log full details internally)
    if (err.statusCode >= 500) {
        logger.error('Server error', {
            message: err.message,
            stack: err.stack,
            url: req.url,
            method: req.method,
            userId: req.user?._id,
            name: err.name,
            code: err.code
        });
    } else if (!isTest) {
        logger.warn('Client error', {
            message: err.message,
            statusCode: err.statusCode,
            url: req.url,
            method: req.method,
            userId: req.user?._id
        });
    }

    // Handle specific error types
    if (err.name === 'ValidationError') {
        err.statusCode = 400;
        err.message = isDevelopment ? 'Validation Error' : getUserFriendlyMessage(err);
        err.details = Object.values(err.errors).map(e => e.message);
    }

    if (err.name === 'CastError') {
        err.statusCode = 400;
        err.message = isDevelopment ? `Invalid ${err.path}: ${err.value}` : getUserFriendlyMessage(err);
    }

    // MongoDB duplicate key error (code 11000)
    if (err.code === 11000) {
        err.statusCode = 400;
        const field = Object.keys(err.keyPattern).join(', ');
        err.message = isDevelopment ? `Duplicate field value: ${field}` : 'This value already exists';
        err.details = isDevelopment ? field : null;
    }
    // Other MongoDB errors (but not duplicate key errors)
    else if (err.name === 'MongoError' || err.name === 'MongoServerError') {
        err.statusCode = 500;
        err.message = isDevelopment ? err.message : 'Database operation failed';
    }

    if (err.name === 'JsonWebTokenError') {
        err.statusCode = 401;
        err.message = getUserFriendlyMessage(err);
    }

    if (err.name === 'TokenExpiredError') {
        err.statusCode = 401;
        err.message = getUserFriendlyMessage(err);
    }

    // Prepare response based on environment
    let responseMessage = err.message;
    let responseDetails = err.details;

    // In production, sanitize everything
    if (!isDevelopment) {
        // For operational errors (AppError), use the message as-is (already safe)
        // For system errors, use generic message
        if (!err.isOperational) {
            responseMessage = err.statusCode >= 500
                ? 'An internal server error occurred'
                : getUserFriendlyMessage(err);
            responseDetails = null;
        } else {
            // Even for operational errors, sanitize the message and details
            responseMessage = sanitizeErrorMessage(responseMessage);
            responseDetails = sanitizeErrorDetails(responseDetails);
        }
    }

    // Build response object
    const response = {
        status: err.status,
        message: responseMessage
    };

    // Add details if they exist and are appropriate for the environment
    if (responseDetails) {
        response.details = responseDetails;
    }

    // Add stack trace only in development
    if (isDevelopment && err.stack) {
        response.stack = err.stack;
    }

    // Add error ID for production (helps with support)
    if (!isDevelopment) {
        response.errorId = `ERR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    res.status(err.statusCode).json(response);
};

module.exports = {
    asyncHandler,
    AppError,
    globalErrorHandler,
    sanitizeErrorMessage,
    sanitizeErrorDetails
};
