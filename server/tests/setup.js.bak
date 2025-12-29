/**
 * Jest global setup file
 * Runs before all tests
 */

// Increase test timeout for database operations
jest.setTimeout(30000);

// Mock environment variables for testing
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing-only';
process.env.LOG_LEVEL = 'error'; // Reduce log noise during tests

// Global test utilities
global.testHelpers = {
    /**
     * Generate a valid test user object
     */
    createTestUser: (overrides = {}) => ({
        username: 'testuser',
        email: 'test@example.com',
        password: 'TestPassword123!',
        confirmPassword: 'TestPassword123!',
        firstName: 'Test',
        lastName: 'User',
        ...overrides
    }),

    /**
     * Generate a valid test board game object
     */
    createTestGame: (overrides = {}) => ({
        title: 'Test Game',
        publisher: 'Test Publisher',
        yearPublished: 2024,
        minPlayers: 2,
        maxPlayers: 4,
        playingTime: 60,
        minAge: 10,
        status: 'owned',
        ...overrides
    }),

    /**
     * Wait for a condition to be true
     */
    waitFor: async (condition, timeout = 5000) => {
        const startTime = Date.now();
        while (!condition()) {
            if (Date.now() - startTime > timeout) {
                throw new Error('Timeout waiting for condition');
            }
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }
};

// Suppress console output during tests (optional)
if (process.env.SUPPRESS_TEST_LOGS === 'true') {
    global.console = {
        ...console,
        log: jest.fn(),
        debug: jest.fn(),
        info: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
    };
}
