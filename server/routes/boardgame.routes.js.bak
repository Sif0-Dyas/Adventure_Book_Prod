const express = require('express');
const router = express.Router();
// Import from focused controller modules
const {
    createBoardGame,
    getAllBoardGames,
    getBoardGameById,
    updateBoardGame,
    deleteBoardGame
} = require('../controllers/boardgame-crud.controller.refactored');

const {
    loanGame,
    returnGame,
    loanExpansion,
    returnExpansion,
    loanGameManually,
    returnGameManually,
    loanExpansionManually,
    returnExpansionManually,
    getLoanedGames
} = require('../controllers/boardgame-loans.controller.refactored');

const {
    getStats,
    getStatsByStatus,
    getCollectionTrends
} = require('../controllers/boardgame-stats.controller.refactored');
const { authenticate } = require('../middleware/auth.middleware');
const { enhancedCSRFProtection } = require('../middleware/csrf.middleware');

router.use(authenticate);

// State-changing routes require CSRF protection
router.post('/', enhancedCSRFProtection, createBoardGame);
router.get('/', getAllBoardGames);
router.get('/stats', getStats);
router.get('/stats/by-status', getStatsByStatus);
router.get('/stats/trends', getCollectionTrends);
router.get('/loaned-to-me', getLoanedGames);
router.get('/:id', getBoardGameById);
router.put('/:id', enhancedCSRFProtection, updateBoardGame);
router.put('/:id/loan', enhancedCSRFProtection, loanGame);
router.put('/:id/return', enhancedCSRFProtection, returnGame);
router.put('/:id/loan-manual', enhancedCSRFProtection, loanGameManually);
router.put('/:id/return-manual', enhancedCSRFProtection, returnGameManually);
router.put('/:id/loan-expansion', enhancedCSRFProtection, loanExpansion);
router.put('/:id/return-expansion', enhancedCSRFProtection, returnExpansion);
router.put('/:id/loan-expansion-manual', enhancedCSRFProtection, loanExpansionManually);
router.put('/:id/return-expansion-manual', enhancedCSRFProtection, returnExpansionManually);
router.delete('/:id', enhancedCSRFProtection, deleteBoardGame);

module.exports = router;