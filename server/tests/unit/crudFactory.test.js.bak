/**
 * Unit tests for CRUD Factory
 */

const { createCRUDController } = require('../../utils/crudFactory');
const { AppError } = require('../../middleware/asyncHandler.middleware');

// Mock Mongoose model
const createMockModel = () => {
    const mockDocs = [];

    // Create chainable query mock
    const createChainableMock = (resolveValue = null) => {
        const chain = {
            select: jest.fn().mockReturnThis(),
            populate: jest.fn().mockReturnThis(),
            sort: jest.fn().mockReturnThis(),
            skip: jest.fn().mockReturnThis(),
            limit: jest.fn().mockResolvedValue(resolveValue || [{ _id: '1', name: 'Test' }])
        };
        // Make each method return the chain for full chaining
        chain.select.mockReturnValue(chain);
        chain.populate.mockReturnValue(chain);
        chain.sort.mockReturnValue(chain);
        chain.skip.mockReturnValue(chain);
        return chain;
    };

    return {
        modelName: 'TestModel',
        create: jest.fn(async (data) => {
            const doc = { ...data, _id: 'test-id', populate: jest.fn().mockResolvedValue(data) };
            mockDocs.push(doc);
            return doc;
        }),
        find: jest.fn(() => createChainableMock()),
        findOne: jest.fn(() => createChainableMock()),
        findOneAndUpdate: jest.fn(() => createChainableMock()),
        findOneAndDelete: jest.fn(() => createChainableMock()),
        countDocuments: jest.fn().mockResolvedValue(10),
        select: jest.fn().mockReturnThis(),
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([{ _id: '1', name: 'Test' }])
    };
};

describe('CRUD Factory', () => {
    let MockModel;
    let controller;
    let req, res;

    beforeEach(() => {
        MockModel = createMockModel();
        controller = createCRUDController(MockModel, {
            userField: 'user',
            searchFields: ['name', 'title']
        });

        req = {
            user: { _id: 'user-123' },
            body: {},
            params: {},
            query: {}
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
            set: jest.fn().mockReturnThis()
        };
    });

    describe('create', () => {
        it('should create a new document', async () => {
            req.body = { name: 'Test Item' };

            await controller.create(req, res);

            expect(MockModel.create).toHaveBeenCalledWith({
                name: 'Test Item',
                user: 'user-123'
            });

            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    status: 'success',
                    message: expect.stringContaining('created')
                })
            );
        });

        it('should call beforeCreate hook if provided', async () => {
            const beforeCreate = jest.fn(async (data) => ({
                ...data,
                customField: 'added'
            }));

            controller = createCRUDController(MockModel, {
                beforeCreate
            });

            req.body = { name: 'Test' };

            await controller.create(req, res);

            expect(beforeCreate).toHaveBeenCalled();
            expect(MockModel.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    customField: 'added'
                })
            );
        });
    });

    describe('getAll', () => {
        it('should get all documents with default pagination', async () => {
            await controller.getAll(req, res);

            expect(MockModel.find).toHaveBeenCalledWith({ user: 'user-123' });
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    status: 'success',
                    data: expect.any(Array),
                    pagination: expect.objectContaining({
                        page: 1,
                        limit: 100,
                        total: 10
                    })
                })
            );
        });

        it('should apply search filter', async () => {
            req.query = { search: 'test query' };

            await controller.getAll(req, res);

            expect(MockModel.find).toHaveBeenCalledWith(
                expect.objectContaining({
                    $or: [
                        { name: { $regex: 'test query', $options: 'i' } },
                        { title: { $regex: 'test query', $options: 'i' } }
                    ]
                })
            );
        });

        it('should apply custom filters', async () => {
            req.query = { status: 'active', category: 'books' };

            await controller.getAll(req, res);

            expect(MockModel.find).toHaveBeenCalledWith(
                expect.objectContaining({
                    status: 'active',
                    category: 'books',
                    user: 'user-123'
                })
            );
        });

        it('should apply sorting', async () => {
            req.query = { sort: '-createdAt,name' };

            // Create a spy chain to verify method calls
            const mockChain = {
                select: jest.fn().mockReturnThis(),
                populate: jest.fn().mockReturnThis(),
                sort: jest.fn().mockReturnThis(),
                skip: jest.fn().mockReturnThis(),
                limit: jest.fn().mockResolvedValue([{ _id: '1', name: 'Test' }])
            };
            mockChain.select.mockReturnValue(mockChain);
            mockChain.populate.mockReturnValue(mockChain);
            mockChain.sort.mockReturnValue(mockChain);
            mockChain.skip.mockReturnValue(mockChain);
            MockModel.find.mockReturnValue(mockChain);

            await controller.getAll(req, res);

            expect(mockChain.sort).toHaveBeenCalledWith({
                createdAt: -1,
                name: 1
            });
        });

        it('should apply pagination', async () => {
            req.query = { page: 2, limit: 20 };

            // Create a spy chain to verify method calls
            const mockChain = {
                select: jest.fn().mockReturnThis(),
                populate: jest.fn().mockReturnThis(),
                sort: jest.fn().mockReturnThis(),
                skip: jest.fn().mockReturnThis(),
                limit: jest.fn().mockResolvedValue([{ _id: '1', name: 'Test' }])
            };
            mockChain.select.mockReturnValue(mockChain);
            mockChain.populate.mockReturnValue(mockChain);
            mockChain.sort.mockReturnValue(mockChain);
            mockChain.skip.mockReturnValue(mockChain);
            MockModel.find.mockReturnValue(mockChain);

            await controller.getAll(req, res);

            expect(mockChain.skip).toHaveBeenCalledWith(20);
            expect(mockChain.limit).toHaveBeenCalledWith(20);
        });
    });

    describe('getById', () => {
        it('should get document by ID', async () => {
            req.params = { id: 'test-id' };

            const mockDoc = { _id: 'test-id', name: 'Test' };
            const mockChain = {
                select: jest.fn().mockReturnThis(),
                populate: jest.fn().mockResolvedValue(mockDoc)
            };
            mockChain.select.mockReturnValue(mockChain);
            MockModel.findOne.mockReturnValue(mockChain);

            await controller.getById(req, res);

            expect(MockModel.findOne).toHaveBeenCalledWith({
                _id: 'test-id',
                user: 'user-123'
            });

            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    status: 'success',
                    data: expect.objectContaining({ _id: 'test-id' })
                })
            );
        });

        it('should throw error if document not found', async () => {
            req.params = { id: 'nonexistent' };

            const mockChain = {
                select: jest.fn().mockReturnThis(),
                populate: jest.fn().mockResolvedValue(null)
            };
            mockChain.select.mockReturnValue(mockChain);
            MockModel.findOne.mockReturnValue(mockChain);

            await expect(controller.getById(req, res)).rejects.toThrow(AppError);
            await expect(controller.getById(req, res)).rejects.toThrow('not found');
        });
    });

    describe('update', () => {
        it('should update a document', async () => {
            req.params = { id: 'test-id' };
            req.body = { name: 'Updated Name' };

            const mockChain = {
                select: jest.fn().mockReturnThis(),
                populate: jest.fn().mockResolvedValue({
                    _id: 'test-id',
                    name: 'Updated Name'
                })
            };
            mockChain.select.mockReturnValue(mockChain);
            MockModel.findOneAndUpdate.mockReturnValue(mockChain);

            await controller.update(req, res);

            expect(MockModel.findOneAndUpdate).toHaveBeenCalledWith(
                { _id: 'test-id', user: 'user-123' },
                { name: 'Updated Name' },
                { new: true, runValidators: true }
            );

            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    status: 'success',
                    message: expect.stringContaining('updated')
                })
            );
        });

        it('should remove protected fields', async () => {
            req.params = { id: 'test-id' };
            req.body = {
                name: 'Updated',
                _id: 'should-be-removed',
                createdAt: 'should-be-removed',
                user: 'should-be-removed'
            };

            const mockChain = {
                select: jest.fn().mockReturnThis(),
                populate: jest.fn().mockResolvedValue({ _id: 'test-id' })
            };
            mockChain.select.mockReturnValue(mockChain);
            MockModel.findOneAndUpdate.mockReturnValue(mockChain);

            await controller.update(req, res);

            expect(MockModel.findOneAndUpdate).toHaveBeenCalledWith(
                expect.anything(),
                { name: 'Updated' },
                expect.anything()
            );
        });

        it('should call beforeUpdate hook if provided', async () => {
            const beforeUpdate = jest.fn(async (updates) => ({
                ...updates,
                modified: true
            }));

            controller = createCRUDController(MockModel, {
                beforeUpdate
            });

            req.params = { id: 'test-id' };
            req.body = { name: 'Test' };

            const mockChain = {
                select: jest.fn().mockReturnThis(),
                populate: jest.fn().mockResolvedValue({ _id: 'test-id' })
            };
            mockChain.select.mockReturnValue(mockChain);
            MockModel.findOneAndUpdate.mockReturnValue(mockChain);

            await controller.update(req, res);

            expect(beforeUpdate).toHaveBeenCalled();
        });

        it('should throw error if document not found', async () => {
            req.params = { id: 'nonexistent' };
            req.body = { name: 'Test' };

            const mockChain = {
                select: jest.fn().mockReturnThis(),
                populate: jest.fn().mockResolvedValue(null)
            };
            mockChain.select.mockReturnValue(mockChain);
            MockModel.findOneAndUpdate.mockReturnValue(mockChain);

            await expect(controller.update(req, res)).rejects.toThrow(AppError);
        });
    });

    describe('remove', () => {
        it('should delete a document', async () => {
            req.params = { id: 'test-id' };

            MockModel.findOneAndDelete.mockResolvedValue({ _id: 'test-id' });

            await controller.remove(req, res);

            expect(MockModel.findOneAndDelete).toHaveBeenCalledWith({
                _id: 'test-id',
                user: 'user-123'
            });

            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    status: 'success',
                    message: expect.stringContaining('deleted'),
                    data: null
                })
            );
        });

        it('should throw error if document not found', async () => {
            req.params = { id: 'nonexistent' };

            MockModel.findOneAndDelete.mockResolvedValue(null);

            await expect(controller.remove(req, res)).rejects.toThrow(AppError);
        });
    });
});
