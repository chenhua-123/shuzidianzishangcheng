const COS = require('cos-nodejs-sdk-v5');
const fs = require('fs');
const path = require('path');

// 初始化腾讯云COS
const cos = new COS({
  SecretId: process.env.TENCENT_SECRET_ID,
  SecretKey: process.env.TENCENT_SECRET_KEY
});

const Bucket = process.env.TENCENT_COS_BUCKET;
const Region = process.env.TENCENT_COS_REGION;

// 上传文件到腾讯云COS
exports.uploadFile = (filePath, key) => {
  return new Promise((resolve, reject) => {
    cos.putObject({
      Bucket: Bucket,
      Region: Region,
      Key: key,
      Body: fs.createReadStream(filePath),
      ContentLength: fs.statSync(filePath).size
    }, (err, data) => {
      if (err) {
        reject(err);
      } else {
        const url = `https://${data.Location}`;
        resolve(url);
      }
    });
  });
};

// 删除文件
exports.deleteFile = (key) => {
  return new Promise((resolve, reject) => {
    cos.deleteObject({
      Bucket: Bucket,
      Region: Region,
      Key: key
    }, (err, data) => {
      if (err) {
        reject(err);
      } else {
        resolve(data);
      }
    });
  });
};

// 获取文件访问URL
exports.getFileUrl = (key) => {
  return `https://${Bucket}.cos.${Region}.myqcloud.com/${key}`;
};
