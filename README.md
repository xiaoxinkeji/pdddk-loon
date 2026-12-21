# pdddk-loon

拼多多打卡（自动获取 CK）的 Loon 适配版。

- 原始站点：https://zenmofeishi.github.io/Qx/
- 原始仓库：https://github.com/ZenmoFeiShi/Qx
- 原始脚本：https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/pdddk.js?v=1.2.0
- 原始作者：TG@ZenMoFiShi
- Loon Script API：https://nsloon.app/docs/Script/script_api/

## 文件

- `conf/pdddk.conf`：基础 Loon 打卡导入配置
- `conf/pinduoduo-full.conf`：完整插件，含自动捕获、每日打卡、界面净化开关与 Cron 时间参数
- `scripts/pdddk.loon.js`：上游 QX v1.2.0 的 Loon 运行时适配脚本（打卡、CK 捕获和消费券点亮）
- `scripts/Pinduoduo.loon.js`：拼多多底栏、弹窗和横幅净化脚本（从原仓库维护版本复制）

## Other QX-to-Loon conversions

Additional independent plugins are organized by category; these remain separate from the Pinduoduo core plugin.

- `rules/`: declarative page/ad filters
- `cleaners/`: page-cleaning script plugins
- `signins/`: scheduled sign-in and utility plugins

Membership/paid unlock, forged-receipt validation, shared account credentials, embedded protocol secrets, and explicit access-restriction bypass rules are excluded from the public release. The included/excluded file list, attribution, and per-file reasons are documented in [`QX-LOON-CONVERSION.md`](QX-LOON-CONVERSION.md).

## 其他 QX 项目的 Loon 转换

独立插件按分类收录，源规则归属与原作者信息保留在脚本头注释中。已完成语法校验；实际 App 行为需在 Loon 中按需启用并测试。

- `rules/`：滴滴、途虎、贴吧、T3、Soul、什么值得买、Keep、虎扑、微博、酷安、顺丰、瓜子、黑料不打烊、哈啰第三方广告、小程序净化、腾讯视频广告域名、B 站广告请求规则
- `cleaners/`：美团、拼多多、腾讯体育、腾讯视频、XClean、Xhey、哈啰出行、瓜子影视、黑料不打烊、B 站 gRPC、微信小程序、百度贴吧、中国移动 App、YouTube
- `signins/`：CalShot、洪泽论坛、NodeSeek、老百姓大药房、随乐游、蔚来、老娘舅、芜优停车、B 站榜单通知、悦马星空、QQ 音乐、莱充签到、PingMe、WeTalk、锅圈食汇、一点万象、星星充电、皖小能/芜湖充换电

会员/付费权益解锁、伪造收据校验、私有账号凭据、内嵌协议密钥与明确的访问限制绕过规则未纳入公开仓库；
上游排除文件清单、排除类别与原因见 [`QX-LOON-CONVERSION.md`](QX-LOON-CONVERSION.md)。
