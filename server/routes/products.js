const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticate, isAdmin } = require('../middleware/auth');

// 公开路由
router.get('/', productController.getProducts);
router.get('/:id', productController.getProduct);

// 管理员路由
router.post('/', authenticate, isAdmin, productController.createProduct);
router.put('/:id', authenticate, isAdmin, productController.updateProduct);
router.delete('/:id', authenticate, isAdmin, productController.deleteProduct);
router.post('/batch/status', authenticate, isAdmin, productController.batchUpdateStatus);

module.exports = router;
