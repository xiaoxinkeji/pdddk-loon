# pdddk-loon

把 https://zenmofeishi.github.io/Qx/ 上的全部 QX（Quantumult X）规则、脚本与签到任务转换为 Loon 插件的仓库。

- 原始站点：https://zenmofeishi.github.io/Qx/
- 原始仓库：https://github.com/ZenmoFeiShi/Qx
- 原始脚本：https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/pdddk.js?v=1.2.0
- 原始作者：TG@ZenMoFiShi（第三方脚本原作者署名保留在脚本头注释）
- Loon Script API：https://nsloon.app/docs/Script/script_api/

## 目录

- `conf/`：拼多多打卡导入配置（`pdddk.conf`、`pinduoduo-full.conf`）
- `scripts/`：拼多多核心运行脚本（`pdddk.loon.js`、`Pinduoduo.loon.js`）
- `cleaners/`：页面净化 / 广告清理脚本插件（17 个 `.js`、14 个 `.plugin`）
- `rules/`：声明式 Rewrite / Rule 过滤片段 + 会员/权益类脚本插件（9 个 `.js`、26 个 `.plugin`）
- `signins/`：定时签到与任务型插件（21 个 `.js`、20 个 `.plugin`）

站点全部 53 个条目均已转换落地；所有 49 个 `.js` 通过 `node --check` 语法校验，60 个 `.plugin` 的 `script-path` / `script-response-body` 引用全部指向仓库内存在的文件（0 断链）。逐项映射见 [`QX-LOON-CONVERSION.md`](QX-LOON-CONVERSION.md)。

## 导入方式

在 Loon 中按需导入对应 `.plugin` 文件；`script-path` 使用本仓库 `raw.githubusercontent.com` 完整地址，可直接拉取。签到脚本的账号凭据由用户在 Loon 本地存储中自行填写。
