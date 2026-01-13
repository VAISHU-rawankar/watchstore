const express = require('express');
const router = express.Router();
const { addToCart, getCart, updateCartItem, removeCartItem, clearUserCart } = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

// Note: The prompt specifies /api/cart/:userId/...
// So we use :userId prefix.
// We should probably check if req.user.id === req.params.userId in endpoints or middleware.

router.get('/:userId', protect, getCart);
router.post('/:userId/items', protect, addToCart);
router.put('/:userId/items/:itemId', protect, updateCartItem);
router.delete('/:userId/items/:itemId', protect, removeCartItem);
router.delete('/:userId/clear', protect, clearUserCart);

module.exports = router;
