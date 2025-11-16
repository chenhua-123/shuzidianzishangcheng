const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const upload = require('../middleware/upload');
const { authenticate, isAdmin } = require('../middleware/auth');

// 上传单个文件（管理员）
router.post('/single', authenticate, isAdmin, upload.single('file'), uploadController.uploadSingle);

// 上传多个文件（管理员）
router.post('/multiple', authenticate, isAdmin, upload.array('files', 10), uploadController.uploadMultiple);

module.exports = router;
