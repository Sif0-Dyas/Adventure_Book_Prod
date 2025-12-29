/**
 * Standardized response helper functions
 */

/**
 * Send success response
 * @param {Object} res - Express response object
 * @param {*} data - Response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code (default: 200)
 */
const successResponse = (res, data = null, message = 'Success', statusCode = 200) => {
    const response = {
        success: true,
        message
    };

    if (data !== null) {
        response.data = data;
    }

    return res.status(statusCode).json(response);
};

/**
 * Send error response
 * @param {Object} res - Express response object
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code (default: 400)
 * @param {*} errors - Additional error details
 */
const errorResponse = (res, message = 'An error occurred', statusCode = 400, errors = null) => {
    const response = {
        success: false,
        message
    };

    if (errors) {
        response.errors = errors;
    }

    return res.status(statusCode).json(response);
};

/**
 * Send not found response
 * @param {Object} res - Express response object
 * @param {string} message - Not found message
 */
const notFoundResponse = (res, message = 'Resource not found') => {
    return errorResponse(res, message, 404);
};

/**
 * Send unauthorized response
 * @param {Object} res - Express response object
 * @param {string} message - Unauthorized message
 */
const unauthorizedResponse = (res, message = 'Unauthorized access') => {
    return errorResponse(res, message, 401);
};

/**
 * Send forbidden response
 * @param {Object} res - Express response object
 * @param {string} message - Forbidden message
 */
const forbiddenResponse = (res, message = 'Forbidden') => {
    return errorResponse(res, message, 403);
};

/**
 * Send validation error response
 * @param {Object} res - Express response object
 * @param {*} errors - Validation errors
 * @param {string} message - Validation error message
 */
const validationErrorResponse = (res, errors, message = 'Validation error') => {
    return errorResponse(res, message, 422, errors);
};

/**
 * Send server error response
 * @param {Object} res - Express response object
 * @param {string} message - Server error message
 * @param {*} error - Error object for logging
 */
const serverErrorResponse = (res, message = 'Internal server error', error = null) => {
    // Log the error for debugging (in production, use proper logging)
    if (error && process.env.NODE_ENV === 'development') {
        logger.error('Server Error:', error);
    }
    
    return errorResponse(res, message, 500);
};

/**
 * Send created response
 * @param {Object} res - Express response object
 * @param {*} data - Created resource data
 * @param {string} message - Success message
 */
const createdResponse = (res, data, message = 'Resource created successfully') => {
    return successResponse(res, data, message, 201);
};

/**
 * Send no content response
 * @param {Object} res - Express response object
 */
const noContentResponse = (res) => {
    return res.status(204).send();
};

module.exports = {
    successResponse,
    errorResponse,
    notFoundResponse,
    unauthorizedResponse,
    forbiddenResponse,
    validationErrorResponse,
    serverErrorResponse,
    createdResponse,
    noContentResponse
};