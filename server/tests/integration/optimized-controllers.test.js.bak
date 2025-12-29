/**
 * Integration test for optimized controllers
 * Tests the async handler and CRUD factory in a real Express app
 */

const request = require('supertest');
const express = require('express');
const { asyncHandler, AppError, globalErrorHandler } = require('../../middleware/asyncHandler.middleware');
const { createCRUDController } = require('../../utils/crudFactory');

describe('Optimized Controllers Integration Test', () => {
    let app;

    // Mock model for testing
    const mockData = [];
    const MockModel = {
        modelName: 'TestItem',
        create: jest.fn(async (data) => {
            const item = { ...data, _id: `id-${mockData.length}` };
            mockData.push(item);
            return {
                ...item,
                populate: jest.fn().mockResolvedValue(item)
            };
        }),
        find: jest.fn(() => ({
            select: jest.fn().mockReturnThis(),
            populate: jest.fn().mockReturnThis(),
            sort: jest.fn().mockReturnThis(),
            skip: jest.fn().mockReturnThis(),
            limit: jest.fn().mockResolvedValue(mockData)
        })),
        findOne: jest.fn(() => ({
            select: jest.fn().mockReturnThis(),
            populate: jest.fn().mockResolvedValue(mockData[0])
        })),
        findOneAndUpdate: jest.fn(() => ({
            select: jest.fn().mockReturnThis(),
            populate: jest.fn().mockResolvedValue({ ...mockData[0], updated: true })
        })),
        findOneAndDelete: jest.fn((query) => {
            const item = mockData.find(d => d._id === query._id);
            return Promise.resolve(item || null);
        }),
        countDocuments: jest.fn().mockResolvedValue(mockData.length)
    };

    beforeEach(() => {
        // Clear mock data
        mockData.length = 0;

        // Create Express app
        app = express();
        app.use(express.json());

        // Add mock user middleware
        app.use((req, res, next) => {
            req.user = { _id: 'test-user-id' };
            next();
        });

        // Create CRUD controller
        const controller = createCRUDController(MockModel, {
            userField: 'user',
            searchFields: ['name']
        });

        // Set up routes with asyncHandler
        app.post('/items', asyncHandler(controller.create));
        app.get('/items', asyncHandler(controller.getAll));
        app.get('/items/:id', asyncHandler(controller.getById));
        app.put('/items/:id', asyncHandler(controller.update));
        app.delete('/items/:id', asyncHandler(controller.delete));

        // Test error handling
        app.get('/error', asyncHandler(async (req, res) => {
            throw new AppError('Test error', 400);
        }));

        // Add global error handler
        app.use(globalErrorHandler);

        // Clear mock data
        mockData.length = 0;
        jest.clearAllMocks();
    });

    describe('AsyncHandler Integration', () => {
        it('should handle successful requests', async () => {
            const response = await request(app)
                .post('/items')
                .send({ name: 'Test Item' });

            expect(response.status).toBe(201);
            expect(response.body.status).toBe('success');
            expect(response.body.data).toHaveProperty('name', 'Test Item');
        });

        it('should handle AppError correctly', async () => {
            const response = await request(app)
                .get('/error');

            expect(response.status).toBe(400);
            expect(response.body).toHaveProperty('message', 'Test error');
        });

        it('should not expose stack traces in production', async () => {
            process.env.NODE_ENV = 'production';

            const response = await request(app)
                .get('/error');

            expect(response.body).not.toHaveProperty('stack');

            process.env.NODE_ENV = 'test';
        });
    });

    describe('CRUD Factory Integration', () => {
        it('should create an item', async () => {
            const response = await request(app)
                .post('/items')
                .send({ name: 'New Item', description: 'Test' });

            expect(response.status).toBe(201);
            expect(response.body.status).toBe('success');
            expect(response.body.message).toContain('created');
            expect(MockModel.create).toHaveBeenCalledWith({
                name: 'New Item',
                description: 'Test',
                user: 'test-user-id'
            });
        });

        it('should get all items with pagination', async () => {
            mockData.push({ _id: '1', name: 'Item 1' });
            mockData.push({ _id: '2', name: 'Item 2' });

            const response = await request(app)
                .get('/items');

            expect(response.status).toBe(200);
            expect(response.body.status).toBe('success');
            expect(response.body.data).toBeInstanceOf(Array);
            expect(response.body.pagination).toBeDefined();
        });

        it('should get item by ID', async () => {
            mockData.push({ _id: 'test-id', name: 'Test Item' });

            const response = await request(app)
                .get('/items/test-id');

            expect(response.status).toBe(200);
            expect(response.body.status).toBe('success');
        });

        it('should update an item', async () => {
            mockData.push({ _id: 'test-id', name: 'Original' });

            const response = await request(app)
                .put('/items/test-id')
                .send({ name: 'Updated' });

            expect(response.status).toBe(200);
            expect(response.body.status).toBe('success');
            expect(response.body.message).toContain('updated');
        });

        it('should delete an item', async () => {
            mockData.push({ _id: 'test-id', name: 'To Delete' });

            const response = await request(app)
                .delete('/items/test-id');

            expect(response.status).toBe(200);
            expect(response.body.status).toBe('success');
            expect(response.body.message).toContain('deleted');
            expect(response.body.data).toBe(null);
        });

        it('should apply query filters', async () => {
            const response = await request(app)
                .get('/items?status=active&search=test');

            expect(response.status).toBe(200);
            expect(MockModel.find).toHaveBeenCalled();
        });

        it('should apply pagination parameters', async () => {
            const mockFind = MockModel.find();

            const response = await request(app)
                .get('/items?page=2&limit=10');

            expect(response.status).toBe(200);
            expect(response.body.pagination).toMatchObject({
                page: 2,
                limit: 10
            });
        });
    });

    describe('End-to-End Flow', () => {
        it('should complete full CRUD cycle without try-catch blocks', async () => {
            // Create
            const createRes = await request(app)
                .post('/items')
                .send({ name: 'E2E Test' });

            expect(createRes.status).toBe(201);
            const itemId = createRes.body.data._id;

            // Read all
            const getAllRes = await request(app)
                .get('/items');

            expect(getAllRes.status).toBe(200);

            // Read one
            const getOneRes = await request(app)
                .get(`/items/${itemId}`);

            expect(getOneRes.status).toBe(200);

            // Update
            const updateRes = await request(app)
                .put(`/items/${itemId}`)
                .send({ name: 'Updated E2E' });

            expect(updateRes.status).toBe(200);

            // Delete
            const deleteRes = await request(app)
                .delete(`/items/${itemId}`);

            expect(deleteRes.status).toBe(200);
        });
    });
});
