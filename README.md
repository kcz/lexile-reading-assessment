# L-Scale · 独立自适应英语阅读能力与选书系统

基于 MetaMetrics 白皮书（*The Lexile Framework as an Approach for Reading Measurement and Success*, 2004）测量学框架构建，采用 **Vercel（前端托管与同源反代） + Cloudflare Workers & D1（后端 API 与关系数据库）** 架构，全面适配桌面、iPad 与 iPhone。

## 核心架构

1. **前端（Vercel + React + Tailwind）**：
   - 未登录即可浏览首页、使用文本难度定级器与分级书单图谱；
   - 通过 [vercel.json](file:///Users/drew/Antigravity/l-scale/vercel.json) 将 `/api/*` 边缘重写代理至 Cloudflare Workers，实现全站同源调用与自定义域名支持。
2. **后端与 Auth（Cloudflare Workers + D1）**：
   - 基于 Web Crypto（`PBKDF2-SHA-256` 加盐哈希 + `HMAC-SHA256` 无状态 JWT + `timingSafeEqual`）实现精简快速的用户名/邮箱密码注册与登录；
   - 通过 [migrations/0001_init.sql](file:///Users/drew/Antigravity/l-scale/migrations/0001_init.sql) 在 **Cloudflare D1 (`lscale-db`)** 持久化用户账号与 CAT 测评会话；
   - 支持本地游客模式与云端账号模式无缝切换。
3. **L-Scale 核心算法与 50 题 Cloze 题库**：
   - 自建 40,000 词归一化词频表 + $\ge 125$ 词动态切片 + `<200L` `-120L` 特殊文本修正；
   - Rasch 1PL（75% 理解率 `LN_3` 锚定）+ 15–30 题 CAT 自适应快测（`SEM <= 70L` 收敛）。

## 本地开发与验证

```bash
npm install
npm test
npm run build
npm run dev
```

## 部署

1. **Cloudflare Worker + D1**：
   - 执行 D1 迁移：`npx wrangler d1 migrations apply lscale-db --remote`
   - 配置密钥：`npx wrangler secret put JWT_SECRET`
   - 部署 Worker：`npx wrangler deploy`
2. **Vercel 前端**：
   - `vercel --prod`（或在 GitHub `main` 分支推送后自动部署）。

> 声明：L-Scale 为依据公开阅读测量方法论自研拟合的类蓝思内部测量指数，非 MetaMetrics® 官方认证 `Lexile®` 商标服务。
