# PawPal 🐾 宠物社交网站

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/q119354-ui/zzs)

为猫狗主人打造的知识问答 + 社交平台：AI 宠物助手、宠物相亲、遛宠路线、社区动态，以及两个本地小游戏。

技术栈：Next.js 16（App Router）· React 19 · TypeScript · Tailwind CSS v4 · Prisma 5 + SQLite · JWT + bcrypt · Leaflet。

---

## GitHub 上一点就跑（Codespaces）

1. 打开 <https://github.com/q119354-ui/zzs>（或点顶部徽章）
2. `Code` → `Codespaces` → `Create codespace on main`
3. 容器第一次创建时会自动：装依赖 → 生成 `.env` → 生成 Prisma Client → 同步 SQLite 结构；随后 `postStart` 自动在 3000 端口起 dev server，预览窗口自动弹出

配置都在 `.devcontainer/`：

| 文件 | 作用 |
| --- | --- |
| `devcontainer.json` | 基于 Node 22 镜像，转发并公开 3000 端口，按需 2 核 4G |
| `setup.sh` | 创建时执行：`npm install --legacy-peer-deps`、`prisma generate`、`db push` |
| `start-dev.sh` | 每次启动执行：检测 3000 端口，未运行则后台 `npm run dev:forward` |

`prisma/dev.db` 已入库并带 8 只宠物、5 条动态、4 条路线的种子数据，所以 Codespaces 一起来就是有内容的站点，不需要再 seed。

想要构建徽章可以启用 CI：把 `docs/ci.yml.example` 复制回 `.github/workflows/ci.yml` 即可（推送工作流文件需要 token 额外具备 `Workflows` 权限，不影响站点运行）。

## 仓库

- 代码：<https://github.com/q119354-ui/zzs>
- 一键云端：<https://codespaces.new/q119354-ui/zzs>
- 之后更新代码：

```bash
cd pawpal
git add -A && git commit -m "说明"
GH_TOKEN=<token> bash scripts/publish.sh q119354-ui/zzs
```

（`git push` 直接走 origin 也行，只是要手动输入账号和 token；`publish.sh` 会用 Basic 认证头推，不把 token 写进 `.git/config`。token 需要 `Contents: Read and write`。）

默认分支是 `main`。


---

## 本地常驻运行

想让站点一直开着（关掉终端也不掉线）：

```bash
npm run serve:local     # 后台守护 + 崩溃自动重启，日志在 /tmp/pawpal-serve.log
npm run serve:stop      # 停止
```

守护进程用 `setsid nohup` 起在后台，`next start` 退出时 10 秒内自动拉起；只有重启手机或关闭这个 Ubuntu 环境才会中断，重进后运行一次 `npm run serve:local` 即可。

## 一键启动

```bash
./start.sh
```

脚本会依次完成：装依赖（`--legacy-peer-deps`，因为 react-leaflet 的 peer 声明还没跟上 React 19）→ 生成 Prisma Client → 同步数据库 → 生产构建 → 在 `0.0.0.0:3000` 启动。

手动启动：

```bash
npm install --legacy-peer-deps
npx prisma generate
cp .env.example .env        # 首次
npm run build && npm start
```

打开 <http://127.0.0.1:3000>（手机浏览器、电脑浏览器都可以；同一局域网用 `http://<本机IP>:3000`）。

### 演示账号

| 用户名 | 密码 |
| --- | --- |
| demo | password123 |
| alice / bob / carol / david | password123 |

也可以直接在 `/register` 注册新账号。

### 环境变量（`.env`）

```ini
DATABASE_URL="file:./dev.db"          # SQLite，路径相对于 prisma/
JWT_SECRET="pawpal-local-dev-secret"  # 换成随机串
# 可选：接入真实大模型
# OPENAI_API_KEY="sk-..."
# OPENAI_BASE_URL="https://api.deepseek.com/v1"   # 兼容 OpenAI 协议的任意服务
# OPENAI_MODEL="gpt-4o-mini"
```

不配 Key 时 AI 助手会返回内置的宠物养护建议，不会报错。

---

## 功能

| 页面 | 说明 |
| --- | --- |
| `/` 首页 | AI 宠物助手（对话式问答）、功能入口 |
| `/posts` 社区动态 | 发动态、点赞、搜索、进详情看评论 |
| `/posts/[id]` | 动态详情、点赞、评论 |
| `/match` 宠物相亲 | 宠物卡片列表、搜索、收藏（再点取消） |
| `/match/[id]` | 宠物档案、健康信息、收藏、分享 |
| `/walk` 遛宠地图 | Leaflet + OpenStreetMap 地图与热门地点 |
| `/walk/routes` | 遛宠路线列表、创建路线、路线详情 |
| `/profile` · `/profile/[id]` | 个人主页：动态 / 宠物 / 收藏（真实数据） |
| `/games/*` | 小猫挠挠挠、狗狗对战双人小游戏 |
| `/login` · `/register` | 真实注册登录，JWT 写入 cookie |

数据库里预置了 8 只宠物、5 条动态、5 个问答、4 条遛宠路线，开箱即用。

---

## 相对上游的修复

原仓库是一个「界面演示 + 部分接口」的骨架，直接跑起来很多功能是空转的。为了让站点真正可用，做了这些改动：

1. **登录/注册**：原本是 `setTimeout` 假登录、写假 token；改为调用 `/api/auth/login`、`/api/auth/register`，并把 JWT 写入 cookie，服务端接口才能鉴权。
2. **评论接口报错**：`authorId: user.id` 应为 `user.userId`，这行会让 `next build` 的类型检查直接失败，评论也 500。
3. **收藏宠物 500**：`Match.petId` 被写成 `pet.ownerId`（用户 ID），违反外键；把 `petId` 改为可选，接口取「自己名下第一只宠物」。
4. **动态/详情/个人主页/相亲页/路线页**：全部从写死的 `demoPosts`、`demoPets`、`demoWalkRoutes` 改成走真实 API（新增 `/api/posts/[id]`、`/api/users/[id]`、`/api/pets/[id]`、`/api/walk/routes`、`/api/walk/routes/[id]`）。
5. **`/api/matches` 泄露密码哈希**：`include: { owner: true }` 会把 `password` 一起返回，改成只选公开字段。
6. **构建阻断项**：`/api/chat` 在模块顶层 `new OpenAI()`，没有 Key 时 `next build` 直接失败；改为运行期按需初始化。
7. **Google 字体**：`next/font` 拉取 Inter 需要访问 Google，构建在断网/墙内会失败；改为系统字体栈（含中文优先字体）。
8. **外链图片**：种子数据用 picsum / unsplash，手机网络下经常裂图；生成 `public/pets/*.svg`、`public/covers/*.svg` 本地占位图并写回种子数据。
9. `/api/posts`、`/api/matches` 增加 `liked` 标记，页面刷新后点赞/收藏状态不丢。

## 自检

```bash
npm run check     # 需要站点已在 3000 端口运行
```

覆盖注册登录、发动态、点赞、评论、收藏、个人主页、路线创建、未登录 401、AI 兜底、页面渲染共 42 项断言。

自检会写入 `tester*` 测试账号和一条测试路线，跑完执行下面这条命令即可清干净：

```bash
npm run clean:test
```

## 目录

```
src/app/            页面与 API 路由（App Router）
src/components/     导航、AI 对话、地图、UI 基础组件
src/lib/            auth(JWT/bcrypt)、prisma、api 客户端
src/stores/         zustand 登录态
prisma/schema.prisma  数据模型
prisma/dev.db       SQLite 数据库（已带种子数据）
public/pets|covers  本地占位图
scripts/e2e-check.mjs 端到端自检
```
