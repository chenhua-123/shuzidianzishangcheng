const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authenticate, isAdmin, optionalAuth } = require('../middleware/auth');

// 创建支付
router.post('/wechat', optionalAuth, paymentController.createWechatPayment);
router.post('/alipay', optionalAuth, paymentController.createAlipayPayment);
router.post('/bank', optionalAuth, paymentController.createBankPayment);

// 支付回调（第三方支付平台调用）
router.post('/wechat/notify', paymentController.wechatPaymentNotify);
router.post('/alipay/notify', paymentController.alipayPaymentNotify);

// 查询支付状态
router.get('/status/:orderId', paymentController.getPaymentStatus);

// 管理员确认银行转账
router.post('/bank/:orderId/confirm', authenticate, isAdmin, paymentController.confirmBankPayment);

module.exports = router;
