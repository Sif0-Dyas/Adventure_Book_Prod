/**
 * Integration tests for authentication endpoints
 */

const request = require('supertest');
const express = require('express');
const dbHelper = require('./helpers/db.helper');
const userRoutes = require('../../routes/user.routes');
const User = require('../../models/user.model');
const { globalErrorHandler } = require('../../middleware/asyncHandler.middleware');

// Create a minimal Express app for testing
const app = express();
app.use(express.json());
app.use('/api/users', userRoutes);
app.use(globalErrorHandler); // Add error handler middleware

// Valid CSRF tokens (32+ characters as required by middleware)
const VALID_CSRF_TOKEN = 'a'.repeat(64); // 64 character token
const VALID_SESSION_TOKEN = 'b'.repeat(64); // 64 character token

describe('Authentication Integration Tests', () => {
    // Connect to test database before all tests
    beforeAll(async () => {
        await dbHelper.connect();
    });

    // Clear database between tests
    afterEach(async () => {
        await dbHelper.clearDatabase();
    });

    // Close database connection after all tests
    afterAll(async () => {
        await dbHelper.closeDatabase();
    });

    describe('POST /api/users/register', () => {
        it('should register a new user successfully', async () => {
            const userData = {
                username: 'testuser',
                email: 'test@example.com',
                password: 'TestPassword123!',
                confirmPassword: 'TestPassword123!',
                firstName: 'Test',
                lastName: 'User'
            };

            const response = await request(app)
                .post('/api/users/register')
                .send(userData)
                .set('X-CSRF-Token', VALID_CSRF_TOKEN)
                .set('X-Session-Token', VALID_SESSION_TOKEN);

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('token');
            expect(response.body.user).toHaveProperty('email', userData.email);
            expect(response.body.user).not.toHaveProperty('password');
        });

        it('should reject registration with existing email', async () => {
            const userData = global.testHelpers.createTestUser();

            // Create first user
            await request(app)
                .post('/api/users/register')
                .send(userData)
                .set('X-CSRF-Token', VALID_CSRF_TOKEN)
                .set('X-Session-Token', VALID_SESSION_TOKEN);

            // Try to create duplicate
            const response = await request(app)
                .post('/api/users/register')
                .send(userData)
                .set('X-CSRF-Token', VALID_CSRF_TOKEN)
                .set('X-Session-Token', VALID_SESSION_TOKEN);

            expect(response.status).toBe(400);
        });

        it('should reject weak passwords', async () => {
            const userData = global.testHelpers.createTestUser({
                password: 'weak'
            });

            const response = await request(app)
                .post('/api/users/register')
                .send(userData)
                .set('X-CSRF-Token', VALID_CSRF_TOKEN)
                .set('X-Session-Token', VALID_SESSION_TOKEN);

            expect(response.status).toBe(400);
        });
    });

    describe('POST /api/users/login', () => {
        beforeEach(async () => {
            // Create a test user before each login test
            const userData = global.testHelpers.createTestUser();
            await request(app)
                .post('/api/users/register')
                .send(userData)
                .set('X-CSRF-Token', VALID_CSRF_TOKEN)
                .set('X-Session-Token', VALID_SESSION_TOKEN);
        });

        it('should login with valid credentials', async () => {
            const response = await request(app)
                .post('/api/users/login')
                .send({
                    email: 'test@example.com',
                    password: 'TestPassword123!'
                })
                .set('X-CSRF-Token', VALID_CSRF_TOKEN)
                .set('X-Session-Token', VALID_SESSION_TOKEN);

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('token');
            expect(response.body.user).toHaveProperty('email', 'test@example.com');
        });

        it('should reject invalid credentials', async () => {
            const response = await request(app)
                .post('/api/users/login')
                .send({
                    email: 'test@example.com',
                    password: 'WrongPassword123!'
                })
                .set('X-CSRF-Token', VALID_CSRF_TOKEN)
                .set('X-Session-Token', VALID_SESSION_TOKEN);

            expect(response.status).toBe(401);
        });

        it('should reject non-existent user', async () => {
            const response = await request(app)
                .post('/api/users/login')
                .send({
                    email: 'nonexistent@example.com',
                    password: 'TestPassword123!'
                })
                .set('X-CSRF-Token', VALID_CSRF_TOKEN)
                .set('X-Session-Token', VALID_SESSION_TOKEN);

            expect(response.status).toBe(401);
        });
    });
});
