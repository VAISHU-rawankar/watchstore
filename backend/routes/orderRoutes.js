const express = require('express');
const router = express.Router();
const { createOrder, getOrders, getUserOrders, confirmPayment, deleteOrder } = require('../controllers/orderController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').post(protect, createOrder).get(protect, admin, getOrders);
router.route('/user/:userId').get(protect, getUserOrders);
router.route('/:orderId/confirm').post(protect, confirmPayment); // User or Admin? "confirmPayment" usually user or system. Let's say user or admin.
router.route('/:orderId').delete(protect, admin, deleteOrder);

module.exports = router;
