const {
    successResponse,
    errorResponse,
    notFoundResponse,
    unauthorizedResponse,
    forbiddenResponse,
    validationErrorResponse,
    serverErrorResponse,
    createdResponse,
    noContentResponse
} = require('../../utils/responseHelpers');

describe('Response Helpers', () => {
    let mockRes;

    beforeEach(() => {
        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
            send: jest.fn().mockReturnThis()
        };
    });

    describe('successResponse', () => {
        it('should send success response with data', () => {
            const data = { id: 1, name: 'Test' };
            successResponse(mockRes, data, 'Success message');

            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: true,
                message: 'Success message',
                data
            });
        });

        it('should send success response without data', () => {
            successResponse(mockRes, null, 'Success message');

            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: true,
                message: 'Success message'
            });
        });

        it('should use custom status code', () => {
            successResponse(mockRes, { test: 'data' }, 'Custom success', 202);

            expect(mockRes.status).toHaveBeenCalledWith(202);
        });

        it('should use default message', () => {
            successResponse(mockRes);

            expect(mockRes.json).toHaveBeenCalledWith({
                success: true,
                message: 'Success'
            });
        });
    });

    describe('errorResponse', () => {
        it('should send error response with message', () => {
            errorResponse(mockRes, 'Error message');

            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'Error message'
            });
        });

        it('should send error response with errors', () => {
            const errors = [{ field: 'email', message: 'Invalid email' }];
            errorResponse(mockRes, 'Validation failed', 400, errors);

            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'Validation failed',
                errors
            });
        });

        it('should use custom status code', () => {
            errorResponse(mockRes, 'Custom error', 418);

            expect(mockRes.status).toHaveBeenCalledWith(418);
        });

        it('should use default message', () => {
            errorResponse(mockRes);

            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'An error occurred'
            });
        });
    });

    describe('notFoundResponse', () => {
        it('should send 404 response', () => {
            notFoundResponse(mockRes, 'Resource not found');

            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'Resource not found'
            });
        });

        it('should use default message', () => {
            notFoundResponse(mockRes);

            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Resource not found'
                })
            );
        });
    });

    describe('unauthorizedResponse', () => {
        it('should send 401 response', () => {
            unauthorizedResponse(mockRes, 'Please log in');

            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'Please log in'
            });
        });

        it('should use default message', () => {
            unauthorizedResponse(mockRes);

            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Unauthorized access'
                })
            );
        });
    });

    describe('forbiddenResponse', () => {
        it('should send 403 response', () => {
            forbiddenResponse(mockRes, 'Access denied');

            expect(mockRes.status).toHaveBeenCalledWith(403);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'Access denied'
            });
        });

        it('should use default message', () => {
            forbiddenResponse(mockRes);

            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Forbidden'
                })
            );
        });
    });

    describe('validationErrorResponse', () => {
        it('should send 422 response with errors', () => {
            const errors = [
                { field: 'email', message: 'Invalid email format' },
                { field: 'password', message: 'Password too short' }
            ];
            validationErrorResponse(mockRes, errors, 'Validation failed');

            expect(mockRes.status).toHaveBeenCalledWith(422);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'Validation failed',
                errors
            });
        });

        it('should use default message', () => {
            validationErrorResponse(mockRes, []);

            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Validation error'
                })
            );
        });
    });

    describe('serverErrorResponse', () => {
        it('should send 500 response', () => {
            serverErrorResponse(mockRes, 'Database error');

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: false,
                message: 'Database error'
            });
        });

        it('should use default message', () => {
            serverErrorResponse(mockRes);

            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Internal server error'
                })
            );
        });

        it('should handle error object in development', () => {
            const originalEnv = process.env.NODE_ENV;
            process.env.NODE_ENV = 'development';

            const error = new Error('Test error');
            serverErrorResponse(mockRes, 'Server error', error);

            expect(mockRes.status).toHaveBeenCalledWith(500);

            process.env.NODE_ENV = originalEnv;
        });
    });

    describe('createdResponse', () => {
        it('should send 201 response with data', () => {
            const data = { id: 1, name: 'New Resource' };
            createdResponse(mockRes, data, 'Resource created');

            expect(mockRes.status).toHaveBeenCalledWith(201);
            expect(mockRes.json).toHaveBeenCalledWith({
                success: true,
                message: 'Resource created',
                data
            });
        });

        it('should use default message', () => {
            createdResponse(mockRes, { id: 1 });

            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'Resource created successfully'
                })
            );
        });
    });

    describe('noContentResponse', () => {
        it('should send 204 response', () => {
            noContentResponse(mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(204);
            expect(mockRes.send).toHaveBeenCalled();
        });
    });
});
