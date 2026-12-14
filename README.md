# Play Girl × MBA66 · 娱乐小程序前台

MBA66 会员 App 里的娱乐小程序：AI 女友、互动小游戏、AI 短剧、积分兑换 MBA66 福利、圣诞 AI 换脸视频。

- 线上演示：https://xxxintangxx1027.github.io/mba66-mini-app-demo/v2.html
- 纯前端：HTML + CSS + 原生 JavaScript，没有框架、没有打包步骤，GitHub Pages 直接托管

## 现在的状态

| 部分 | 状态 |
|---|---|
| 页面、游戏、短剧、积分规则、兑换流程、三种语言 | 前台做好了 |
| 注册 / 登录 / 积分 / 兑换 | 前台接口已接好（`js/api.js`），**等后台实现**；没接后台时在手机本机模拟 |
| AI 换脸圣诞视频 | 前台接好；后台有参考实现（`server/`），演示期跑在 Seeder 的 Mac 上 |

## 演示模式和正式模式

由 [`config.json`](config.json) 决定：

```json
{ "api": "" }
```

| `api` | 模式 | 行为 |
|---|---|---|
| 空 | 演示模式（现在线上就是） | 注册不发短信，验证码直接显示在画面上；积分、兑换都存在本机；每次打开都是新用户（网址加 `?keep` 保留进度） |
| 后台网址，例如 `https://api.example.com` | 正式模式 | 验证码走短信；注册 / 登录 / 积分 / 兑换都调后台；以后台的余额为准；登录过就保留进度 |

接口格式看 [docs/API.md](docs/API.md)。

整体对接说明（账号、积分、MBA66 那一段的接口、功能清单、换脸需求、要 MBA66 回复的事）看 [docs/backend/](docs/backend/index.html)，网页版：https://xxxintangxx1027.github.io/mba66-mini-app-demo/docs/backend/

## 本地运行

用本地网页服务器打开（直接双击 HTML 读不到 `config.json`，只会是演示模式）：

```bash
python3 -m http.server 8000
```

然后打开 http://localhost:8000/v2.html

## 文件结构

```
v2.html                 页面骨架（只有 HTML，样式和程序都在下面）
config.json             后台网址（空 = 演示模式）
ai.json                 AI 换脸服务网址（演示期是临时地址，关机就失效，前台会自动退回示范视频）
css/app.css             全部样式
js/
  1-i18n.js             中文 / English / Bahasa Melayu 翻译
  api.js                ★ 所有后台接口都在这里
  2-core.js             数据（价格、积分规则）、本机存档、积分入账 reward()、页面框架、动效
  3-pages.js            路由、注册 / 登录弹窗、首页、女友列表 / 详情
  4-collection.js       收藏（换装、背景、视频）、扣分确认 buy()
  5-games-drama.js      9 个小游戏、AI 短剧
  6-me-rewards-xmas.js  积分页、奖励兑换、我的、圣诞换脸视频、新手引导、启动
assets/                 图片、视频、图标、MBA66 官方 logo（assets/logo/logo-hg.png）
server/                 AI 换脸后台参考实现（Python）+ .env.example
docs/API.md             接口格式（手机 → 小程序后台）
docs/backend/           Backend 对接说明（整份，网页）
```

`js/` 文件按编号顺序加载，共用全局变量（没有模块系统），改的时候注意别重名。

## 后台要接的地方（前台已经改好）

| 功能 | 前台位置 | 调哪个接口 |
|---|---|---|
| 发验证码 / 注册 / 登录 | `js/3-pages.js` 的 `pgGate()` | `/auth/otp`、`/auth/register`、`/auth/login` |
| 重开页面恢复户口 | `js/6-me-rewards-xmas.js` 最后「启动」 | `/me` |
| 每一笔积分变化 | `js/2-core.js` 的 `reward()` → `syncPts()` | `/points/ledger` |
| 兑换福利券 / 周边 | `js/6-me-rewards-xmas.js` 的 `redeemVoucher()`、`redeemMerch()` | `/rewards/redeem` |
| AI 换脸 | `js/6-me-rewards-xmas.js` 的 `swapGen` | `ai.json` 里的换脸服务 |

积分规则（注册礼、打卡、游戏上限、邀请上限、各项价格）在 `js/2-core.js` 顶部的 `RULES`、`PRICE`；兑换项目在 `js/6-me-rewards-xmas.js` 的 `VOUCHERS`、`CATALOG`。后台要按同一套规则检查。

## 改完上线

1. 改 `v2.html` 里的 `APP_VER`，以及每个 `css/`、`js/` 链接后面的 `?v=`（手机会缓存旧文件，靠这个强制更新）
2. 推到 `main`，GitHub Pages 约 1 分钟后生效

## 注意

- 不要把任何密钥、`.env` 提交上来（这个仓库是公开的）。腾讯云密钥、模板 ID 只放服务器
- 只用 MBA66 官方 logo：`assets/logo/logo-hg.png`
- 内容尺度：性感但不露骨，仅限 18 岁以上；图片里都是 AI 生成的虚构人物，不用真人照片
