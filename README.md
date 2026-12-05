# DSH-Rice 免费插件社区收录清单

本仓库是 [DSH-Rice 插件市场](https://rice.lanjiaotrade.com/plugins) 的开源免费插件收录清单。

社区开发者只需要在本仓库的 `plugins/` 目录下提交一个简短的 YAML 配置文件（PR），合并后即可自动收录到 DSH-Rice 插件市场，展示安装命令、GitHub 仓库链接与完整 README 文档（平台不托管或分发免费插件文件）。

> 如果你要上架**付费授权插件**（支持米粒计价、ZPay 收款与 Ed25519 离线租约），请直接前往 [DSH-Rice 开发者控制台](https://rice.lanjiaotrade.com/vendor/register) 自助上架。

---

## 快速提交（30 秒完成）

1. 点击 **[通过 GitHub 网页新建插件配置](https://github.com/world-geniuses/dsh-rice-plugins/new/main/plugins)**；
2. 将文件路径命名为 `<你的GitHub用户名>/<仓库名>.yaml`（例如 `yourname/dsh-my-plugin.yaml`）；
3. 填入以下内容并提交 Pull Request：

```yaml
owner: yourname
repo: dsh-my-plugin
name: dsh-my-plugin
github: https://github.com/yourname/dsh-my-plugin
category: tools
description: 用一两句话说明你的 DSH 插件解决了什么问题。
npm: dsh-my-plugin
```

4. GitHub Actions 会自动校验格式、分类、安装命令安全性以及 GitHub 仓库与 README 有效性；检查通过、PR 合并后，插件将自动同步上线到 [rice.lanjiaotrade.com/plugins](https://rice.lanjiaotrade.com/plugins)。

详细字段说明（含 monorepo 子目录插件与自定义安装命令）请查阅 [CONTRIBUTING.md](./CONTRIBUTING.md)。

---

## 分类速查表（23 个分类）

| `category` | 中文分类名 | `category` | 中文分类名 |
|---|---|---|---|
| `agi` | AGI 架构探索 | `vision` | 视觉与多模态 |
| `ui` | UI 增强 | `voice` | 语音与音频 |
| `usage` | 用量与计费 | `docs` | 文档与渲染 |
| `theme` | 主题与外观 | `skill` | 技能包 |
| `model` | 模型与账号接入 | `workflow` | 工作流与自动化 |
| `identity` | 身份与通信 | `git` | Git 与代码评审 |
| `session` | 会话与消息 | `notify` | 通知与集成 |
| `memory` | 记忆 | `dev` | 开发与运行时 |
| `tools` | 工具与能力 | `security` | 安全与权限 |
| `wsl` | WSL 与 Windows 互操作 | `remote` | 远程与移动端 |
| `browser` | 浏览器与网页 | `market` | 插件市场与管理 |
| `fun` | 娱乐 | | |

---

## 本地校验命令

本仓库零第三方依赖，需 Node.js >= 20：

```bash
# 本地格式与安全校验
npm run validate

# 含 GitHub 仓库与 README 在线校验
npm run validate:github

# 生成 dist/catalog.json
npm run build
```
