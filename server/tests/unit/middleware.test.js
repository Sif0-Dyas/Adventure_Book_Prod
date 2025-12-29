const { authenticate } = require('../../middleware/auth.middleware');
const { csrfProtection, getCSRFToken, enhancedCSRFProtection } = require('../../middleware/csrf.middleware');
const { generateToken } = require('../../utils/jwt');

describe('Auth Middleware', () => {
    describe('authenticate', () => {
        it('should authenticate valid token', async () => {
            const token = generateToken({ id: '123', username: 'testuser' });

            const req = {
                headers: {
                    authorization: `Bearer ${token}`
                }
            };
            const res = {};
            const next = jest.fn();

            await authenticate(req, res, next);

            expect(next).toHaveBeenCalled();
            expect(req.userId).toBe('123');
            expect(req.username).toBe('testuser');
        });

        it('should reject missing token', async () => {
            const req = {
                headers: {}
            };
            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };
            const next = jest.fn();

            await authenticate(req, res, next);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: expect.any(String)
                })
            );
            expect(next).not.toHaveBeenCalled();
        });

        it('should reject invalid token', async () => {
            const req = {
                headers: {
                    authorization: 'Bearer invalid-token'
                }
            };
            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };
            const next = jest.fn();

            await authenticate(req, res, next);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(next).not.toHaveBeenCalled();
        });
    });
});

describe('CSRF Middleware', () => {
    describe('getCSRFToken', () => {
        it('should generate CSRF token', () => {
            const req = {};
            const res = {
                json: jest.fn()
            };

            getCSRFToken(req, res);

            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    csrfToken: expect.any(String),
                    sessionToken: expect.any(String),
                    expires: expect.any(Number)
                })
            );
        });
    });

    describe('csrfProtection', () => {
        it('should skip GET requests', () => {
            const req = {
                method: 'GET'
            };
            const res = {};
            const next = jest.fn();

            csrfProtection(req, res, next);

            expect(next).toHaveBeenCalled();
        });

        it('should skip HEAD requests', () => {
            const req = {
                method: 'HEAD'
            };
            const res = {};
            const next = jest.fn();

            csrfProtection(req, res, next);

            expect(next).toHaveBeenCalled();
        });

        it('should skip OPTIONS requests', () => {
            const req = {
                method: 'OPTIONS'
            };
            const res = {};
            const next = jest.fn();

            csrfProtection(req, res, next);

            expect(next).toHaveBeenCalled();
        });

        it('should reject POST without CSRF token', () => {
            const req = {
                method: 'POST',
                headers: {}
            };
            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };
            const next = jest.fn();

            csrfProtection(req, res, next);

            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'CSRF token required'
                })
            );
            expect(next).not.toHaveBeenCalled();
        });

        it('should accept POST with valid CSRF token', () => {
            const req = {
                method: 'POST',
                headers: {
                    'x-csrf-token': 'a'.repeat(64),
                    'x-session-token': 'b'.repeat(64)
                }
            };
            const res = {};
            const next = jest.fn();

            csrfProtection(req, res, next);

            expect(next).toHaveBeenCalled();
        });

        it('should reject short CSRF token', () => {
            const req = {
                method: 'POST',
                headers: {
                    'x-csrf-token': 'short',
                    'x-session-token': 'b'.repeat(64)
                }
            };
            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };
            const next = jest.fn();

            csrfProtection(req, res, next);

            expect(res.status).toHaveBeenCalledWith(403);
            expect(next).not.toHaveBeenCalled();
        });
    });

    describe('enhancedCSRFProtection', () => {
        it('should use cookie-based validation when available', () => {
            const token = 'test-csrf-token';
            const req = {
                method: 'POST',
                cookies: {
                    'csrf-token': token
                },
                headers: {
                    'x-csrf-token': token
                }
            };
            const res = {};
            const next = jest.fn();

            enhancedCSRFProtection(req, res, next);

            expect(next).toHaveBeenCalled();
        });

        it('should reject mismatched cookie and header', () => {
            const req = {
                method: 'POST',
                cookies: {
                    'csrf-token': 'token1'
                },
                headers: {
                    'x-csrf-token': 'token2'
                }
            };
            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };
            const next = jest.fn();

            enhancedCSRFProtection(req, res, next);

            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    message: 'CSRF token mismatch'
                })
            );
            expect(next).not.toHaveBeenCalled();
        });

        it('should fallback to header-based validation', () => {
            const req = {
                method: 'POST',
                cookies: {},
                headers: {
                    'x-csrf-token': 'a'.repeat(64),
                    'x-session-token': 'b'.repeat(64)
                }
            };
            const res = {};
            const next = jest.fn();

            enhancedCSRFProtection(req, res, next);

            expect(next).toHaveBeenCalled();
        });
    });
});
