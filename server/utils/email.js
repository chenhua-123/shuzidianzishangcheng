const nodemailer = require('nodemailer');

// 创建邮件发送器
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// 发送订单邮件（包含数字商品信息）
exports.sendOrderEmail = async (to, orderData) => {
  const { orderNumber, items, totalAmount } = orderData;

  let itemsHtml = items.map(item => `
    <tr>
      <td>${item.productName}</td>
      <td>¥${item.price}</td>
      <td>${item.quantity}</td>
      <td>¥${item.subtotal}</td>
    </tr>
    ${item.deliveryContent ? `
    <tr>
      <td colspan="4">
        <strong>商品内容：</strong><br>
        ${item.deliveryContent}
        ${item.deliveryLink ? `<br><a href="${item.deliveryLink}">下载链接</a>` : ''}
      </td>
    </tr>
    ` : ''}
  `).join('');

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: to,
    subject: `订单确认 - ${orderNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>感谢您的购买！</h2>
        <p>您的订单已支付成功，订单详情如下：</p>

        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr style="background-color: #f5f5f5;">
            <th style="padding: 10px; border: 1px solid #ddd;">商品名称</th>
            <th style="padding: 10px; border: 1px solid #ddd;">单价</th>
            <th style="padding: 10px; border: 1px solid #ddd;">数量</th>
            <th style="padding: 10px; border: 1px solid #ddd;">小计</th>
          </tr>
          ${itemsHtml}
          <tr style="font-weight: bold;">
            <td colspan="3" style="padding: 10px; border: 1px solid #ddd; text-align: right;">总计：</td>
            <td style="padding: 10px; border: 1px solid #ddd;">¥${totalAmount}</td>
          </tr>
        </table>

        <p>订单号：${orderNumber}</p>
        <p>如有任何问题，请联系客服。</p>

        <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
        <p style="color: #666; font-size: 12px;">此邮件由系统自动发送，请勿回复。</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('发送邮件失败:', error);
    return { success: false, error: error.message };
  }
};

// 发送通用邮件
exports.sendEmail = async (to, subject, html) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: to,
    subject: subject,
    html: html
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('发送邮件失败:', error);
    return { success: false, error: error.message };
  }
};
