/**
 * Unit tests for asyncHandler middleware
 */

const {
    asyncHandler,
    AppError,
    globalErrorHandler,
    sanitizeErrorMessage,
    sanitizeErrorDetails
} = require('../../middleware/asyncHandler.middleware');

describe('AsyncHandler Middleware', () => {
    describe('asyncHandler', () => {
        it('should call async function and pass result', async () => {
            const mockFn = jest.fn(async (req, res) => {
                res.status(200).json({ success: true });
            });

            const req = {};
            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };
            const next = jest.fn();

            const wrappedFn = asyncHandler(mockFn);
            await wrappedFn(req, res, next);

            expect(mockFn).toHaveBeenCalledWith(req, res, next);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(next).not.toHaveBeenCalled();
        });

        it('should catch errors and pass to next', async () => {
            const error = new Error('Test error');
            const mockFn = jest.fn(async () => {
                throw error;
            });

            const req = {};
            const res = {};
            const next = jest.fn();

            const wrappedFn = asyncHandler(mockFn);
            await wrappedFn(req, res, next);

            expect(next).toHaveBeenCalledWith(error);
        });

        it('should handle synchronous errors', async () => {
            const error = new Error('Sync error');
            const mockFn = jest.fn(() => {
                throw error;
            });

            const req = {};
            const res = {};
            const next = jest.fn();

            const wrappedFn = asyncHandler(mockFn);
            await wrappedFn(req, res, next);

            expect(next).toHaveBeenCalledWith(error);
        });
    });

    describe('AppError', () => {
        it('should create error with message and status code', () => {
            const error = new AppError('Test message', 404);

            expect(error.message).toBe('Test message');
            expect(error.statusCode).toBe(404);
            expect(error.isOperational).toBe(true);
        });

        it('should default to 500 status code', () => {
            const error = new AppError('Test message');

            expect(error.statusCode).toBe(500);
        });

        it('should include details if provided', () => {
            const details = { field: 'email', reason: 'invalid' };
            const error = new AppError('Validation error', 400, details);

            expect(error.details).toEqual(details);
        });

        it('should be instance of Error', () => {
            const error = new AppError('Test');

            expect(error).toBeInstanceOf(Error);
            expect(error.stack).toBeDefined();
        });
    });

    describe('globalErrorHandler', () => {
        let req, res, next;

        beforeEach(() => {
            req = {
                url: '/test',
                method: 'GET',
                user: { userId: '123' }
            };
            res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };
            next = jest.fn();
        });

        it('should handle AppError correctly', () => {
            const error = new AppError('Test error', 404);

            globalErrorHandler(error, req, res, next);

            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Test error',
                    status: 'error'
                })
            );
        });

        it('should handle validation errors', () => {
            const error = {
                name: 'ValidationError',
                errors: {
                    email: { message: 'Email is required' },
                    password: { message: 'Password too short' }
                }
            };

            globalErrorHandler(error, req, res, next);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Validation Error',
                    details: expect.arrayContaining([
                        'Email is required',
                        'Password too short'
                    ])
                })
            );
        });

        it('should handle MongoDB cast errors', () => {
            const error = {
                name: 'CastError',
                path: '_id',
                value: 'invalid-id'
            };

            globalErrorHandler(error, req, res, next);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.stringContaining('Invalid')
                })
            );
        });

        it('should handle duplicate key errors', () => {
            const error = {
                code: 11000,
                keyPattern: { email: 1 }
            };

            globalErrorHandler(error, req, res, next);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.stringContaining('Duplicate'),
                    details: 'email'
                })
            );
        });

        it('should handle JWT errors', () => {
            const error = {
                name: 'JsonWebTokenError',
                message: 'jwt malformed'
            };

            globalErrorHandler(error, req, res, next);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.stringContaining('Authentication')
                })
            );
        });

        it('should not leak stack trace in production', () => {
            process.env.NODE_ENV = 'production';
            const error = new Error('Production error');

            globalErrorHandler(error, req, res, next);

            expect(res.json).toHaveBeenCalledWith(
                expect.not.objectContaining({
                    stack: expect.anything()
                })
            );
        });

        it('should include stack trace in development', () => {
            process.env.NODE_ENV = 'development';
            const error = new Error('Dev error');

            globalErrorHandler(error, req, res, next);

            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    stack: expect.any(String)
                })
            );

            // Reset to test
            process.env.NODE_ENV = 'test';
        });

        it('should default to 500 for unknown errors', () => {
            const error = new Error('Unknown error');

            globalErrorHandler(error, req, res, next);

            expect(res.status).toHaveBeenCalledWith(500);
        });
    });

    describe('sanitizeErrorMessage', () => {
        it('should remove file paths from error messages', () => {
            const message = 'Error in /usr/local/app/server.js';
            const sanitized = sanitizeErrorMessage(message);

            expect(sanitized).toBe('Error in [PATH]');
            expect(sanitized).not.toContain('/usr/local');
        });

        it('should remove MongoDB connection strings', () => {
            const message = 'Failed to connect to mongodb://user:pass@localhost:27017/db';
            const sanitized = sanitizeErrorMessage(message);

            expect(sanitized).toContain('mongodb://[REDACTED]');
            expect(sanitized).not.toContain('user:pass');
        });

        it('should remove IP addresses', () => {
            const message = 'Connection failed to 192.168.1.100';
            const sanitized = sanitizeErrorMessage(message);

            expect(sanitized).toBe('Connection failed to [IP]');
            expect(sanitized).not.toContain('192.168');
        });

        it('should remove API tokens', () => {
            const message = 'Invalid token: abc123def456789012345678901234567890';
            const sanitized = sanitizeErrorMessage(message);

            expect(sanitized).toContain('[TOKEN]');
            expect(sanitized).not.toContain('abc123def');
        });

        it('should remove email addresses', () => {
            const message = 'User test@example.com not found';
            const sanitized = sanitizeErrorMessage(message);

            expect(sanitized).toBe('User [EMAIL] not found');
            expect(sanitized).not.toContain('test@example.com');
        });

        it('should handle null or undefined messages', () => {
            expect(sanitizeErrorMessage(null)).toBe('An error occurred');
            expect(sanitizeErrorMessage(undefined)).toBe('An error occurred');
            expect(sanitizeErrorMessage('')).toBe('An error occurred');
        });

        it('should remove credentials from URLs', () => {
            const message = 'Connect failed: admin:password123@server.com';
            const sanitized = sanitizeErrorMessage(message);

            expect(sanitized).toContain('[CREDENTIALS]@');
            expect(sanitized).not.toContain('admin');
            expect(sanitized).not.toContain('password123');
        });

        it('should remove environment variable references', () => {
            const message = 'Missing process.env.SECRET_KEY';
            const sanitized = sanitizeErrorMessage(message);

            expect(sanitized).toBe('Missing [ENV_VAR]');
        });
    });

    describe('sanitizeErrorDetails', () => {
        it('should sanitize string details', () => {
            const details = 'Error in /var/app/index.js';
            const sanitized = sanitizeErrorDetails(details);

            expect(sanitized).toBe('Error in [PATH]');
        });

        it('should sanitize array of strings', () => {
            const details = [
                'Email test@example.com is invalid',
                'Path /usr/local/app not found'
            ];
            const sanitized = sanitizeErrorDetails(details);

            expect(sanitized).toEqual([
                'Email [EMAIL] is invalid',
                'Path [PATH] not found'
            ]);
        });

        it('should redact sensitive object keys', () => {
            const details = {
                username: 'testuser',
                password: 'secretpass',
                token: 'abc123',
                message: 'Error at 192.168.1.1'
            };
            const sanitized = sanitizeErrorDetails(details);

            expect(sanitized.username).toBe('testuser');
            expect(sanitized.password).toBe('[REDACTED]');
            expect(sanitized.token).toBe('[REDACTED]');
            expect(sanitized.message).toBe('Error at [IP]');
        });

        it('should handle null details', () => {
            expect(sanitizeErrorDetails(null)).toBeNull();
            expect(sanitizeErrorDetails(undefined)).toBeNull();
        });

        it('should sanitize nested object values', () => {
            const details = {
                error: 'Connection to mongodb://user:pass@localhost failed',
                code: 500
            };
            const sanitized = sanitizeErrorDetails(details);

            expect(sanitized.error).toContain('mongodb://[REDACTED]');
            expect(sanitized.code).toBe(500);
        });
    });
});
