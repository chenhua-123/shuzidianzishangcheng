const bcrypt = require('bcryptjs');
require('dotenv').config();

const { sequelize, User, Category, Product } = require('../models');

async function initDatabase() {
  try {
    console.log('开始初始化数据库...');

    // 同步数据库（创建表）
    await sequelize.sync({ force: true });
    console.log('✓ 数据库表创建成功');

    // 创建管理员账户
    const adminPassword = await bcrypt.hash('admin123', 10);
    await User.create({
      username: 'admin',
      email: 'admin@example.com',
      password: adminPassword,
      role: 'admin',
      status: 'active'
    });
    console.log('✓ 管理员账户创建成功');
    console.log('  用户名: admin');
    console.log('  邮箱: admin@example.com');
    console.log('  密码: admin123');

    // 创建测试用户
    const userPassword = await bcrypt.hash('user123', 10);
    await User.create({
      username: 'testuser',
      email: 'user@example.com',
      password: userPassword,
      role: 'user',
      status: 'active'
    });
    console.log('✓ 测试用户创建成功');

    // 创建商品分类
    const categories = await Category.bulkCreate([
      {
        name: '软件工具',
        description: '各类软件工具和应用',
        sortOrder: 1,
        status: 'active'
      },
      {
        name: '在线课程',
        description: '视频教程和在线课程',
        sortOrder: 2,
        status: 'active'
      },
      {
        name: '电子书',
        description: '各类电子书籍',
        sortOrder: 3,
        status: 'active'
      },
      {
        name: '会员服务',
        description: '各类会员和订阅服务',
        sortOrder: 4,
        status: 'active'
      }
    ]);
    console.log('✓ 商品分类创建成功');

    // 创建示例商品
    await Product.bulkCreate([
      {
        name: 'Photoshop 2024 视频教程',
        description: '从入门到精通的完整教程',
        detailContent: '<h1>课程详情</h1><p>本课程包含100节课，总时长30小时，涵盖PS所有核心功能。</p>',
        price: 199.00,
        originalPrice: 299.00,
        stock: -1,
        categoryId: categories[1].id,
        coverImage: 'https://via.placeholder.com/400x300',
        images: ['https://via.placeholder.com/400x300', 'https://via.placeholder.com/400x300'],
        deliveryContent: '课程观看地址：https://example.com/course/ps2024\n用户名：您的邮箱\n密码：订单号后6位',
        deliveryLink: 'https://example.com/course/ps2024',
        deliveryType: 'auto',
        status: 'active',
        featured: true,
        tags: ['设计', '教程', '热门'],
        specifications: {
          '课时': '100节',
          '时长': '30小时',
          '难度': '入门到进阶'
        }
      },
      {
        name: 'Web开发完全指南（电子书）',
        description: '涵盖HTML、CSS、JavaScript、Vue、React等',
        detailContent: '<h1>书籍简介</h1><p>这是一本全面的Web开发指南...</p>',
        price: 59.00,
        originalPrice: 99.00,
        stock: -1,
        categoryId: categories[2].id,
        coverImage: 'https://via.placeholder.com/400x300',
        images: ['https://via.placeholder.com/400x300'],
        deliveryContent: '电子书下载地址：https://example.com/books/webdev.pdf\n提取码：1234',
        deliveryLink: 'https://example.com/books/webdev.pdf',
        deliveryType: 'auto',
        status: 'active',
        featured: true,
        tags: ['编程', '电子书', '畅销']
      },
      {
        name: 'ChatGPT Plus 会员 (1个月)',
        description: 'OpenAI ChatGPT Plus 会员服务',
        detailContent: '<h1>服务说明</h1><p>ChatGPT Plus会员可享受更快的响应速度...</p>',
        price: 150.00,
        stock: 50,
        categoryId: categories[3].id,
        coverImage: 'https://via.placeholder.com/400x300',
        deliveryContent: '您的ChatGPT Plus账号信息：\n邮箱：{email}\n密码：{password}\n请及时修改密码。',
        deliveryType: 'manual',
        status: 'active',
        featured: false,
        tags: ['AI', '会员', '工具']
      },
      {
        name: 'Office 2024 专业版',
        description: 'Microsoft Office 2024 完整版',
        detailContent: '<h1>产品说明</h1><p>包含Word、Excel、PowerPoint等全套组件</p>',
        price: 299.00,
        originalPrice: 499.00,
        stock: 100,
        categoryId: categories[0].id,
        coverImage: 'https://via.placeholder.com/400x300',
        deliveryContent: '产品密钥：XXXXX-XXXXX-XXXXX-XXXXX\n下载地址：https://example.com/office2024',
        deliveryLink: 'https://example.com/office2024',
        deliveryType: 'auto',
        status: 'active',
        featured: true,
        tags: ['软件', '办公', '正版']
      }
    ]);
    console.log('✓ 示例商品创建成功');

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✓ 数据库初始化完成！');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('✗ 数据库初始化失败:', error);
    process.exit(1);
  }
}

initDatabase();
