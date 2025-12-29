/**
 * Query Builder Utility
 * Provides chainable methods for building complex MongoDB queries
 * Eliminates repetitive filtering, sorting, and pagination code
 */

class QueryBuilder {
    constructor(model, query = {}) {
        this.model = model;
        this.query = query;
        this.mongooseQuery = null;
    }

    /**
     * Add filters to the query
     * @param {Object} filters - Filter object from req.query
     * @param {Array} allowedFields - Fields allowed to be filtered
     */
    filter(filters, allowedFields = []) {
        const queryObj = { ...this.query };

        // Add additional filters
        Object.keys(filters).forEach(key => {
            if (allowedFields.length === 0 || allowedFields.includes(key)) {
                // Skip pagination and sorting parameters
                if (!['page', 'limit', 'sort', 'search', 'fields'].includes(key)) {
                    queryObj[key] = filters[key];
                }
            }
        });

        this.query = queryObj;
        return this;
    }

    /**
     * Add search functionality
     * @param {String} searchTerm - Search term from req.query.search
     * @param {Array} searchFields - Fields to search in
     */
    search(searchTerm, searchFields = []) {
        if (searchTerm && searchFields.length > 0) {
            this.query.$or = searchFields.map(field => ({
                [field]: { $regex: searchTerm, $options: 'i' }
            }));
        }
        return this;
    }

    /**
     * Add user-scoped filtering
     * @param {String} userId - User ID to filter by
     * @param {String} field - Field name (default: 'user')
     */
    byUser(userId, field = 'user') {
        if (userId) {
            this.query[field] = userId;
        }
        return this;
    }

    /**
     * Add sorting
     * @param {String} sortString - Sort string from req.query.sort (e.g., '-createdAt,title')
     */
    sort(sortString = '-createdAt') {
        const sortObj = {};
        const sortFields = sortString.split(',');

        sortFields.forEach(field => {
            if (field.startsWith('-')) {
                sortObj[field.substring(1)] = -1;
            } else {
                sortObj[field] = 1;
            }
        });

        this.sortOptions = sortObj;
        return this;
    }

    /**
     * Select specific fields
     * @param {String} fields - Space or comma-separated field names
     */
    select(fields) {
        if (fields) {
            this.selectFields = fields.replace(/,/g, ' ');
        }
        return this;
    }

    /**
     * Populate related documents
     * @param {String|Object} populateOptions - Fields to populate
     */
    populate(populateOptions) {
        this.populateOptions = populateOptions;
        return this;
    }

    /**
     * Add pagination
     * @param {Number} page - Page number
     * @param {Number} limit - Items per page
     */
    paginate(page = 1, limit = 100) {
        this.page = parseInt(page);
        this.limit = parseInt(limit);
        this.skip = (this.page - 1) * this.limit;
        return this;
    }

    /**
     * Build and execute the query
     * @returns {Promise} Query results
     */
    async exec() {
        this.mongooseQuery = this.model.find(this.query);

        // Apply select
        if (this.selectFields) {
            this.mongooseQuery = this.mongooseQuery.select(this.selectFields);
        }

        // Apply populate
        if (this.populateOptions) {
            this.mongooseQuery = this.mongooseQuery.populate(this.populateOptions);
        }

        // Apply sort
        if (this.sortOptions) {
            this.mongooseQuery = this.mongooseQuery.sort(this.sortOptions);
        }

        // Apply pagination
        if (this.skip !== undefined) {
            this.mongooseQuery = this.mongooseQuery.skip(this.skip).limit(this.limit);
        }

        return await this.mongooseQuery;
    }

    /**
     * Execute query and return with pagination metadata
     * @returns {Promise<Object>} Results with pagination info
     */
    async execWithPagination() {
        const [results, total] = await Promise.all([
            this.exec(),
            this.model.countDocuments(this.query)
        ]);

        return {
            data: results,
            pagination: {
                page: this.page || 1,
                limit: this.limit || 100,
                total,
                pages: Math.ceil(total / (this.limit || 100))
            }
        };
    }

    /**
     * Count documents matching the query
     * @returns {Promise<Number>} Count
     */
    async count() {
        return await this.model.countDocuments(this.query);
    }
}

/**
 * Factory function to create a new QueryBuilder
 * @param {Model} model - Mongoose model
 * @param {Object} baseQuery - Base query object
 * @returns {QueryBuilder} New QueryBuilder instance
 */
const createQueryBuilder = (model, baseQuery = {}) => {
    return new QueryBuilder(model, baseQuery);
};

module.exports = {
    QueryBuilder,
    createQueryBuilder
};
