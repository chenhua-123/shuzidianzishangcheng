const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  orderNumber: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    comment: '订单号'
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'paid', 'delivered', 'completed', 'cancelled', 'refunded'),
    defaultValue: 'pending',
    comment: '订单状态'
  },
  paymentMethod: {
    type: DataTypes.ENUM('wechat', 'alipay', 'bank'),
    allowNull: true
  },
  paymentStatus: {
    type: DataTypes.ENUM('unpaid', 'paid', 'refunded'),
    defaultValue: 'unpaid'
  },
  transactionId: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: '支付平台交易号'
  },
  paidAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  deliveredAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  buyerEmail: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  buyerPhone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  remark: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'orders'
});

module.exports = Order;
