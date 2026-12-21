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

完整插件 Raw 地址：`https://raw.githubusercontent.com/xiaoxinkeji/pdddk-loon/main/conf/pinduoduo-full.conf`
