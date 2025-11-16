# 数字商城系统

一个功能完整的企业级数字商品在线商城系统，支持商品管理、订单管理、多种支付方式和自动发货功能。

## 功能特性

### 核心功能
- ✅ 数字商品管理（上架、价格、库存、图片、详情）
- ✅ 商品分类管理
- ✅ 订单管理系统
- ✅ 多种支付方式（微信支付、支付宝、银行转账）
- ✅ 自动发货系统（支付成功后自动发送商品内容到邮箱）
- ✅ 用户认证和授权
- ✅ 管理后台
- ✅ 移动端商城

### 技术特点
- 前后端分离架构
- RESTful API设计
- JWT身份认证
- 腾讯云COS存储
- 响应式设计
- Docker容器化部署

## 技术栈

### 后端
- Node.js 18+
- Express 4.x
- MySQL 8.0
- Sequelize ORM
- JWT认证
- 支付SDK（微信支付、支付宝）
- 腾讯云COS SDK

### 管理后台
- Vue 3
- Element Plus
- Vue Router
- Pinia
- Axios
- Vite

### 用户商城
- Vue 3
- Vant 4
- Vue Router
- Pinia
- Axios
- Vite

## 项目结构

```
digital-marketplace/
├── server/                 # 后端服务
│   ├── config/            # 配置文件
│   ├── models/            # 数据模型
│   ├── controllers/       # 控制器
│   ├── routes/            # 路由
│   ├── middleware/        # 中间件
│   ├── utils/             # 工具函数
│   ├── scripts/           # 脚本
│   └── index.js           # 入口文件
├── admin/                 # 管理后台
│   ├── src/
│   │   ├── api/          # API接口
│   │   ├── components/   # 组件
│   │   ├── layouts/      # 布局
│   │   ├── views/        # 页面
│   │   ├── stores/       # 状态管理
│   │   ├── router/       # 路由
│   │   └── utils/        # 工具
│   └── package.json
├── client/                # 用户商城
│   ├── src/
│   │   ├── api/          # API接口
│   │   ├── views/        # 页面
│   │   ├── stores/       # 状态管理
│   │   ├── router/       # 路由
│   │   └── utils/        # 工具
│   └── package.json
├── .env.example           # 环境变量示例
├── package.json           # 项目配置
├── ecosystem.config.js    # PM2配置
├── nginx.conf             # Nginx配置
├── docker-compose.yml     # Docker配置
├── Dockerfile             # Docker镜像
└── deploy.sh              # 部署脚本
```

## 快速开始

### 环境要求
- Node.js >= 18.0.0
- MySQL >= 8.0
- npm >= 9.0.0

### 本地开发

1. **克隆项目**
```bash
git clone <repository-url>
cd digital-marketplace
```

2. **安装后端依赖**
```bash
npm install
```

3. **配置环境变量**
```bash
cp .env.example .env
# 编辑 .env 文件，配置数据库和其他参数
```

4. **初始化数据库**
```bash
npm run init-db
```

5. **启动后端服务**
```bash
npm run dev
```

6. **启动管理后台**
```bash
cd admin
npm install
npm run dev
```

7. **启动用户商城**
```bash
cd client
npm install
npm run dev
```

### 访问地址
- 后端API: http://localhost:3000
- 管理后台: http://localhost:8080
- 用户商城: http://localhost:8081

### 默认账户
- 管理员邮箱: admin@example.com
- 管理员密码: admin123

## 腾讯云部署

### 准备工作

1. **购买腾讯云服务器（CVM）**
   - 推荐配置：2核4G，带宽3Mbps
   - 操作系统：Ubuntu 20.04 LTS

2. **购买域名并备案**

3. **申请SSL证书**
   - 可使用腾讯云免费SSL证书
   - 或使用Let's Encrypt免费证书

4. **开通腾讯云COS**
   - 创建存储桶
   - 获取SecretId和SecretKey

5. **申请支付接口**
   - 微信支付商户号
   - 支付宝商户号

### 自动部署

1. **上传项目到服务器**
```bash
scp -r digital-marketplace root@your-server-ip:/var/www/
```

2. **运行部署脚本**
```bash
ssh root@your-server-ip
cd /var/www/digital-marketplace
chmod +x deploy.sh
./deploy.sh
```

3. **配置域名解析**
   - 在腾讯云DNS控制台添加A记录
   - 将域名指向服务器IP

4. **配置SSL证书**
```bash
# 使用Let's Encrypt
apt-get install certbot python3-certbot-nginx
certbot --nginx -d your-domain.com -d www.your-domain.com
```

5. **配置支付接口**
   - 编辑 .env 文件
   - 填写微信支付和支付宝的配置信息
   - 上传支付证书到 certificates 目录

### 手动部署

详细的手动部署步骤请参考 [部署文档](./DEPLOYMENT.md)

## 配置说明

### 环境变量

```env
# 服务器配置
PORT=3000
NODE_ENV=production

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=digital_marketplace
DB_USER=marketplace
DB_PASSWORD=your_password

# JWT配置
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d

# 腾讯云COS
TENCENT_SECRET_ID=your_secret_id
TENCENT_SECRET_KEY=your_secret_key
TENCENT_COS_BUCKET=your-bucket
TENCENT_COS_REGION=ap-guangzhou

# 微信支付
WECHAT_APP_ID=your_app_id
WECHAT_MCH_ID=your_mch_id
WECHAT_API_V3_KEY=your_api_v3_key
WECHAT_SERIAL_NO=your_serial_no
WECHAT_PRIVATE_KEY_PATH=./certificates/wechat_key.pem
WECHAT_NOTIFY_URL=https://your-domain.com/api/payment/wechat/notify

# 支付宝
ALIPAY_APP_ID=your_app_id
ALIPAY_PRIVATE_KEY=your_private_key
ALIPAY_PUBLIC_KEY=alipay_public_key
ALIPAY_NOTIFY_URL=https://your-domain.com/api/payment/alipay/notify

# 邮件配置
EMAIL_HOST=smtp.qq.com
EMAIL_PORT=465
EMAIL_USER=your_email@qq.com
EMAIL_PASSWORD=your_password
```

## API文档

### 认证相关
- POST `/api/auth/register` - 用户注册
- POST `/api/auth/login` - 用户登录
- GET `/api/auth/me` - 获取当前用户信息

### 商品相关
- GET `/api/products` - 获取商品列表
- GET `/api/products/:id` - 获取商品详情
- POST `/api/products` - 创建商品（管理员）
- PUT `/api/products/:id` - 更新商品（管理员）
- DELETE `/api/products/:id` - 删除商品（管理员）

### 订单相关
- POST `/api/orders` - 创建订单
- GET `/api/orders` - 获取订单列表
- GET `/api/orders/:id` - 获取订单详情
- POST `/api/orders/:id/cancel` - 取消订单

### 支付相关
- POST `/api/payment/wechat` - 创建微信支付
- POST `/api/payment/alipay` - 创建支付宝支付
- POST `/api/payment/bank` - 创建银行转账
- GET `/api/payment/status/:orderId` - 查询支付状态

## 常见问题

### 1. 数据库连接失败
- 检查MySQL服务是否启动
- 检查.env文件中的数据库配置
- 确认数据库用户权限

### 2. 支付回调失败
- 确认回调URL可以公网访问
- 检查支付配置是否正确
- 查看后端日志排查错误

### 3. 文件上传失败
- 检查uploads目录权限
- 检查腾讯云COS配置
- 确认文件大小不超过限制

### 4. 邮件发送失败
- 检查SMTP配置
- 确认邮箱开启SMTP服务
- 检查邮箱授权码

## 安全建议

1. **生产环境必须修改**
   - 默认管理员密码
   - JWT_SECRET
   - 数据库密码

2. **启用HTTPS**
   - 配置SSL证书
   - 强制HTTPS访问

3. **定期备份**
   - 数据库定期备份
   - 上传文件定期备份

4. **监控日志**
   - 定期查看错误日志
   - 监控异常订单

## 维护和监控

### 查看服务状态
```bash
pm2 status
pm2 logs
```

### 重启服务
```bash
pm2 restart digital-marketplace-api
```

### 数据库备份
```bash
mysqldump -u root -p digital_marketplace > backup_$(date +%Y%m%d).sql
```

### 查看Nginx日志
```bash
tail -f /var/log/nginx/digital-marketplace-access.log
tail -f /var/log/nginx/digital-marketplace-error.log
```

## 开发团队

如需技术支持或定制开发，请联系开发团队。

## 许可证

MIT License

## 更新日志

### v1.0.0 (2025-01-01)
- 初始版本发布
- 完整的商城功能
- 支持多种支付方式
- 自动发货系统
