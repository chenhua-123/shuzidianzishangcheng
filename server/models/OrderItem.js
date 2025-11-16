const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  orderId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  productName: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  productImage: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  deliveryContent: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '发货内容'
  },
  deliveryLink: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '发货链接'
  },
  isDelivered: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'order_items'
});

module.exports = OrderItem;
