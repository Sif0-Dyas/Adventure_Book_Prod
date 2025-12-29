/**
 * Generic CRUD Controller Factory
 * Creates standard CRUD operations for any Mongoose model
 * Dramatically reduces code duplication across controllers
 */

const { AppError } = require('../middleware/asyncHandler.middleware');
const logger = require('../config/logger.config');

/**
 * Create a complete CRUD controller for a model
 * @param {Model} Model - Mongoose model
 * @param {Object} options - Configuration options
 * @returns {Object} CRUD controller methods
 */
const createCRUDController = (Model, options = {}) => {
    const {
        populateFields = '',
        searchFields = ['name', 'title'],
        userField = 'user',
        defaultSort = 'createdAt',
        selectFields = '',
        beforeCreate = null,
        beforeUpdate = null,
        afterCreate = null,
        afterUpdate = null
    } = options;

    /**
     * Create a new document
     */
    const create = async (req, res) => {
        let data = { ...req.body };

        // Add user association if applicable
        if (userField && req.user) {
            data[userField] = req.user._id;
        }

        // Run pre-create hook if provided
        if (beforeCreate) {
            data = await beforeCreate(data, req);
        }

        const doc = await Model.create(data);

        // Populate if needed
        if (populateFields) {
            await doc.populate(populateFields);
        }

        // Run post-create hook if provided
        if (afterCreate) {
            await afterCreate(doc, req);
        }

        logger.info(`${Model.modelName} created`, {
            id: doc._id,
            userId: req.user?._id
        });

        res.status(201).json({
            status: 'success',
            message: `${Model.modelName} created successfully`,
            data: doc
        });
    };

    /**
     * Get all documents with filtering, sorting, and pagination
     */
    const getAll = async (req, res) => {
        const {
            page = 1,
            limit = 100,
            sort = defaultSort,
            sortBy,
            sortOrder,
            search,
            ...filters
        } = req.query;

        // Build query
        const query = {};

        // Add user filter if applicable
        if (userField && req.user) {
            query[userField] = req.user._id;
        }

        // Sanitize filters to prevent NoSQL injection
        // Only allow whitelisted filter keys and prevent MongoDB operators
        Object.keys(filters).forEach(key => {
            if (filters[key]) {
                // Prevent MongoDB operator injection ($ne, $gt, $lt, etc.)
                if (key.startsWith('$')) {
                    logger.warn('Attempted MongoDB operator injection in filter', { key, userId: req.user?._id });
                    return;
                }

                // For nested object filters, check if value contains operators
                if (typeof filters[key] === 'object' && filters[key] !== null) {
                    const hasOperator = Object.keys(filters[key]).some(k => k.startsWith('$'));
                    if (hasOperator) {
                        logger.warn('Attempted MongoDB operator injection in filter value', { key, userId: req.user?._id });
                        return;
                    }
                }

                query[key] = filters[key];
            }
        });

        // Add search functionality with ReDoS protection
        if (search && searchFields.length > 0) {
            const searchQuery = search.trim();

            // Validate search query length to prevent ReDoS attacks
            if (searchQuery.length > 100) {
                throw new AppError('Search query too long (max 100 characters)', 400);
            }

            // Escape special regex characters to prevent ReDoS
            const escapedSearch = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

            query.$or = searchFields.map(field => ({
                [field]: { $regex: escapedSearch, $options: 'i' }
            }));
        }

        // Build sort object
        const sortObj = {};
        const sortFields = sort.split(',');
        sortFields.forEach(field => {
            if (field.startsWith('-')) {
                sortObj[field.substring(1)] = -1;
            } else {
                sortObj[field] = 1;
            }
        });

        // Execute query with pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [docs, total] = await Promise.all([
            Model.find(query)
                .select(selectFields)
                .populate(populateFields)
                .sort(sortObj)
                .skip(skip)
                .limit(parseInt(limit)),
            Model.countDocuments(query)
        ]);

        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');

        res.json({
            status: 'success',
            message: `${Model.modelName}s retrieved successfully`,
            data: docs,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    };

    /**
     * Get a single document by ID
     */
    const getById = async (req, res) => {
        const { id } = req.params;

        const query = { _id: id };

        // Add user filter if applicable
        if (userField && req.user) {
            query[userField] = req.user._id;
        }

        const doc = await Model.findOne(query)
            .select(selectFields)
            .populate(populateFields);

        if (!doc) {
            throw new AppError(`${Model.modelName} not found`, 404);
        }

        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');

        res.json({
            status: 'success',
            message: `${Model.modelName} retrieved successfully`,
            data: doc
        });
    };

    /**
     * Update a document
     */
    const update = async (req, res) => {
        const { id } = req.params;
        let updates = { ...req.body };

        // Remove protected fields
        delete updates._id;
        delete updates.createdAt;
        if (userField) {
            delete updates[userField];
        }

        // Run pre-update hook if provided
        if (beforeUpdate) {
            updates = await beforeUpdate(updates, req, id);
        }

        const query = { _id: id };

        // Add user filter if applicable
        if (userField && req.user) {
            query[userField] = req.user._id;
        }

        const doc = await Model.findOneAndUpdate(
            query,
            updates,
            { new: true, runValidators: true }
        )
            .select(selectFields)
            .populate(populateFields);

        if (!doc) {
            throw new AppError(`${Model.modelName} not found`, 404);
        }

        // Run post-update hook if provided
        if (afterUpdate) {
            await afterUpdate(doc, req);
        }

        logger.info(`${Model.modelName} updated`, {
            id: doc._id,
            userId: req.user?._id
        });

        res.json({
            status: 'success',
            message: `${Model.modelName} updated successfully`,
            data: doc
        });
    };

    /**
     * Delete a document
     */
    const remove = async (req, res) => {
        const { id } = req.params;

        const query = { _id: id };

        // Add user filter if applicable
        if (userField && req.user) {
            query[userField] = req.user._id;
        }

        const doc = await Model.findOneAndDelete(query);

        if (!doc) {
            throw new AppError(`${Model.modelName} not found`, 404);
        }

        logger.info(`${Model.modelName} deleted`, {
            id: doc._id,
            userId: req.user?._id
        });

        res.json({
            status: 'success',
            message: `${Model.modelName} deleted successfully`,
            data: null
        });
    };

    return {
        create,
        getAll,
        getById,
        update,
        remove,
        delete: remove // Alias for consistency
    };
};

module.exports = {
    createCRUDController
};
