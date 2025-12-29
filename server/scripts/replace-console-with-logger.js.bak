#!/usr/bin/env node

/**
 * Script to replace console.log/error/warn with winston logger
 * Usage: node scripts/replace-console-with-logger.js
 */

const fs = require('fs');
const path = require('path');

const filesToUpdate = [
    '../services/bggSearchService.js',
    '../services/upcService.js',
    '../utils/jwt.js',
    '../utils/responseHelpers.js',
    '../controllers/user.controller.js',
    '../controllers/boardgame.controller.js',
    '../controllers/boardgame-stats.controller.js',
    '../routes/barcode.routes.js',
    '../routes/bgg.routes.js'
];

function replaceConsoleInFile(filePath) {
    const fullPath = path.join(__dirname, filePath);

    if (!fs.existsSync(fullPath)) {
        console.log(`File not found: ${fullPath}`);
        return;
    }

    let content = fs.readFileSync(fullPath, 'utf8');
    const originalContent = content;

    // Check if logger is already imported
    const hasLoggerImport = content.includes("require('../config/logger.config')") ||
                           content.includes("require('./config/logger.config')");

    // Add logger import if not present
    if (!hasLoggerImport) {
        // Determine the correct relative path to logger.config
        const depth = filePath.split('/').filter(p => p === '..').length;
        const loggerPath = depth === 1 ? './config/logger.config' : '../config/logger.config';

        // Find the last require statement
        const requireRegex = /const .* = require\([^)]+\);/g;
        const matches = content.match(requireRegex);

        if (matches && matches.length > 0) {
            const lastRequire = matches[matches.length - 1];
            content = content.replace(
                lastRequire,
                `${lastRequire}\nconst logger = require('${loggerPath}');`
            );
        }
    }

    // Replace console.log -> logger.info (but preserve debugging statements)
    content = content.replace(
        /console\.log\(/g,
        'logger.debug('
    );

    // Replace console.error -> logger.error
    content = content.replace(
        /console\.error\(/g,
        'logger.error('
    );

    // Replace console.warn -> logger.warn
    content = content.replace(
        /console\.warn\(/g,
        'logger.warn('
    );

    // Only write if content changed
    if (content !== originalContent) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`✓ Updated: ${filePath}`);
    } else {
        console.log(`- No changes: ${filePath}`);
    }
}

console.log('Replacing console statements with logger...\n');

filesToUpdate.forEach(file => {
    try {
        replaceConsoleInFile(file);
    } catch (error) {
        console.error(`Error processing ${file}:`, error.message);
    }
});

console.log('\nDone!');
