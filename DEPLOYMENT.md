# 腾讯云部署详细指南

本文档详细介绍如何在腾讯云服务器上部署数字商城系统。

## 一、准备工作

### 1.1 购买腾讯云服务器

1. 登录腾讯云控制台
2. 进入云服务器CVM页面
3. 选择配置：
   - **地域**: 选择离目标用户最近的地域
   - **机型**: 标准型S5
   - **CPU内存**: 2核4GB（最低配置）或4核8GB（推荐）
   - **操作系统**: Ubuntu 20.04 LTS 64位
   - **公网带宽**: 3Mbps或按需选择
   - **系统盘**: 50GB高性能云硬盘
   - **数据盘**: 100GB云硬盘（可选）

### 1.2 域名准备

1. 购买域名（腾讯云或其他域名注册商）
2. 完成域名实名认证
3. 完成ICP备案（中国大陆服务器必须）
4. 配置域名解析：
   ```
   类型: A
   主机记录: @
   记录值: 服务器公网IP
   TTL: 600

   类型: A
   主机记录: www
   记录值: 服务器公网IP
   TTL: 600
   ```

### 1.3 申请SSL证书

**方式一：腾讯云免费证书**
1. 进入SSL证书管理控制台
2. 申请免费证书（DV型，1年有效期）
3. 验证域名所有权
4. 下载Nginx格式证书

**方式二：Let's Encrypt（推荐）**
```bash
# 安装certbot
apt-get install certbot python3-certbot-nginx

# 申请证书
certbot --nginx -d your-domain.com -d www.your-domain.com

# 自动续期
certbot renew --dry-run
```

### 1.4 开通腾讯云COS

1. 进入对象存储COS控制台
2. 创建存储桶：
   - **名称**: digital-marketplace-xxxx
   - **所属地域**: 与服务器相同地域
   - **访问权限**: 公有读私有写
3. 获取密钥：
   - 进入访问管理控制台
   - API密钥管理
   - 新建密钥，获取SecretId和SecretKey

### 1.5 申请支付接口

**微信支付**
1. 注册微信支付商户号：https://pay.weixin.qq.com
2. 完成商户认证
3. 配置API密钥
4. 下载API证书
5. 配置支付授权目录

**支付宝**
1. 注册支付宝商家账号：https://open.alipay.com
2. 创建应用
3. 配置应用公钥
4. 获取支付宝公钥
5. 配置回调地址

## 二、服务器初始化

### 2.1 连接服务器

```bash
# 使用SSH连接
ssh root@your-server-ip

# 首次连接需要修改密码
passwd
```

### 2.2 更新系统

```bash
# 更新软件源
apt-get update

# 升级已安装软件
apt-get upgrade -y

# 安装基础工具
apt-get install -y curl wget git vim unzip
```

### 2.3 配置防火墙

```bash
# 安装UFW
apt-get install -y ufw

# 允许SSH
ufw allow 22/tcp

# 允许HTTP和HTTPS
ufw allow 80/tcp
ufw allow 443/tcp

# 启用防火墙
ufw --force enable

# 查看状态
ufw status
```

### 2.4 配置时区

```bash
# 设置时区为上海
timedatectl set-timezone Asia/Shanghai

# 验证时区
date
```

## 三、安装软件环境

### 3.1 安装Node.js

```bash
# 添加Node.js 18.x仓库
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -

# 安装Node.js
apt-get install -y nodejs

# 验证安装
node -v  # 应显示 v18.x.x
npm -v   # 应显示 9.x.x
```

### 3.2 安装MySQL

```bash
# 安装MySQL 8.0
apt-get install -y mysql-server

# 启动MySQL
systemctl start mysql
systemctl enable mysql

# 安全配置
mysql_secure_installation
# 设置root密码
# 移除匿名用户
# 禁止root远程登录
# 删除测试数据库

# 创建数据库和用户
mysql -u root -p
```

```sql
-- 创建数据库
CREATE DATABASE digital_marketplace CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 创建用户
CREATE USER 'marketplace'@'localhost' IDENTIFIED BY 'your_secure_password_here';

-- 授权
GRANT ALL PRIVILEGES ON digital_marketplace.* TO 'marketplace'@'localhost';
FLUSH PRIVILEGES;

-- 退出
EXIT;
```

### 3.3 安装Nginx

```bash
# 安装Nginx
apt-get install -y nginx

# 启动Nginx
systemctl start nginx
systemctl enable nginx

# 验证安装
nginx -v
```

### 3.4 安装PM2

```bash
# 全局安装PM2
npm install -g pm2

# 验证安装
pm2 -v
```

## 四、部署应用

### 4.1 上传代码

**方式一：使用Git（推荐）**
```bash
# 创建项目目录
mkdir -p /var/www
cd /var/www

# 克隆代码
git clone <your-repository-url> digital-marketplace
cd digital-marketplace
```

**方式二：使用SCP上传**
```bash
# 在本地执行
scp -r digital-marketplace root@your-server-ip:/var/www/
```

### 4.2 配置环境变量

```bash
cd /var/www/digital-marketplace

# 复制配置文件
cp .env.example .env

# 编辑配置
nano .env
```

配置示例：
```env
# 服务器配置
PORT=3000
NODE_ENV=production

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=digital_marketplace
DB_USER=marketplace
DB_PASSWORD=your_secure_password_here

# JWT配置
JWT_SECRET=your_random_jwt_secret_key_minimum_32_characters
JWT_EXPIRES_IN=7d

# 腾讯云COS配置
TENCENT_SECRET_ID=AKIDxxxxxxxxxxxxxxxx
TENCENT_SECRET_KEY=xxxxxxxxxxxxxxxx
TENCENT_COS_BUCKET=digital-marketplace-1234567890
TENCENT_COS_REGION=ap-guangzhou

# 微信支付配置
WECHAT_APP_ID=wxxxxxxxxxxxxxxxxx
WECHAT_MCH_ID=1234567890
WECHAT_API_V3_KEY=your_api_v3_key_here
WECHAT_SERIAL_NO=your_certificate_serial_number
WECHAT_PRIVATE_KEY_PATH=/var/www/digital-marketplace/certificates/wechat_key.pem
WECHAT_NOTIFY_URL=https://your-domain.com/api/payment/wechat/notify

# 支付宝配置
ALIPAY_APP_ID=2021xxxxxxxxxxxxxxxx
ALIPAY_PRIVATE_KEY=your_rsa_private_key
ALIPAY_PUBLIC_KEY=alipay_rsa_public_key
ALIPAY_NOTIFY_URL=https://your-domain.com/api/payment/alipay/notify
ALIPAY_RETURN_URL=https://your-domain.com/payment/success
ALIPAY_GATEWAY=https://openapi.alipay.com/gateway.do

# 邮件配置
EMAIL_HOST=smtp.qq.com
EMAIL_PORT=465
EMAIL_USER=your_email@qq.com
EMAIL_PASSWORD=your_email_auth_code
EMAIL_FROM=数字商城 <your_email@qq.com>

# 前端地址
ADMIN_URL=https://your-domain.com/admin
CLIENT_URL=https://your-domain.com
```

### 4.3 上传支付证书

```bash
# 创建证书目录
mkdir -p /var/www/digital-marketplace/certificates

# 上传微信支付证书
# 将下载的证书文件上传到 certificates 目录
# apiclient_key.pem -> wechat_key.pem
```

### 4.4 安装依赖

```bash
cd /var/www/digital-marketplace

# 安装后端依赖
npm install --production

# 安装管理后台依赖
cd admin
npm install
cd ..

# 安装用户商城依赖
cd client
npm install
cd ..
```

### 4.5 构建前端

```bash
# 构建管理后台
cd admin
npm run build
cd ..

# 构建用户商城
cd client
npm run build
cd ..
```

### 4.6 初始化数据库

```bash
# 运行初始化脚本
npm run init-db
```

### 4.7 启动后端服务

```bash
# 使用PM2启动
pm2 start ecosystem.config.js

# 保存PM2进程列表
pm2 save

# 设置PM2开机自启
pm2 startup
# 按照提示执行命令

# 查看服务状态
pm2 status

# 查看日志
pm2 logs
```

### 4.8 配置Nginx

```bash
# 复制Nginx配置
cp /var/www/digital-marketplace/nginx.conf /etc/nginx/sites-available/digital-marketplace

# 编辑配置文件
nano /etc/nginx/sites-available/digital-marketplace
```

修改以下内容：
- 替换 `your-domain.com` 为实际域名
- 替换SSL证书路径为实际路径
- 检查项目路径是否正确

```bash
# 创建软链接
ln -s /etc/nginx/sites-available/digital-marketplace /etc/nginx/sites-enabled/

# 删除默认配置
rm /etc/nginx/sites-enabled/default

# 测试配置
nginx -t

# 重启Nginx
systemctl restart nginx
```

## 五、配置SSL证书

### 使用Let's Encrypt

```bash
# 安装certbot
apt-get install -y certbot python3-certbot-nginx

# 申请证书（自动配置Nginx）
certbot --nginx -d your-domain.com -d www.your-domain.com

# 测试自动续期
certbot renew --dry-run

# 添加定时任务自动续期
crontab -e
```

添加以下内容：
```
0 3 * * * /usr/bin/certbot renew --quiet
```

### 使用腾讯云证书

```bash
# 创建SSL目录
mkdir -p /etc/nginx/ssl

# 上传证书文件
# 上传 your-domain.com.crt 和 your-domain.com.key 到 /etc/nginx/ssl/

# 修改Nginx配置中的证书路径
nano /etc/nginx/sites-available/digital-marketplace
```

修改SSL配置：
```nginx
ssl_certificate /etc/nginx/ssl/your-domain.com.crt;
ssl_certificate_key /etc/nginx/ssl/your-domain.com.key;
```

```bash
# 重启Nginx
systemctl restart nginx
```

## 六、测试和验证

### 6.1 测试访问

```bash
# 测试后端API
curl http://localhost:3000/api/health

# 应返回
# {"success":true,"message":"API服务运行正常","timestamp":"..."}
```

浏览器访问：
- https://your-domain.com - 用户商城
- https://your-domain.com/admin - 管理后台
- https://your-domain.com/api/health - API健康检查

### 6.2 测试支付

1. 登录管理后台
2. 创建测试商品
3. 在用户商城下单
4. 测试各种支付方式

### 6.3 测试自动发货

1. 完成支付流程
2. 检查买家邮箱是否收到商品内容
3. 查看订单状态是否更新为"已发货"

## 七、监控和维护

### 7.1 查看日志

```bash
# PM2日志
pm2 logs

# Nginx访问日志
tail -f /var/log/nginx/digital-marketplace-access.log

# Nginx错误日志
tail -f /var/log/nginx/digital-marketplace-error.log

# MySQL日志
tail -f /var/log/mysql/error.log
```

### 7.2 数据库备份

创建备份脚本：
```bash
nano /root/backup-db.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/mysql"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="digital_marketplace"
DB_USER="marketplace"
DB_PASS="your_password"

mkdir -p $BACKUP_DIR

mysqldump -u$DB_USER -p$DB_PASS $DB_NAME | gzip > $BACKUP_DIR/${DB_NAME}_${DATE}.sql.gz

# 删除7天前的备份
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete
```

```bash
# 设置执行权限
chmod +x /root/backup-db.sh

# 添加定时任务（每天凌晨2点备份）
crontab -e
```

添加：
```
0 2 * * * /root/backup-db.sh
```

### 7.3 监控服务

安装监控工具：
```bash
# 安装htop
apt-get install -y htop

# 查看系统资源
htop

# 查看磁盘使用
df -h

# 查看PM2监控
pm2 monit
```

### 7.4 更新部署

```bash
# 拉取最新代码
cd /var/www/digital-marketplace
git pull

# 安装新依赖
npm install

# 重新构建前端
cd admin && npm run build && cd ..
cd client && npm run build && cd ..

# 重启后端服务
pm2 restart digital-marketplace-api

# 重启Nginx
systemctl restart nginx
```

## 八、常见问题排查

### 8.1 端口被占用

```bash
# 查看端口占用
lsof -i :3000
netstat -tulpn | grep 3000

# 杀死进程
kill -9 <PID>
```

### 8.2 Nginx 502错误

1. 检查后端服务是否运行：`pm2 status`
2. 检查防火墙设置
3. 查看Nginx错误日志
4. 检查SELinux设置（如果启用）

### 8.3 数据库连接失败

1. 检查MySQL服务：`systemctl status mysql`
2. 检查数据库配置
3. 测试数据库连接：`mysql -u marketplace -p`
4. 检查用户权限

### 8.4 支付回调失败

1. 确认回调URL可以公网访问
2. 检查SSL证书是否有效
3. 查看后端日志
4. 在支付平台查看回调记录

### 8.5 文件上传失败

1. 检查uploads目录权限：`chmod -R 755 uploads`
2. 检查磁盘空间：`df -h`
3. 检查Nginx上传大小限制
4. 检查腾讯云COS配置

## 九、安全加固

### 9.1 修改SSH端口

```bash
nano /etc/ssh/sshd_config
# 修改 Port 22 为其他端口，如 2222

systemctl restart sshd

# 更新防火墙规则
ufw allow 2222/tcp
ufw delete allow 22/tcp
```

### 9.2 禁用root登录

```bash
# 创建新用户
adduser admin
usermod -aG sudo admin

# 禁用root SSH登录
nano /etc/ssh/sshd_config
# 设置 PermitRootLogin no

systemctl restart sshd
```

### 9.3 配置Fail2ban

```bash
# 安装Fail2ban
apt-get install -y fail2ban

# 配置
cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
nano /etc/fail2ban/jail.local

# 启动服务
systemctl start fail2ban
systemctl enable fail2ban
```

### 9.4 定期更新系统

```bash
# 每周检查更新
apt-get update
apt-get upgrade

# 设置自动安全更新
apt-get install -y unattended-upgrades
dpkg-reconfigure -plow unattended-upgrades
```

## 十、性能优化

### 10.1 启用Nginx Gzip

配置已包含在nginx.conf中，确认已启用。

### 10.2 配置Redis缓存（可选）

```bash
# 安装Redis
apt-get install -y redis-server

# 启动Redis
systemctl start redis-server
systemctl enable redis-server
```

### 10.3 配置CDN

1. 在腾讯云开通CDN服务
2. 添加加速域名
3. 配置源站
4. 配置缓存规则

### 10.4 数据库优化

```sql
-- 添加索引
ALTER TABLE products ADD INDEX idx_status (status);
ALTER TABLE products ADD INDEX idx_category (categoryId);
ALTER TABLE orders ADD INDEX idx_user (userId);
ALTER TABLE orders ADD INDEX idx_status (status);
```

## 结语

恭喜！您已成功部署数字商城系统。

如有问题，请查看：
- 项目文档：README.md
- 后端日志：`pm2 logs`
- Nginx日志：`/var/log/nginx/`
- MySQL日志：`/var/log/mysql/`
