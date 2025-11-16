const path = require('path');
const { uploadFile } = require('../utils/tencentCos');

// 上传单个文件
exports.uploadSingle = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: '请选择文件'
      });
    }

    // 生成COS存储路径
    const ext = path.extname(req.file.originalname);
    const filename = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${ext}`;
    const cosKey = `products/${filename}`;

    // 上传到腾讯云COS
    let fileUrl;
    if (process.env.TENCENT_SECRET_ID && process.env.TENCENT_SECRET_KEY) {
      fileUrl = await uploadFile(req.file.path, cosKey);
    } else {
      // 如果未配置腾讯云，返回本地URL
      fileUrl = `/uploads/${req.file.filename}`;
    }

    res.json({
      success: true,
      message: '上传成功',
      data: {
        url: fileUrl,
        filename: req.file.filename,
        originalname: req.file.originalname,
        size: req.file.size
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 上传多个文件
exports.uploadMultiple = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: '请选择文件'
      });
    }

    const uploadedFiles = [];

    for (const file of req.files) {
      const ext = path.extname(file.originalname);
      const filename = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${ext}`;
      const cosKey = `products/${filename}`;

      let fileUrl;
      if (process.env.TENCENT_SECRET_ID && process.env.TENCENT_SECRET_KEY) {
        fileUrl = await uploadFile(file.path, cosKey);
      } else {
        fileUrl = `/uploads/${file.filename}`;
      }

      uploadedFiles.push({
        url: fileUrl,
        filename: file.filename,
        originalname: file.originalname,
        size: file.size
      });
    }

    res.json({
      success: true,
      message: '上传成功',
      data: uploadedFiles
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
