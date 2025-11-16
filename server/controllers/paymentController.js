const { Order, OrderItem, Payment, Product } = require('../models');
const sequelize = require('../config/database');
const { sendOrderEmail } = require('../utils/email');
const WechatPay = require('wechatpay-node-v3');
const AlipaySdk = require('alipay-sdk').default;
const AlipayFormData = require('alipay-sdk/lib/form').default;

// 初始化微信支付
const wechatPay = new WechatPay({
  appid: process.env.WECHAT_APP_ID,
  mchid: process.env.WECHAT_MCH_ID,
  private_key: process.env.WECHAT_PRIVATE_KEY_PATH,
  serial_no: process.env.WECHAT_SERIAL_NO,
  apiv3_private_key: process.env.WECHAT_API_V3_KEY,
  notify_url: process.env.WECHAT_NOTIFY_URL
});

// 初始化支付宝
const alipaySdk = new AlipaySdk({
  appId: process.env.ALIPAY_APP_ID,
  privateKey: process.env.ALIPAY_PRIVATE_KEY,
  alipayPublicKey: process.env.ALIPAY_PUBLIC_KEY,
  gateway: process.env.ALIPAY_GATEWAY,
  timeout: 5000,
  camelCase: true
});

// 创建微信支付订单
exports.createWechatPayment = async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findByPk(orderId, {
      include: [{ model: OrderItem, as: 'items' }]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }

    // 验证订单权限
    if (req.user && order.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: '无权操作此订单'
      });
    }

    // 检查订单状态
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({
        success: false,
        message: '订单已支付'
      });
    }

    // 创建支付记录
    const payment = await Payment.create({
      orderId: order.id,
      paymentMethod: 'wechat',
      amount: order.totalAmount,
      status: 'pending'
    });

    // 调用微信支付API创建订单
    const paymentParams = {
      description: `订单${order.orderNumber}`,
      out_trade_no: order.orderNumber,
      amount: {
        total: Math.round(order.totalAmount * 100), // 转换为分
        currency: 'CNY'
      },
      scene_info: {
        payer_client_ip: req.ip
      }
    };

    // 这里需要根据实际场景选择支付方式（Native、JSAPI、H5等）
    // 以下是Native支付示例（扫码支付）
    const result = await wechatPay.transactions_native(paymentParams);

    res.json({
      success: true,
      data: {
        paymentId: payment.id,
        qrCode: result.code_url, // 微信支付二维码链接
        orderNumber: order.orderNumber,
        amount: order.totalAmount
      }
    });
  } catch (error) {
    console.error('微信支付创建失败:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 微信支付回调
exports.wechatPaymentNotify = async (req, res) => {
  try {
    // 验证回调签名
    const result = wechatPay.decipher_gcm(
      req.body.resource.ciphertext,
      req.body.resource.associated_data,
      req.body.resource.nonce
    );

    const paymentData = JSON.parse(result);

    if (paymentData.trade_state === 'SUCCESS') {
      const orderNumber = paymentData.out_trade_no;
      const transactionId = paymentData.transaction_id;

      const order = await Order.findOne({
        where: { orderNumber },
        include: [{ model: OrderItem, as: 'items' }]
      });

      if (order && order.paymentStatus === 'unpaid') {
        const t = await sequelize.transaction();

        try {
          // 更新订单状态
          await order.update({
            paymentStatus: 'paid',
            paymentMethod: 'wechat',
            transactionId: transactionId,
            paidAt: new Date(),
            status: 'paid'
          }, { transaction: t });

          // 更新支付记录
          await Payment.update({
            status: 'success',
            transactionId: transactionId,
            paymentData: paymentData,
            paidAt: new Date()
          }, {
            where: { orderId: order.id, paymentMethod: 'wechat', status: 'pending' },
            transaction: t
          });

          // 增加商品销量
          for (const item of order.items) {
            await Product.increment('sales', {
              by: item.quantity,
              where: { id: item.productId },
              transaction: t
            });
          }

          await t.commit();

          // 自动发货：发送邮件
          if (order.buyerEmail) {
            await sendOrderEmail(order.buyerEmail, {
              orderNumber: order.orderNumber,
              items: order.items,
              totalAmount: order.totalAmount
            });

            // 更新订单为已发货
            await order.update({
              status: 'delivered',
              deliveredAt: new Date()
            });
          }
        } catch (error) {
          await t.rollback();
          throw error;
        }
      }
    }

    // 返回成功响应给微信
    res.json({
      code: 'SUCCESS',
      message: '成功'
    });
  } catch (error) {
    console.error('微信支付回调处理失败:', error);
    res.status(500).json({
      code: 'FAIL',
      message: error.message
    });
  }
};

// 创建支付宝支付订单
exports.createAlipayPayment = async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findByPk(orderId, {
      include: [{ model: OrderItem, as: 'items' }]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }

    // 验证订单权限
    if (req.user && order.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: '无权操作此订单'
      });
    }

    // 检查订单状态
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({
        success: false,
        message: '订单已支付'
      });
    }

    // 创建支付记录
    const payment = await Payment.create({
      orderId: order.id,
      paymentMethod: 'alipay',
      amount: order.totalAmount,
      status: 'pending'
    });

    // 构建支付宝支付参数
    const formData = new AlipayFormData();
    formData.setMethod('get');
    formData.addField('returnUrl', process.env.ALIPAY_RETURN_URL);
    formData.addField('notifyUrl', process.env.ALIPAY_NOTIFY_URL);
    formData.addField('bizContent', {
      outTradeNo: order.orderNumber,
      productCode: 'FAST_INSTANT_TRADE_PAY',
      totalAmount: order.totalAmount.toString(),
      subject: `订单${order.orderNumber}`,
      body: order.items.map(item => item.productName).join(', ')
    });

    // 生成支付链接
    const paymentUrl = await alipaySdk.exec(
      'alipay.trade.page.pay',
      {},
      { formData }
    );

    res.json({
      success: true,
      data: {
        paymentId: payment.id,
        paymentUrl: paymentUrl, // 支付宝支付页面URL
        orderNumber: order.orderNumber,
        amount: order.totalAmount
      }
    });
  } catch (error) {
    console.error('支付宝支付创建失败:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 支付宝支付回调
exports.alipayPaymentNotify = async (req, res) => {
  try {
    // 验证签名
    const signValid = alipaySdk.checkNotifySign(req.body);

    if (!signValid) {
      return res.send('fail');
    }

    const { trade_status, out_trade_no, trade_no } = req.body;

    if (trade_status === 'TRADE_SUCCESS' || trade_status === 'TRADE_FINISHED') {
      const order = await Order.findOne({
        where: { orderNumber: out_trade_no },
        include: [{ model: OrderItem, as: 'items' }]
      });

      if (order && order.paymentStatus === 'unpaid') {
        const t = await sequelize.transaction();

        try {
          // 更新订单状态
          await order.update({
            paymentStatus: 'paid',
            paymentMethod: 'alipay',
            transactionId: trade_no,
            paidAt: new Date(),
            status: 'paid'
          }, { transaction: t });

          // 更新支付记录
          await Payment.update({
            status: 'success',
            transactionId: trade_no,
            paymentData: req.body,
            paidAt: new Date()
          }, {
            where: { orderId: order.id, paymentMethod: 'alipay', status: 'pending' },
            transaction: t
          });

          // 增加商品销量
          for (const item of order.items) {
            await Product.increment('sales', {
              by: item.quantity,
              where: { id: item.productId },
              transaction: t
            });
          }

          await t.commit();

          // 自动发货：发送邮件
          if (order.buyerEmail) {
            await sendOrderEmail(order.buyerEmail, {
              orderNumber: order.orderNumber,
              items: order.items,
              totalAmount: order.totalAmount
            });

            // 更新订单为已发货
            await order.update({
              status: 'delivered',
              deliveredAt: new Date()
            });
          }
        } catch (error) {
          await t.rollback();
          throw error;
        }
      }
    }

    // 返回成功响应给支付宝
    res.send('success');
  } catch (error) {
    console.error('支付宝支付回调处理失败:', error);
    res.send('fail');
  }
};

// 查询订单支付状态
exports.getPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findByPk(orderId, {
      include: [
        {
          model: Payment,
          as: 'payments'
        }
      ]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }

    res.json({
      success: true,
      data: {
        orderNumber: order.orderNumber,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        amount: order.totalAmount,
        paidAt: order.paidAt,
        payments: order.payments
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 银行卡支付（模拟）
exports.createBankPayment = async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findByPk(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }

    // 验证订单权限
    if (req.user && order.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: '无权操作此订单'
      });
    }

    // 检查订单状态
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({
        success: false,
        message: '订单已支付'
      });
    }

    // 创建支付记录
    const payment = await Payment.create({
      orderId: order.id,
      paymentMethod: 'bank',
      amount: order.totalAmount,
      status: 'pending'
    });

    // 这里返回银行转账信息
    res.json({
      success: true,
      message: '请通过以下银行账户完成转账',
      data: {
        paymentId: payment.id,
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
        bankInfo: {
          bankName: '中国工商银行',
          accountName: '某某公司',
          accountNumber: '1234 5678 9012 3456',
          remark: `请备注订单号: ${order.orderNumber}`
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

// 手动确认银行转账（管理员）
exports.confirmBankPayment = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { transactionId } = req.body;

    const order = await Order.findByPk(orderId, {
      include: [{ model: OrderItem, as: 'items' }]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }

    if (order.paymentStatus === 'paid') {
      return res.status(400).json({
        success: false,
        message: '订单已支付'
      });
    }

    const t = await sequelize.transaction();

    try {
      // 更新订单状态
      await order.update({
        paymentStatus: 'paid',
        paymentMethod: 'bank',
        transactionId: transactionId,
        paidAt: new Date(),
        status: 'paid'
      }, { transaction: t });

      // 更新支付记录
      await Payment.update({
        status: 'success',
        transactionId: transactionId,
        paidAt: new Date()
      }, {
        where: { orderId: order.id, paymentMethod: 'bank', status: 'pending' },
        transaction: t
      });

      // 增加商品销量
      for (const item of order.items) {
        await Product.increment('sales', {
          by: item.quantity,
          where: { id: item.productId },
          transaction: t
        });
      }

      await t.commit();

      // 自动发货：发送邮件
      if (order.buyerEmail) {
        await sendOrderEmail(order.buyerEmail, {
          orderNumber: order.orderNumber,
          items: order.items,
          totalAmount: order.totalAmount
        });

        // 更新订单为已发货
        await order.update({
          status: 'delivered',
          deliveredAt: new Date()
        });
      }

      res.json({
        success: true,
        message: '支付确认成功，已自动发货'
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
