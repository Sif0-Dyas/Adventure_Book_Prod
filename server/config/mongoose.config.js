/**
 * MongoDB Configuration with Enhanced Security
 *
 * Security Features:
 * - Authentication required for production
 * - Connection pooling for performance
 * - Timeout configurations to prevent hanging connections
 * - Retry logic for transient failures
 * - SSL/TLS support for encrypted connections
 * - Read preference for load distribution
 * - Password encoding to handle special characters
 * - Graceful shutdown handling
 */

const mongoose = require('mongoose');
const logger = require('./logger.config');

const database = process.env.DB_NAME || 'adventure_book';
const mongoHost = process.env.DB_HOST || 'localhost';
const mongoPort = process.env.DB_PORT || '27017';
const mongoUser = process.env.MONGO_APP_USER;
const mongoPassword = process.env.MONGO_APP_PASSWORD;
const useSSL = process.env.MONGO_USE_SSL === 'true';
const replicaSet = process.env.MONGO_REPLICA_SET;

// Security check: Require authentication in production
if (process.env.NODE_ENV === 'production' && (!mongoUser || !mongoPassword)) {
    logger.error('MongoDB authentication is required in production environment');
    process.exit(1);
}

// Build MongoDB URI with authentication if credentials are provided
let mongoURI;
const authParams = [];

if (mongoUser && mongoPassword) {
    // Encode password to handle special characters
    mongoURI = `mongodb://${mongoUser}:${encodeURIComponent(mongoPassword)}@${mongoHost}:${mongoPort}/${database}`;
    authParams.push('authSource=adventure_book');
} else {
    mongoURI = `mongodb://${mongoHost}:${mongoPort}/${database}`;
    logger.warn('MongoDB authentication not configured - using unauthenticated connection');
}

// Add SSL/TLS if enabled
if (useSSL) {
    authParams.push('ssl=true');
    authParams.push('tlsAllowInvalidCertificates=false');
}

// Add replica set if configured
if (replicaSet) {
    authParams.push(`replicaSet=${replicaSet}`);
}

// Append query parameters
if (authParams.length > 0) {
    mongoURI += `?${authParams.join('&')}`;
}

// Enhanced connection options
const connectionOptions = {
    useNewUrlParser: true,
    useUnifiedTopology: true,

    // Timeout configurations
    serverSelectionTimeoutMS: 30000,  // Timeout for selecting a server
    connectTimeoutMS: 30000,           // Timeout for initial connection
    socketTimeoutMS: 45000,            // Timeout for socket operations

    // Connection pool settings
    maxPoolSize: parseInt(process.env.MONGO_MAX_POOL_SIZE) || 10,
    minPoolSize: parseInt(process.env.MONGO_MIN_POOL_SIZE) || 2,

    // Retry logic
    retryWrites: true,
    retryReads: true,

    // Read preference for load balancing
    readPreference: process.env.MONGO_READ_PREFERENCE || 'primaryPreferred',

    // Write concern for data durability
    w: process.env.NODE_ENV === 'production' ? 'majority' : 1,

    // Journal for write durability
    journal: process.env.NODE_ENV === 'production',

    // Compression for network efficiency
    compressors: ['zlib'],
    zlibCompressionLevel: 6
};

mongoose.connect(mongoURI, connectionOptions)
.then(() => {
    logger.info('Connected to Adventure Book MongoDB', {
        database,
        host: mongoHost,
        authenticated: !!(mongoUser && mongoPassword),
        ssl: useSSL,
        replicaSet: replicaSet || 'standalone',
        poolSize: connectionOptions.maxPoolSize
    });
})
.catch(err => {
    logger.error('Failed to connect to MongoDB', {
        error: err.message,
        stack: err.stack,
        // Hide credentials in logs
        mongoURI: mongoURI.replace(/\/\/.*@/, '//<credentials>@')
    });
    process.exit(1);
});

// Handle connection events
mongoose.connection.on('connected', () => {
    logger.info('Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
    logger.error('Mongoose connection error:', { error: err.message });
});

mongoose.connection.on('disconnected', () => {
    logger.warn('Mongoose disconnected from MongoDB');
});

// Graceful shutdown
process.on('SIGINT', async () => {
    try {
        await mongoose.connection.close();
        logger.info('Mongoose connection closed through app termination');
        process.exit(0);
    } catch (err) {
        logger.error('Error during mongoose shutdown:', { error: err.message });
        process.exit(1);
    }
});

module.exports = mongoose;
