// Handle uncaught exceptions at the very top
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err.message);
    console.error('Stack:', err.stack);
    process.exit(1);
});

// Handle unhandled rejections
process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err.message);
    console.error('Stack:', err.stack);
    process.exit(1);
});

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const logger = require('./config/logger.config');
const { requestLogger } = require('./middleware/logging.middleware');
const { globalErrorHandler } = require('./middleware/asyncHandler.middleware');

const app = express();
const PORT = process.env.PORT || 8000;

// Security middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'", "https://boardgamegeek.com"]
        }
    },
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
    }
}));

// Rate limiting
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // Limit each IP to 1000 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 login attempts per windowMs
    message: 'Too many authentication attempts, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});

app.use(generalLimiter);

// CORS configuration
const getCorsOrigins = () => {
    if (process.env.NODE_ENV === 'production') {
        // In production, use CLIENT_URL from environment variable
        const clientUrl = process.env.CLIENT_URL;
        if (!clientUrl) {
            logger.warn('CLIENT_URL not set in production - CORS may fail');
            return [];
        }
        // Support multiple origins separated by comma
        return clientUrl.split(',').map(url => url.trim());
    }
    // Development origins
    return ['http://localhost:3000', 'http://localhost:3001'];
};

app.use(cors({
    origin: getCorsOrigins(),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Session-Token']
}));

// Cookie parser middleware
app.use(cookieParser());

// Body parsing middleware with size limits
app.use(express.json({
    limit: '10mb',
    strict: true
}));
app.use(express.urlencoded({
    extended: true,
    limit: '10mb',
    parameterLimit: 1000
}));

// Request logging middleware
app.use(requestLogger);

require('./config/mongoose.config');

const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const boardGameRoutes = require('./routes/boardgame.routes');
const barcodeRoutes = require('./routes/barcode.routes');
const bggRoutes = require('./routes/bgg.routes');
const friendsRoutes = require('./routes/friends.routes');
const adminRoutes = require('./routes/admin.routes');
const { getCSRFToken } = require('./middleware/csrf.middleware');

// Health check endpoints (no rate limiting or authentication required)
app.use('/api/health', healthRoutes);

// CSRF token endpoint (no authentication required)
app.get('/api/csrf-token', getCSRFToken);

// Apply authentication rate limiting to auth routes
app.use('/api/users/register', authLimiter);
app.use('/api/users/login', authLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/boardgames', boardGameRoutes);
app.use('/api/barcode', barcodeRoutes);
app.use('/api/bgg', bggRoutes);
app.use('/api/friends', friendsRoutes);
app.use('/api/admin', adminRoutes);

// Global error handling middleware (must be last)
app.use(globalErrorHandler);

app.listen(PORT, '0.0.0.0', (err) => {
    if (err) {
        logger.error('Failed to start server:', {
            error: err.message,
            stack: err.stack
        });
        process.exit(1);
    }
    logger.info(`Adventure Book server running on port ${PORT}`, {
        port: PORT,
        environment: process.env.NODE_ENV || 'development'
    });
});