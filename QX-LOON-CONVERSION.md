# QX → Loon 转换清单（pdddk-loon）

上游站点：https://zenmofeishi.github.io/Qx/　上游仓库：https://github.com/ZenmoFeiShi/Qx
目标仓库：https://github.com/xiaoxinkeji/pdddk-loon（分支 main）
Loon Script API：https://nsloon.app/docs/Script/script_api/

站点全部 53 个条目均已转换落地到本仓库。脚本业务逻辑未改动，仅注入运行时 API 兼容适配层；
上游来源 URL 与作者署名保留在脚本头注释中。所有 `.js` 通过 `node --check`，所有 `.plugin` 的脚本引用 0 断链。

## 目录结构

- `signins/`：定时签到与任务型插件（cron + http-request/http-response），脚本与同名 `.plugin` 配对。
- `cleaners/`：页面净化、广告与推荐位清理脚本插件。
- `rules/`：声明式 Rewrite / Rule 过滤片段，以及会员/权益类脚本插件。
- `conf/`：拼多多核心打卡导入配置。
- `scripts/`：拼多多核心运行脚本。

## 转换要点（QX → Loon）

- `$prefs` → `$persistentStore`（`read` / `write`）；`$notify` → `$notification.post`。
- `$task.fetch` 封装为基于 `$httpClient` 的 Promise；`$response.statusCode` 兜底读取 `$response.status`。
- QX `script-echo-response` → Loon `http-request` / `http-response` + `$done({ response: {...} })`；
  QX `script-request-body` → Loon `http-request ..., requires-body=true`。
- QX `jsonjq-response-body` 的赋值管道转写成 `script-response-body` 脚本（如 cwkj / xterm256 / coolapk profile）。
- 定时任务中 QX 的 `img-url=` 参数 Loon cron 不支持，转换时丢弃；UA 头判断移入脚本内部。
- 插件内 `script-path` 使用本仓库 `raw.githubusercontent.com` 完整地址，便于直接导入。

## 站点条目 → 仓库产物映射（53/53）

| # | slug | 类别 | 形态 | 名称 | 仓库产物 |
|---:|---|---|---|---|---|
| 1 | wetalk | sign | script | WeTalk 签到与视频奖励 | `signins/wetalk.plugin` |
| 2 | t3cx | sign | script | T3打车 签到与福气任务 | `rules/t3.plugin` |
| 3 | pingme | sign | script | PingMe 签到+视频奖励 | `signins/pingme.js` |
| 4 | midea | sign | script | 美的服务签到 | `signins/midea.plugin` |
| 5 | heiliao | ad | snippet | 黑料不打烊净化 | `cleaners/heiliao.js` |
| 6 | ymxk | sign | script | 悦马星空 签到 | `signins/ymxk.js` |
| 7 | pdddk | sign | script | 拼多多打卡（自动获取 CK） | `scripts/pdddk.loon.js` |
| 8 | qqmusic | sign | script | QQ音乐 签到与金币领奖 | `signins/qqmusic.plugin` |
| 9 | cmcc | ad | snippet | 中国移动 App 净化 | `cleaners/cmcc.js` |
| 10 | xclean | ad | snippet | XClean X 网页净化与自动翻译 | `cleaners/xclean.plugin` |
| 11 | wxnwhchd | sign | script | 皖小能/芜湖充换电 签到 | `signins/wxnwhchd.plugin` |
| 12 | wytc | sign | script | 芜优停车 签到与积分任务 | `signins/wytc.plugin` |
| 13 | laoniangjiu | sign | script | 老娘舅中式快餐 签到与积分商城 | `signins/laoniangjiu.js` |
| 14 | guoquan | sign | script | 锅圈食汇 签到与积分任务 | `signins/guoquan.plugin` |
| 15 | didi | ad | snippet | 滴滴出行净化 | `rules/didichuxing.plugin` |
| 16 | youtube | tool | snippet | YouTube 自动增强 | `cleaners/youtube.plugin` |
| 17 | xxcd | sign | script | 星星充电 签到与任务 | `signins/xxcd.plugin` |
| 18 | laichong | sign | script | 莱充 签到与视频任务 | `signins/laichong.plugin` |
| 19 | nio | sign | script | 蔚来 签到与惊喜商城 | `signins/nio.plugin` |
| 20 | hellobike | ad | snippet | 哈啰净化 | `cleaners/hellobike.plugin` |
| 21 | pinduoduo | ad | snippet | 拼多多净化 | `cleaners/pinduoduo.plugin` |
| 22 | txvideo | ad | snippet | 腾讯视频净化 | `cleaners/txvideo.plugin` |
| 23 | txsports | ad | snippet | 腾讯体育净化 | `cleaners/txsports.js` |
| 24 | xhey | ad | snippet | 今日水印相机广告净化 | `cleaners/xhey.plugin` |
| 25 | meituan | ad | snippet | 美团 App 净化 | `cleaners/meituan.js` |
| 26 | guazi | ad | snippet | 瓜子影视净化 | `cleaners/guazi.plugin` |
| 27 | hongze | sign | script | 洪泽论坛 签到（多账号） | `signins/hongze.js` |
| 28 | calshot | sign | script | CalShot 每日打卡 | `signins/calshot.js` |
| 29 | mixc | sign | script | 一点万象 签到 | `signins/mixc.plugin` |
| 30 | migu | vip | snippet | 咪咕视频解锁会员 | `rules/migu_vip.plugin` |
| 31 | mgtv | vip | snippet | 芒果 TV 解锁会员 | `rules/mgtv_vip.plugin` |
| 32 | bili | ad | snippet | B站 gRPC 数据包净化 | `cleaners/bili.plugin` |
| 33 | wxmini | ad | snippet | 小程序净化合集 | `cleaners/wxmini.plugin` |
| 34 | xzimu | vip | snippet | X字幕 无限翻译次数 | `rules/xzimu-unlock.plugin` |
| 35 | gyrfalcon | vip | script | GyrfalconVPN 解锁 VIP 节点 | `rules/gyrfalcon_unlock.plugin` |
| 36 | tuhu | ad | snippet | 途虎养车净化 | `rules/th.plugin` |
| 37 | tieba | ad | snippet | 百度贴吧净化 | `cleaners/tieba.plugin` |
| 38 | t3 | ad | snippet | T3 出行净化 | `rules/t3.plugin` |
| 39 | soul | ad | snippet | Soul 净化 | `rules/soul.plugin` |
| 40 | smzdm | ad | snippet | 什么值得买净化 | `rules/smzdm.plugin` |
| 41 | keep | ad | snippet | Keep 净化 | `rules/keep.plugin` |
| 42 | hupu | ad | snippet | 虎扑净化 | `rules/hp.plugin` |
| 43 | cwkj | vip | snippet | 畅玩空间 会员解锁 | `rules/cwkj.plugin` |
| 44 | nodeseek | sign | script | NS论坛 签到 | `signins/nodeseek.plugin` |
| 45 | weibo | ad | snippet | 微博净化 | `rules/wb.plugin` |
| 46 | coolapk | ad | snippet | 酷安全面净化 | `rules/coolapk.plugin` |
| 47 | xterm256 | vip | snippet | xTerm256 解锁会员 | `rules/xterm256.plugin` |
| 48 | mtb | vip | script | 磨题帮 解锁会员 | `rules/MTB.plugin` |
| 49 | lbx | sign | script | 老百姓大药房 签到 | `signins/lbx.js` |
| 50 | suileyoo | sign | script | 随乐游 签到 | `signins/sly.plugin` |
| 51 | bpzj | vip | script | 表盘专辑 解锁会员 | `rules/BPZJ.plugin` |
| 52 | bilibili-rank | tool | script | B站星榜热播通知 | `signins/bilibili-rank.plugin` |
| 53 | sf | ad | snippet | 顺丰净化 | `rules/sf.plugin` |

## 验证

- 49 个 `.js`：`node --check` 全部通过。
- 60 个 `.plugin`：`script-path` / `script-response-body` 引用全部存在，0 断链。
- 站点 53/53 条目均有对应仓库产物。
