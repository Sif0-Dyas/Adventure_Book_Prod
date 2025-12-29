/**
 * Unit tests for JWT utility
 */

const { generateToken, verifyToken } = require('../../utils/jwt');

describe('JWT Utility', () => {
    describe('generateToken', () => {
        it('should generate a valid JWT token', () => {
            const payload = { userId: '123', email: 'test@example.com' };
            const token = generateToken(payload);

            expect(token).toBeDefined();
            expect(typeof token).toBe('string');
            expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
        });

        it('should include payload data in token', () => {
            const payload = { userId: '123', email: 'test@example.com' };
            const token = generateToken(payload);
            const decoded = verifyToken(token);

            expect(decoded.userId).toBe(payload.userId);
            expect(decoded.email).toBe(payload.email);
        });

        it('should set expiration time', () => {
            const payload = { userId: '123' };
            const token = generateToken(payload);
            const decoded = verifyToken(token);

            expect(decoded.exp).toBeDefined();
            expect(decoded.exp).toBeGreaterThan(Date.now() / 1000);
        });
    });

    describe('verifyToken', () => {
        it('should verify a valid token', () => {
            const payload = { userId: '123', email: 'test@example.com' };
            const token = generateToken(payload);
            const decoded = verifyToken(token);

            expect(decoded).toBeDefined();
            expect(decoded.userId).toBe(payload.userId);
        });

        it('should throw error for invalid token', () => {
            const invalidToken = 'invalid.token.string';

            expect(() => {
                verifyToken(invalidToken);
            }).toThrow();
        });

        it('should throw error for malformed token', () => {
            const malformedToken = 'not-a-jwt-token';

            expect(() => {
                verifyToken(malformedToken);
            }).toThrow();
        });

        it('should throw error for empty token', () => {
            expect(() => {
                verifyToken('');
            }).toThrow();
        });
    });
});
