const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate, isAdmin, optionalAuth } = require('../middleware/auth');

// 创建订单（可选认证，支持游客下单）
router.post('/', optionalAuth, orderController.createOrder);

// 需要认证的路由
router.get('/', authenticate, orderController.getOrders);
router.get('/:id', authenticate, orderController.getOrder);
router.post('/:id/cancel', authenticate, orderController.cancelOrder);

// 管理员路由
router.put('/:id/status', authenticate, isAdmin, orderController.updateOrderStatus);
router.get('/stats/overview', authenticate, isAdmin, orderController.getOrderStats);

module.exports = router;
