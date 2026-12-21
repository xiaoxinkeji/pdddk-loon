# QX → Loon 转换说明（pdddk-loon）

- 上游仓库：https://github.com/ZenmoFeiShi/Qx
- 上游站点：https://zenmofeishi.github.io/Qx/
- 目标仓库：https://github.com/xiaoxinkeji/pdddk-loon（分支 `main`）
- 上游脚本原始作者：TG@ZenMoFiShi（第三方脚本作者在脚本头注释中单独保留署名）
- Loon Script API：https://nsloon.app/docs/Script/script_api/

本目录下的规则、配置与签到/净化脚本均由上游 Quantumult X（QX）格式转换为 Loon 兼容格式；
脚本业务逻辑未改动，仅注入运行时 API 兼容适配层。上游来源 URL 与原始作者署名保留在各脚本头部注释中，未做抹除。

## 目录结构

- `signins/`：定时签到与任务型插件（`cron` + `http-request`/`http-response`），脚本与同名 `.plugin` 配对。
- `cleaners/`：页面净化、广告与推荐位清理脚本插件；纯声明式的广告域名过滤规则放在 `rules/`。
- `rules/`：声明式 Rewrite / Rule 过滤片段（无脚本）。
- `conf/`：拼多多核心打卡导入配置。
- `scripts/`：拼多多核心运行脚本。

## 本次新增的签到插件（signins/）

| Loon 路径 | 上游 QX 文件 | 上游作者 | 说明 |
|---|---|---|---|
| `signins/pingme.js` / `pingme.plugin` | `pingme.js` | TG@ZenMoFiShi | PingMe 签到与视频奖励 |
| `signins/wetalk.js` / `wetalk.plugin` | `wetalk.js` | TG@ZenMoFiShi | WeTalk 签到与视频奖励 |
| `signins/guoquan.js` / `guoquan.plugin` | `GQSH.js` | TG@ZenMoFiShi | 锅圈食汇签到与积分任务 |
| `signins/mixc.js` / `mixc.plugin` | `mixc_signin.js` | 怎么肥事 | 一点万象签到 |
| `signins/xxcd.js` / `xxcd.plugin` | `XXCD.js` | TG@ZenMoFiShi | 星星充电签到与任务 |
| `signins/wxnwhchd.js` / `wxnwhchd.plugin` | `wxnwhchd.js` | TG@ZenMoFiShi | 皖小能 / 芜湖充换电签到 |

## 本次新增的净化插件（cleaners/）

| Loon 路径 | 上游 QX 文件 | 上游作者 | 说明 |
|---|---|---|---|
| `cleaners/hellobike.js` / `hellobike.plugin` | `easybike-ad.js` | TG@ZenMoFiShi | 哈啰出行广告净化 |
| `cleaners/guazi.js` / `guazi.plugin` | `TilingSales_getNav.js` | TG@ZenMoFiShi | 瓜子影视广告净化 |
| `cleaners/heiliao.js` / `heiliao.plugin` | `hlwxx_remove_ads.js` | TG@ZenMoFiShi | 黑料不打烊广告净化 |
| `cleaners/bili.js` / `bili.plugin` | `bili_view_ad.js` | TG@ZenMoFiShi | B 站 gRPC 广告数据包净化 |
| `cleaners/wxmini.js` / `wxmini.plugin` | `MeiTuanNoAd.js` | 怎么肥事 (@ZenmoFeiShi) | 微信小程序广告净化 |
| `cleaners/tieba-json.js`、`cleaners/tieba-proto.js` / `tieba.plugin` | 第三方 `tieba-json.js`、`tieba-proto.js` | app2smile/rules（署名保留于脚本头） | 百度贴吧广告净化 |
| `cleaners/cmcc.js` / `cmcc.plugin` | `cmcc-ad-clean.js` | TG@ZenMoFiShi | 中国移动 App 广告净化；响应加解密自包含、可正常运行 |
| `cleaners/yt-auto-header.js`、`cleaners/yt-auto-request.js`、`cleaners/yt-auto-response.js` / `youtube.plugin` | `yt-auto-header.js`、`yt-auto-request.js`、`yt-auto-response.js` | TG@ZenMoFiShi | YouTube 广告拦截、播放质量协商与字幕翻译（不含会员权益解锁） |

## 转换要点（QX → Loon）

- `$prefs` 映射到 `$persistentStore`（`read` / `write`）；`$notify` 映射到 `$notification.post`。
- `$task.fetch` 封装为基于 `$httpClient` 的 Promise；`$response.statusCode` 兜底读取 `$response.status`。
- QX `script-echo-response` 对应 Loon `http-request` / `http-response` + `$done({ response: { ... } })`。
- QX `script-request-body` 对应 Loon `http-request ..., requires-body=true`。
- 定时任务中 QX 的 `img-url=` 参数 Loon cron 不支持，转换时已丢弃；UA 请求头条件规则在配置层无法表达，UA 判断移入脚本内部。
- 插件内 `script-path` 使用本仓库 `raw.githubusercontent.com` 完整地址，便于直接导入。

## 未纳入公开仓库的上游文件（排除清单）

以下上游文件涉及会员/付费权益解锁、伪造收据、私有账号凭据、内嵌协议密钥或明确的访问限制绕过，
按公开仓库合规口径不做转换提交；保留在此说明中以备审计。

| 上游文件 | 排除类别 | 原因 |
|---|---|---|
| `BPZJ.js` | 伪造收据 + 权益解锁 | 伪造 iTunes `verifyReceipt` 收据体以解锁表盘专辑会员。 |
| `MTB.js` | 付费权益解锁 | 客户端改写 `vip_plan`、`is_paid`、`vip_days_left` 等 VIP 标志。 |
| `mgtv_vip.js` | 付费权益绕过 | 用硬编码共享 VIP ticket 替换请求 ticket。 |
| `migu_vip.js` | 私有凭据 + 权益绕过 | 注入捕获的共享 `userToken` / `passId` / `deviceId` 等账号凭据并绕过会员。 |
| `gyrfalcon_unlock.js` | 付费权益绕过 | AES 解密并重写 VIP 节点列表，开放全部 VIP 节点。 |
| `xzimu-unlock.js` | 配额 / 权益绕过 | 移除翻译次数配额限制并置 `lifetimeVip`。 |
| `Cwkj.snippet` | 权益解锁（声明式） | 改写 `LevelInfo.VipLevel`、`Svip`、`VipExpires` 等等级与到期字段。 |
| `xTerm256.snippet` | 伪造收据 + 权益解锁 | 伪造 `verifyReceipt` 的 `expires_date_ms` 与自动续订状态。 |
| `midea.js` | 内嵌协议密钥 | 内嵌 `MD_APPSECRET`、`apikey`、`appid` 等协议 secret，不进入公开仓库。 |

## 合规边界

公开版本仅收录普通广告/推荐位/页面净化、声明式过滤规则，以及常规签到与任务脚本；随插件公开分发的
接口签名常量（签名 salt、SM2 公钥、RSA 模数等）属于脚本运行必需的公开协议参数，与个人账号凭据区分处理。
个人登录态、私有 token / API key、会员权益破解、伪造收据校验与访问限制绕过规则，均不写入本仓库。

> 说明：转换脚本已通过 JavaScript 语法校验；实际 App 行为需在 Loon 中按需启用并测试。签到账号凭据由用户在
> Loon 本地存储中自行填写，脚本不在日志或提交内容中输出凭据。
