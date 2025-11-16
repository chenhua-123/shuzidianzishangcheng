const { Order, OrderItem, Product, User } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

// 创建订单
exports.createOrder = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { items, buyerEmail, buyerPhone, remark } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: '订单商品不能为空'
      });
    }

    // 生成订单号
    const orderNumber = 'ORD' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();

    let totalAmount = 0;
    const orderItems = [];

    // 验证商品并计算总价
    for (const item of items) {
      const product = await Product.findByPk(item.productId, { transaction: t });

      if (!product) {
        await t.rollback();
        return res.status(404).json({
          success: false,
          message: `商品不存在: ${item.productId}`
        });
      }

      if (product.status !== 'active') {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: `商品已下架: ${product.name}`
        });
      }

      // 检查库存
      if (product.stock !== -1 && product.stock < item.quantity) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: `商品库存不足: ${product.name}`
        });
      }

      const subtotal = product.price * item.quantity;
      totalAmount += parseFloat(subtotal);

      orderItems.push({
        productId: product.id,
        productName: product.name,
        productImage: product.coverImage,
        price: product.price,
        quantity: item.quantity,
        subtotal: subtotal,
        deliveryContent: product.deliveryContent,
        deliveryLink: product.deliveryLink
      });

      // 减少库存
      if (product.stock !== -1) {
        await product.decrement('stock', {
          by: item.quantity,
          transaction: t
        });
      }
    }

    // 创建订单
    const order = await Order.create({
      orderNumber,
      userId: req.user ? req.user.id : null,
      totalAmount,
      buyerEmail: buyerEmail || req.user?.email,
      buyerPhone: buyerPhone || req.user?.phone,
      remark
    }, { transaction: t });

    // 创建订单项
    for (const item of orderItems) {
      await OrderItem.create({
        ...item,
        orderId: order.id
      }, { transaction: t });
    }

    await t.commit();

    // 重新查询订单（包含关联数据）
    const createdOrder = await Order.findByPk(order.id, {
      include: [{
        model: OrderItem,
        as: 'items'
      }]
    });

    res.status(201).json({
      success: true,
      message: '订单创建成功',
      data: createdOrder
    });
  } catch (error) {
    await t.rollback();
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 获取订单列表
exports.getOrders = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      paymentStatus,
      keyword
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // 如果不是管理员，只能查看自己的订单
    if (req.user.role !== 'admin') {
      where.userId = req.user.id;
    }

    if (status) where.status = status;
    if (paymentStatus) where.paymentStatus = paymentStatus;
    if (keyword) {
      where[Op.or] = [
        { orderNumber: { [Op.like]: `%${keyword}%` } },
        { buyerEmail: { [Op.like]: `%${keyword}%` } },
        { buyerPhone: { [Op.like]: `%${keyword}%` } }
      ];
    }

    const { count, rows } = await Order.findAndCountAll({
      where,
      include: [
        {
          model: OrderItem,
          as: 'items'
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'email']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        orders: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 获取单个订单详情
exports.getOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findByPk(id, {
      include: [
        {
          model: OrderItem,
          as: 'items'
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'email', 'phone']
        }
      ]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }

    // 验证权限
    if (req.user.role !== 'admin' && order.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: '无权访问此订单'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 取消订单
exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findByPk(id, {
      include: [{ model: OrderItem, as: 'items' }]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }

    // 验证权限
    if (req.user.role !== 'admin' && order.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: '无权操作此订单'
      });
    }

    // 只能取消未支付的订单
    if (order.paymentStatus !== 'unpaid') {
      return res.status(400).json({
        success: false,
        message: '只能取消未支付的订单'
      });
    }

    const t = await sequelize.transaction();

    try {
      // 恢复库存
      for (const item of order.items) {
        const product = await Product.findByPk(item.productId, { transaction: t });
        if (product && product.stock !== -1) {
          await product.increment('stock', {
            by: item.quantity,
            transaction: t
          });
        }
      }

      // 更新订单状态
      await order.update({
        status: 'cancelled'
      }, { transaction: t });

      await t.commit();

      res.json({
        success: true,
        message: '订单已取消'
      });
    } catch (error) {
      await t.rollback();
      throw error;
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 更新订单状态（管理员）
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await Order.findByPk(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }

    await order.update({ status });

    res.json({
      success: true,
      message: '订单状态更新成功',
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 获取订单统计（管理员）
exports.getOrderStats = async (req, res) => {
  try {
    const totalOrders = await Order.count();
    const paidOrders = await Order.count({ where: { paymentStatus: 'paid' } });
    const pendingOrders = await Order.count({ where: { paymentStatus: 'unpaid' } });

    const totalRevenue = await Order.sum('totalAmount', {
      where: { paymentStatus: 'paid' }
    });

    res.json({
      success: true,
      data: {
        totalOrders,
        paidOrders,
        pendingOrders,
        totalRevenue: totalRevenue || 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
