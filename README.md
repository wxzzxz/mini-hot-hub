# Mini Hot Hub

React + TypeScript + Vite frontend, Node.js + Express backend. The app aggregates hot lists from Weibo, Zhihu, and Bilibili through backend JSON endpoints.

## Install

Client:

```powershell
cd client
npm.cmd install
```

Server:

```powershell
cd server
npm.cmd install
```

On macOS / Linux, replace `npm.cmd` with `npm`.

## Run Both Apps

Open two terminals.

Terminal 1, backend on port `3001`:

```powershell
cd server
npm.cmd run dev
```

Terminal 2, frontend on port `5173`:

```powershell
cd client
npm.cmd run dev
```

Open:

```text
http://localhost:5173/
```

API checks:

```powershell
Invoke-RestMethod http://localhost:3001/api/health
Invoke-RestMethod http://localhost:3001/api/hot
Invoke-RestMethod http://localhost:3001/api/hot/weibo
```

In development, frontend requests to `/api/hot` are proxied by Vite to `http://localhost:3001/api/hot`.

## Data Sources

All platform data is fetched by the backend through JSON endpoints. The frontend does not fetch Weibo, Zhihu, or Bilibili domains directly.

- Weibo: `https://weibo.com/ajax/side/hotSearch`
- Zhihu: `https://www.zhihu.com/api/v4/search/top_search`
- Bilibili: `https://api.bilibili.com/x/web-interface/popular?ps=10&pn=1`

Each platform is cached independently with keys such as `hot:weibo`, `hot:zhihu`, and `hot:bilibili`. The default cache TTL is `600` seconds and can be changed with:

```powershell
$env:CACHE_TTL="300"
```

During the cache period, `updatedAt` may stay unchanged. This is expected because cached responses reuse the original fetch time.

This is a learning project for non-commercial use. Content copyright and data rights belong to the original platforms and authors. API availability may change because these are platform-owned JSON endpoints.

## Production

Vite dev proxy only works in development. In production, point the frontend to the backend with:

```env
VITE_API_BASE=https://your-api.example.com
```

The frontend API layer uses:

```ts
const API_BASE = import.meta.env.VITE_API_BASE ?? "";
```

Leave `VITE_API_BASE` empty in development to use the same-origin `/api` proxy. Set it in production so requests go to the deployed backend.

## 部署说明（草稿）

### 前端准备

进入前端目录并安装依赖：

```powershell
cd client
npm.cmd install
```

构建生产文件：

```powershell
npm.cmd run build
```

构建成功后检查是否生成：

```text
client/dist/
```

`dist/` 是前端生产部署产物，可部署到静态托管平台。

生产环境需要配置：

```env
VITE_API_BASE=https://your-backend.example.com
```

含义：生产后端 API 地址。前端会请求：

```text
${VITE_API_BASE}/api/hot
```

开发环境不设置 `VITE_API_BASE`，通过 Vite `/api` proxy 转发到 `http://localhost:3001`。

### 后端准备

进入后端目录并安装依赖：

```powershell
cd server
npm.cmd install
```

构建 TypeScript：

```powershell
npm.cmd run build
```

本地验证生产启动：

```powershell
npm.cmd run start
```

当前 `start` 实际执行：

```text
node dist/index.js
```

注意：本项目当前没有 `server/index.js`，生产启动前需要先执行 `npm run build` 生成 `server/dist/index.js`。

启动后验证：

```powershell
Invoke-RestMethod http://localhost:3001/api/health
Invoke-RestMethod http://localhost:3001/api/hot
```

### 环境变量清单

前端：

| 变量名 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `VITE_API_BASE` | 生产建议填写 | 空字符串 | 生产后端地址，例如 `https://your-backend.example.com`。开发环境留空走 Vite `/api` proxy。 |

后端：

| 变量名 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `PORT` | 否 | `3001` | Express 服务监听端口。 |
| `CACHE_TTL` | 否 | `600` | 平台数据缓存秒数，默认 10 分钟。 |
| `MOCK_FAIL_WEIBO` | 否 | 未设置 | 开发测试开关。设为 `1` 时强制微博服务失败，用于验证前端 error 卡片。生产环境不要设置。 |

### 部署后检查

1. 后端 `/api/health` 返回 `{ "ok": true }`。
2. 后端 `/api/hot` 返回 `platforms` 数组。
3. 前端页面能显示三张卡片。
4. 浏览器 Network 中 `/api/hot` 请求状态为 `200`。
5. 若出现 CORS 问题，确认后端 CORS origin 是否包含前端生产域名。

## Troubleshooting

### Port In Use

If `3001` is occupied, the backend may fail to start:

```powershell
Get-NetTCPConnection -State Listen -LocalPort 3001 | Select-Object LocalAddress,LocalPort,OwningProcess
Stop-Process -Id <PID> -Force
```

If `5173` is occupied, Vite usually switches to `5174`. Use the `Local:` URL printed by Vite.

### Proxy Not Working

First confirm the backend is running:

```powershell
Invoke-RestMethod http://localhost:3001/api/hot
```

Then confirm the frontend uses relative paths such as `/api/hot`, not hard-coded `http://localhost:3001/api/hot`. The development proxy is configured in:

```text
client/vite.config.ts
```

Restart the frontend dev server after changing `vite.config.ts`.

### CORS Errors

Development should use the Vite `/api` proxy, which avoids browser CORS in most cases. If the frontend directly requests `http://localhost:3001`, the backend currently allows:

```text
http://localhost:5173
```

If Vite switches to `5174`, direct cross-origin requests may be blocked. Prefer the `/api` proxy, or update the backend CORS origin.
