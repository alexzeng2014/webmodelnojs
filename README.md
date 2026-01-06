# RidgeView CMS

一个现代化的全栈内容管理系统，基于 Next.js 14+ 构建，支持文章管理、分类管理、富文本编辑和媒体上传等功能。

## 技术栈

### 前端
- **Next.js 14** - React 框架 (App Router)
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式框架
- **shadcn/ui** - UI 组件库
- **Tiptap** - 富文本编辑器
- **Lucide React** - 图标库

### 后端
- **Next.js API Routes** - API 接口
- **SQLite** (better-sqlite3) - 数据库
- **Iron Session** - Session 管理
- **bcryptjs** - 密码加密

## 功能特性

### 前台展示
- 首页展示最新文章
- 文章列表页（支持分类筛选）
- 文章详情页（支持富文本、图片、视频）
- 分类页面
- 响应式设计
- 现代化 UI

### 后台管理
- 简单的用户名/密码登录
- 仪表板（统计数据）
- 文章管理（列表、创建、编辑、删除、草稿/发布）
- 分类管理（列表、添加、编辑、删除）
- 媒体管理（图片/视频上传、媒体库浏览）
- 富文本编辑器（支持标题、格式、列表、图片、视频等）

## 快速开始

### 1. 环境要求

- Node.js 18+
- npm 或 yarn 或 pnpm

### 2. 安装依赖

```bash
cd ridgeview-cms
npm install
```

### 3. 初始化数据库

```bash
npm run db:init
```

这将创建 SQLite 数据库文件并初始化表结构，同时创建默认管理员账号。

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 查看网站。

### 5. 登录后台

访问 http://localhost:3000/admin 进行登录。

**默认管理员账号：**
- 用户名: `admin`
- 密码: `admin123`

> 重要：首次登录后请立即修改密码！

## 环境变量

创建 `.env.local` 文件（可选）：

```env
# Session 密钥（生产环境必须修改为随机字符串）
SESSION_PASSWORD=your-random-32-character-string

# 站点 URL（用于 API 请求）
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

## 构建生产版本

```bash
npm run build
npm start
```

## 部署到云服务器

### 阿里云/腾讯云虚拟主机部署

#### 1. 准备服务器环境

确保服务器已安装：
- Node.js 18+
- npm

#### 2. 上传项目文件

将项目文件上传到服务器，例如：
```bash
# 在本地压缩项目（排除 node_modules 和 .next）
zip -r ridgeview-cms.zip . -x "node_modules/*" ".next/*" "database/*"

# 上传到服务器
scp ridgeview-cms.zip user@your-server:/var/www/
```

#### 3. 在服务器上解压并安装

```bash
# SSH 连接到服务器
ssh user@your-server

# 进入目录
cd /var/www
unzip ridgeview-cms.zip
cd ridgeview-cms

# 安装依赖
npm install --production

# 初始化数据库
npm run db:init
```

#### 4. 配置环境变量

```bash
# 创建 .env.production 文件
cat > .env.production << EOF
SESSION_PASSWORD=$(openssl rand -base64 32)
NEXT_PUBLIC_BASE_URL=https://your-domain.com
EOF
```

#### 5. 构建项目

```bash
npm run build
```

#### 6. 使用 PM2 运行（推荐）

```bash
# 安装 PM2
npm install -g pm2

# 启动应用
pm2 start npm --name "ridgeview-cms" -- start

# 设置开机自启
pm2 startup
pm2 save

# 查看日志
pm2 logs ridgeview-cms
```

#### 7. 配置 Nginx 反向代理

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # 上传文件大小限制
        client_max_body_size 100M;
    }

    # 静态文件直接服务
    location /uploads {
        alias /var/www/ridgeview-cms/public/uploads;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

重启 Nginx：
```bash
sudo nginx -t
sudo systemctl reload nginx
```

#### 8. 配置 HTTPS（使用 Let's Encrypt）

```bash
# 安装 certbot
sudo apt install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo certbot renew --dry-run
```

### 使用 Docker 部署（可选）

创建 `Dockerfile`：

```dockerfile
FROM node:18-alpine AS base

# 安装依赖
FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# 构建应用
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# 运行应用
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/database ./database

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

构建并运行：
```bash
docker build -t ridgeview-cms .
docker run -p 3000:3000 -v $(pwd)/database:/app/database ridgeview-cms
```

## 数据库备份

### 备份数据库

```bash
# 备份 SQLite 数据库
cp database/ridgeview.db database/ridgeview.db.backup.$(date +%Y%m%d)
```

### 恢复数据库

```bash
# 恢复备份
cp database/ridgeview.db.backup.YYYYMMDD database/ridgeview.db
```

## 常见问题

### 1. 端口被占用

如果 3000 端口被占用，可以修改端口：

```bash
PORT=3001 npm run dev
```

### 2. 数据库权限错误

确保数据库目录有正确的权限：

```bash
chmod -R 755 database
```

### 3. 上传文件失败

检查 `public/uploads` 目录是否存在且有写入权限：

```bash
mkdir -p public/uploads/image public/uploads/video
chmod -R 755 public/uploads
```

### 4. Session 丢失

确保 `SESSION_PASSWORD` 环境变量设置正确，并且在生产环境中保持一致。

## 项目结构

```
ridgeview-cms/
├── app/                      # Next.js App Router
│   ├── (frontend)/          # 前台页面（可选）
│   ├── admin/               # 后台管理
│   │   ├── dashboard/       # 仪表板
│   │   ├── articles/        # 文章管理
│   │   ├── categories/      # 分类管理
│   │   ├── media/           # 媒体管理
│   │   └── login/           # 登录页
│   ├── api/                 # API 路由
│   │   ├── auth/           # 认证接口
│   │   ├── articles/       # 文章接口
│   │   ├── categories/     # 分类接口
│   │   ├── upload/         # 上传接口
│   │   └── dashboard/      # 仪表板接口
│   ├── articles/           # 文章前台页面
│   ├── categories/         # 分类前台页面
│   ├── layout.tsx          # 根布局
│   └── page.tsx            # 首页
├── components/             # 共享组件
│   ├── ui/                # UI 组件
│   ├── admin/             # 后台组件
│   └── frontend/          # 前台组件
├── lib/                   # 工具函数
│   ├── db/               # 数据库相关
│   ├── auth/             # 认证相关
│   └── utils.ts          # 工具函数
├── public/               # 静态资源
│   └── uploads/          # 上传的媒体文件
├── database/             # 数据库文件
├── package.json          # 依赖配置
├── tsconfig.json         # TypeScript 配置
├── tailwind.config.ts    # Tailwind 配置
└── next.config.js        # Next.js 配置
```

## 安全建议

1. **修改默认密码**：首次登录后立即修改管理员密码
2. **SESSION_PASSWORD**：生产环境使用强随机字符串
3. **HTTPS**：生产环境必须使用 HTTPS
4. **备份**：定期备份数据库和上传的媒体文件
5. **更新**：定期更新依赖包以修复安全漏洞

## 许可证

MIT

## 支持

如有问题或建议，请提交 Issue。
