const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { asyncHandler } = require('../middleware/asyncHandler.middleware');

/**
 * Health Check Endpoint
 * GET /api/health
 * Returns the health status of the application and its dependencies
 */
router.get('/', asyncHandler(async (req, res) => {
    const healthCheck = {
        uptime: process.uptime(),
        message: 'OK',
        timestamp: Date.now(),
        service: 'adventure-book-api',
        checks: {
            database: 'unknown',
            memory: 'unknown',
            cpu: 'unknown'
        }
    };

    // Check database connectivity
    const dbState = mongoose.connection.readyState;
    const dbStates = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting'
    };

    healthCheck.checks.database = {
        status: dbState === 1 ? 'healthy' : 'unhealthy',
        state: dbStates[dbState],
        name: mongoose.connection.name || 'unknown'
    };

    // Check memory usage
    const memUsage = process.memoryUsage();
    const memUsageMB = {
        rss: Math.round(memUsage.rss / 1024 / 1024),
        heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
        heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
        external: Math.round(memUsage.external / 1024 / 1024)
    };

    healthCheck.checks.memory = {
        status: memUsageMB.heapUsed < 500 ? 'healthy' : 'warning',
        usage: memUsageMB,
        unit: 'MB'
    };

    // CPU usage (basic load average on Unix systems)
    if (process.platform !== 'win32') {
        const os = require('os');
        const loadAvg = os.loadavg();
        const cpuCount = os.cpus().length;

        healthCheck.checks.cpu = {
            status: loadAvg[0] < cpuCount ? 'healthy' : 'warning',
            loadAverage: {
                '1min': loadAvg[0].toFixed(2),
                '5min': loadAvg[1].toFixed(2),
                '15min': loadAvg[2].toFixed(2)
            },
            cores: cpuCount
        };
    }

    // Determine overall health status
    const isHealthy =
        healthCheck.checks.database.status === 'healthy' &&
        healthCheck.checks.memory.status !== 'critical';

    if (isHealthy) {
        res.status(200).json(healthCheck);
    } else {
        healthCheck.message = 'Degraded';
        res.status(503).json(healthCheck);
    }
}));

/**
 * Liveness Probe
 * GET /api/health/live
 * Simple endpoint for Kubernetes/Docker liveness checks
 */
router.get('/live', asyncHandler(async (_req, res) => {
    res.status(200).json({
        status: 'alive',
        timestamp: Date.now()
    });
}));

/**
 * Readiness Probe
 * GET /api/health/ready
 * Checks if the application is ready to accept traffic
 */
router.get('/ready', asyncHandler(async (_req, res) => {
    // Check if database is connected
    const dbState = mongoose.connection.readyState;

    if (dbState === 1) {
        // Perform a simple database operation to verify connectivity
        await mongoose.connection.db.admin().ping();

        res.status(200).json({
            status: 'ready',
            database: 'connected',
            timestamp: Date.now()
        });
    } else {
        res.status(503).json({
            status: 'not ready',
            database: 'not connected',
            timestamp: Date.now()
        });
    }
}));

module.exports = router;
