const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticate, isAdmin } = require('../middleware/auth');

// 公开路由
router.get('/', productController.getCategories);

// 管理员路由
router.post('/', authenticate, isAdmin, productController.createCategory);
router.put('/:id', authenticate, isAdmin, productController.updateCategory);
router.delete('/:id', authenticate, isAdmin, productController.deleteCategory);

module.exports = router;
