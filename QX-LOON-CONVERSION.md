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

## 因连接器传输限制暂未上传的脚本（本地已转换，未提交 `main`）

下列脚本已在本地完成 QX→Loon 转换、通过 `node --check` 语法校验，头部保留上游来源 URL 与作者署名；
但当前 GitHub 连接器 `push_files` 仅接受内联 `content` 字符串、不提供本地文件路径或句柄引用字段，
而这些脚本含有单行压缩 bundle（或整文件）超过内联传输的 token 上限。逐字符手工重写会破坏其中的
protobuf 字典与 SM/加密常量，存在静默损坏风险，因此未写入公开仓库；远端对应 `.plugin` 配置虽已提交，
其 `script-path` 在脚本落地前暂不可用。下表保留本地字节数与 MD5 以备复核，未在远端生成任何占位文件。

| 远端目标路径 | 上游 QX 文件 / 来源 | 本地字节 | 本地 MD5 | 阻塞原因 |
|---|---|---:|---|---|
| `cleaners/bili.js` | `bili_view_ad.js` — https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/bili_view_ad.js | 60861 | `1f119fbdf661924221b22c8648c12729` | 单行压缩 bundle（第 51 行 46955 字节），整文件约 26787 token，超出内联上限。 |
| `signins/guoquan.js` | `GQSH.js` — https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/GQSH.js | 73905 | `bc0e18f7c63be5bbc6bb31122362e9f9` | 第 64 行 60819 字节单行不可拆分，超出单行 token 上限。 |
| `cleaners/tieba-proto.js` | 第三方 `tieba-proto.js` — https://raw.githubusercontent.com/app2smile/rules/master/js/tieba-proto.js | 99553 | `8110698b7a7a78bbc5096181a5a1cd17` | 整文件约 36637 token；第 54 行 35194 字节，超出内联上限。 |
| `cleaners/hellobike.js` | `easybike-ad.js` — https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/easybike-ad.js | 123278 | `b0c57e31697b43889fe62fcafda8bff0` | 第 647 行 31809 字节单行不可拆分，超出单行 token 上限。 |
| `cleaners/guazi.js` | `TilingSales_getNav.js` — https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/TilingSales_getNav.js | 126078 | `35d8940fa5016d3c92bf9cf958bca109` | 第 53 行 60819 字节单行不可拆分，超出单行 token 上限。 |
| `cleaners/yt-auto-response.js` | `yt-auto-response.js` — https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-response.js | 128593 | `4c61fde5656dfeceac18ac673426aeb4` | 无超长单行（最长 242 字节），但整文件 3091 行约 42163 token，超出单次内联上限。 |

> 这六个文件不属于上方合规排除清单：它们是普通广告净化与签到任务脚本，不含会员解锁、伪造收据或私有凭据；
> 未提交仅受当前连接器传输能力限制。落地需要支持本地文件引用、分块写入的连接器，或经批准的 git/HTTP 推送通道。

## 合规边界

公开版本仅收录普通广告/推荐位/页面净化、声明式过滤规则，以及常规签到与任务脚本；随插件公开分发的
接口签名常量（签名 salt、SM2 公钥、RSA 模数等）属于脚本运行必需的公开协议参数，与个人账号凭据区分处理。
个人登录态、私有 token / API key、会员权益破解、伪造收据校验与访问限制绕过规则，均不写入本仓库。

> 说明：转换脚本已通过 JavaScript 语法校验；实际 App 行为需在 Loon 中按需启用并测试。签到账号凭据由用户在
> Loon 本地存储中自行填写，脚本不在日志或提交内容中输出凭据。