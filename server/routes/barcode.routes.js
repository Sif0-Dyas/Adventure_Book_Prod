const express = require('express');
const upcService = require('../services/upcService');
const { asyncHandler, AppError } = require('../middleware/asyncHandler.middleware');
const router = express.Router();

// Look up board game by barcode
router.get('/lookup/:barcode', asyncHandler(async (req, res) => {
    const { barcode } = req.params;

    if (!barcode || !/^\d+$/.test(barcode)) {
        throw new AppError('Invalid barcode format. Please provide a numeric UPC/EAN code.', 400);
    }

    const result = await upcService.lookupBarcode(barcode);

    if (result.success) {
        res.json({
            success: true,
            game: result.data
        });
    } else {
        throw new AppError(result.error, 404);
    }
}));

module.exports = router;