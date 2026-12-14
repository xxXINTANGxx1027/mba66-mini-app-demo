# 后台接口（前台已经接好，等后台实现）

前台只通过 [`js/api.js`](../js/api.js) 跟后台说话。把 [`config.json`](../config.json) 的 `api` 填上后台网址，前台就从「演示模式」切到「正式模式」，下面这些接口会被调用。

完整的业务规则、MBA66 要回复的问题、换脸的上线清单，看 [Backend 对接说明](backend/index.html)（网页版：https://xxxintangxx1027.github.io/mba66-mini-app-demo/docs/backend/ ）。这份只写手机 → 小程序后台的接口格式。

## 通用约定

| 项目 | 约定 |
|---|---|
| 格式 | JSON，`Content-Type: application/json` |
| 登录凭证 | 注册 / 登录成功后回 `token`；之后每个请求带 `Authorization: Bearer <token>` |
| 凭证失效 | 回 HTTP `401`，前台会清掉本机 token |
| 成功 | HTTP 2xx，可以带 `"ok": true` |
| 失败 | HTTP 4xx/5xx，body：`{ "ok": false, "code": "OTP_WRONG", "error": "给开发看的说明" }` |
| 手机号 | 前台统一转成 `+60123456789`（马来西亚） |
| 跨域 | 前台和后台不同域名时要开 CORS（允许 `Authorization`、`Content-Type`） |
| 防重复 | 积分 / 兑换请求带 `id`（前台生成的 UUID），同一个 `id` 只能入账一次 |

前台认得的错误代码（会换成用户看得懂的话，见 `api.js` 的 `MSG`）：

`PHONE_EXISTS` `PHONE_NOT_FOUND` `OTP_WRONG` `OTP_EXPIRED` `OTP_TOO_MANY` `PASSWORD_WEAK` `WRONG_PASSWORD` `LOCKED` `NOT_ENOUGH_POINTS` `LIMIT_REACHED`

其他代码前台会显示 `error` 字段，没有就显示「网络不稳，请稍后再试」。

## 1. 发验证码

`POST /auth/otp`

```json
{ "phone": "+60123456789", "purpose": "register" }
```

`purpose` 是 `register` 或 `login`。后台转给 MBA66 发短信。回 `{ "ok": true }`。

## 2. 注册

`POST /auth/register`

```json
{ "phone": "+60123456789", "password": "明文，只走 HTTPS", "otp": "123456", "nickname": "阿明", "lang": "zh" }
```

后台核对验证码 → 调 MBA66 开户口 → 发注册礼（800 积分）→ 回户口资料：

```json
{
  "ok": true,
  "token": "…",
  "member_id": "MBA66 会员号",
  "nickname": "阿明",
  "balance": 800,
  "ledger": [ { "change": 800, "label": "首次注册奖励", "created_at": "2026-12-14T10:00:00+08:00" } ]
}
```

`lang` 是 `zh` / `en` / `ms`。

## 3. 登录

`POST /auth/login`

```json
{ "phone": "+60123456789", "password": "…", "otp": "123456" }
```

回和注册一样的户口资料。

## 4. 我的户口（重开页面时用）

`GET /me`（带 token）

回和注册一样的户口资料，不用 `token` 字段。前台用 `balance` 和 `ledger` 盖掉本机的。

## 5. 积分入账（赚、花、退都走这里）

`POST /points/ledger`（带 token）

```json
{ "id": "前台生成的 UUID", "change": 10, "label": "每日打卡" }
```

`change` 正数是赚，负数是花或扣。前台会报的项目：打卡、游戏得分、看剧任务、邀请、分享、解锁剧集 / 换装 / 背景、AI 换脸扣分和失败退分等（前台调 `reward()` / `addPts()` 的地方都会报）。

后台要做：

- 按积分规则检查（每日上限、每局上限、邀请上限），不合规就拒绝，回 `LIMIT_REACHED`
- 余额不够扣，回 `NOT_ENOUGH_POINTS`
- 入账成功，回最新余额：`{ "ok": true, "balance": 810 }`

前台先在画面上加减（让用户马上看到），收到 `balance` 后以后台为准；被拒绝时会提示，并重新拿一次 `/me` 校正。

> 注意：现在的前台是「前台算分、后台检查」。正式上线前，游戏得分这类容易被改的，最好改成后台按游戏结果自己算。

## 6. 兑换 MBA66 奖励

`POST /rewards/redeem`（带 token）

```json
{ "id": "前台生成的 UUID", "reward_id": "free", "points": 500 }
```

`reward_id`：福利券用 `VOUCHERS` 里的 id（`free`、`x2`…，在 `js/6-me-rewards-xmas.js`），周边用 `merch:<id>`。

后台要做：检查余额 → 调 MBA66 发礼金 / 生成核销码 → 成功才扣分。回：

```json
{ "ok": true, "code": "MB66-ABCD", "balance": 310 }
```

失败就回错误，前台不扣分，提示「兑换没成功，积分没扣」。这笔扣分由后台自己记账，前台不会再报一次 `/points/ledger`。

## 7. AI 换脸（另一个服务）

换脸不走 `config.json`，地址在 [`ai.json`](../ai.json)。接口是：

| 接口 | 说明 |
|---|---|
| `GET /api/health` | `{ ok, left, swap:["bunny",…] }`：今天还剩几次、哪几位女生能换 |
| `POST /api/swap` | `{ me:"data:image/jpeg;base64,…", girl:"bunny", overlay:"data:image/png;base64,…" }` → `{ id }` |
| `GET /api/swap/{id}` | `{ status:"queued|generating|composing|done|failed", url, error, secs }` |
| `GET /files/{id}.mp4` | 做好的视频 |

参考实现在 [`server/xmas_ai_server.py`](../server/xmas_ai_server.py)（Python 标准库 + OpenCV + ffmpeg，调腾讯云人脸融合）。密钥格式看 `server/.env.example`。

正式上线要补：登录校验（现在谁都能调）、每个用户的次数限制、扣分改由后台做（现在是前台扣 100 分、失败退回）、照片用完就删。
