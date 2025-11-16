FROM node:18-alpine

WORKDIR /app

# 复制package.json和package-lock.json
COPY package*.json ./

# 安装生产依赖
RUN npm install --production

# 复制服务器代码
COPY server ./server
COPY .env.example .env

# 创建必要的目录
RUN mkdir -p uploads logs certificates

# 暴露端口
EXPOSE 3000

# 启动应用
CMD ["node", "server/index.js"]
