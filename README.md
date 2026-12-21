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

Some QX catalog entries were intentionally left out because their source contains incomplete encrypted-response transforms or embedded protocol secrets. The public release includes only files in these directories and the existing Pinduoduo files.


## 其他 QX 项目的 Loon 转换

当前目录收录独立插件草稿，源规则归属与原作者信息保留。已完成语法校验；实际 App 行为仍需在 Loon 中按需启用并测试。会员/付费权益解锁、伪造收据与明确的访问限制绕过规则未纳入。含未完成加密脚本的中国移动草稿只留在本地工作区，未发布。

- `rules/`：滴滴、途虎、贴吧、T3、Soul、什么值得买、Keep、虎扑、微博、酷安、顺丰、瓜子、黑料不打烊、哈啰第三方广告、小程序净化、腾讯视频广告域名、B 站广告请求规则
- `cleaners/`：美团、拼多多、腾讯体育、XClean、Xhey（各自插件与脚本）
- `signins/`：CalShot、洪泽论坛、NodeSeek、老百姓大药房、随乐游、蔚来、老娘舅、芜优停车、B 站榜单通知、悦马星空、QQ 音乐、莱充签到

完整工作区审计清单与转换说明见发布目录中的 `QX-LOON-CONVERSION.md`。
