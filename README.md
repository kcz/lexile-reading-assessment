# L-Scale · 独立自适应英语阅读能力与选书系统

基于 MetaMetrics 白皮书（*The Lexile Framework as an Approach for Reading Measurement and Success*, 2004）测量学框架构建，采用 **React + TypeScript + Vite + Tailwind + Vercel + Supabase (Auth + PostgreSQL + RLS)** 打造，全面适配桌面、iPad 与 iPhone。

## 核心能力

1. **账号体系与云端同步（Supabase Auth + RLS）**：
   - 未登录可直接浏览首页、使用文本定级器与查看分级书单；点击开始测评时引导登录/注册（亦支持本地游客试测）；
   - 支持邮箱/用户名密码登录、注册验证、邮箱验证码免密登录与重置密码；
   - 通过 [20261210_lscale_init.sql](file:///Users/drew/Antigravity/l-scale/supabase/migrations/20261210_lscale_init.sql) 启用 PostgreSQL 行级安全策略（RLS），保障个人测评记录跨设备安全同步。
2. **15–30 题自适应阅读测评（Rasch 1PL + CAT）**：
   - 5 个能力带共 50 道故事与科普 Cloze 题库（含 `<200L` 绘本脚手架 `-120L` 修正）；
   - 以 75% 预期理解率锚定（`LN_3` logit 偏移），随作答动态收敛误差（`SEM <= 70L` 自动交卷）。
3. **自建 40,000 词归一化词频库 + 125 词动态切片定级器**：
   - 支持粘贴任意英文文本秒测阅读难度与预期理解率，并匹配 `[L - 100L, L + 50L]` 黄金舒适区原版书单。

## 本地开发与验证

```bash
cp .env.example .env.local
npm install
npm test
npm run build
npm run dev
```

## 部署至 Vercel + Supabase

1. 在 Supabase SQL Editor 中执行 `supabase/migrations/20261210_lscale_init.sql` 创建 `lscale_sessions` 表与 RLS 策略。
2. 部署至 Vercel，并配置环境变量：
   - `VITE_SUPABASE_URL` / `SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` / `SUPABASE_PUBLISHABLE_KEY`
   - `AUTH_LOOKUP_SECRET`（如需开启用户名登录映射，需与 Supabase `private.app_secrets` 对齐）
3. 在 Supabase Dashboard → **Authentication → URL Configuration** 中添加部署域名至 `Site URL` 与 `Redirect URLs`。

> 声明：L-Scale 为依据公开阅读测量方法论自研拟合的类蓝思内部测量指数，非 MetaMetrics® 官方认证 `Lexile®` 商标服务。
