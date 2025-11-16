const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  detailContent: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
    comment: '详细介绍（富文本）'
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  originalPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: '原价'
  },
  stock: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '库存数量（-1表示无限）'
  },
  sales: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '销售数量'
  },
  categoryId: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  images: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: '商品图片数组'
  },
  coverImage: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '封面图'
  },
  deliveryContent: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '发货内容（购买后发送给用户）'
  },
  deliveryLink: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '发货链接'
  },
  deliveryType: {
    type: DataTypes.ENUM('auto', 'manual'),
    defaultValue: 'auto',
    comment: '发货方式：auto-自动发货，manual-手动发货'
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'soldout'),
    defaultValue: 'active'
  },
  featured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: '是否推荐'
  },
  sortOrder: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '排序'
  },
  tags: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: '标签'
  },
  specifications: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: '商品规格'
  }
}, {
  tableName: 'products'
});

module.exports = Product;
