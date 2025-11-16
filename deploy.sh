#!/bin/bash

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  数字商城系统 - 腾讯云部署脚本"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# 检查是否为root用户
if [ "$EUID" -ne 0 ]; then
    echo "请使用root权限运行此脚本"
    exit 1
fi

# 1. 更新系统
echo ""
echo "步骤 1: 更新系统..."
apt-get update
apt-get upgrade -y

# 2. 安装Node.js
echo ""
echo "步骤 2: 安装Node.js 18..."
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt-get install -y nodejs

# 3. 安装MySQL
echo ""
echo "步骤 3: 安装MySQL 8.0..."
apt-get install -y mysql-server

# 启动MySQL服务
systemctl start mysql
systemctl enable mysql

# 4. 安装Nginx
echo ""
echo "步骤 4: 安装Nginx..."
apt-get install -y nginx

# 5. 安装PM2
echo ""
echo "步骤 5: 安装PM2..."
npm install -g pm2

# 6. 创建项目目录
echo ""
echo "步骤 6: 创建项目目录..."
PROJECT_DIR="/var/www/digital-marketplace"
mkdir -p $PROJECT_DIR
cd $PROJECT_DIR

# 7. 配置MySQL数据库
echo ""
echo "步骤 7: 配置MySQL数据库..."
echo "请输入MySQL root密码:"
read -s MYSQL_ROOT_PASSWORD

mysql -u root -p$MYSQL_ROOT_PASSWORD <<EOF
CREATE DATABASE IF NOT EXISTS digital_marketplace CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'marketplace'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON digital_marketplace.* TO 'marketplace'@'localhost';
FLUSH PRIVILEGES;
EOF

echo "数据库创建成功！"

# 8. 安装项目依赖
echo ""
echo "步骤 8: 安装项目依赖..."
npm install

# 9. 构建前端
echo ""
echo "步骤 9: 构建前端应用..."
cd admin && npm install && npm run build
cd ../client && npm install && npm run build
cd ..

# 10. 配置环境变量
echo ""
echo "步骤 10: 配置环境变量..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "请编辑 .env 文件，配置数据库和其他参数"
    nano .env
fi

# 11. 初始化数据库
echo ""
echo "步骤 11: 初始化数据库..."
npm run init-db

# 12. 启动后端服务
echo ""
echo "步骤 12: 启动后端服务..."
pm2 start ecosystem.config.js
pm2 save
pm2 startup

# 13. 配置Nginx
echo ""
echo "步骤 13: 配置Nginx..."
cp nginx.conf /etc/nginx/sites-available/digital-marketplace
ln -sf /etc/nginx/sites-available/digital-marketplace /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# 测试Nginx配置
nginx -t

# 重启Nginx
systemctl restart nginx
systemctl enable nginx

# 14. 配置防火墙
echo ""
echo "步骤 14: 配置防火墙..."
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  部署完成！"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "访问地址："
echo "  用户商城: http://your-domain.com"
echo "  管理后台: http://your-domain.com/admin"
echo ""
echo "管理员账户："
echo "  邮箱: admin@example.com"
echo "  密码: admin123"
echo ""
echo "后续步骤："
echo "  1. 配置SSL证书（推荐使用Let's Encrypt）"
echo "  2. 配置腾讯云COS存储"
echo "  3. 配置支付接口（微信、支付宝）"
echo "  4. 配置邮件服务"
echo "  5. 修改默认管理员密码"
echo ""
echo "查看服务状态："
echo "  pm2 status"
echo "  pm2 logs"
echo ""
