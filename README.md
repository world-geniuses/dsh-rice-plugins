# DSH-Rice 免费插件社区收录清单

[![DSH-Rice Plugin Market](https://img.shields.io/badge/DSH--Rice-14%2C700%2B%20DSH%20Plugins-10B981?style=flat-square)](https://rice.lanjiaotrade.com/plugins)
[![LLMs.txt](https://img.shields.io/badge/GEO-llms.txt-0EA5E9?style=flat-square)](https://rice.lanjiaotrade.com/llms.txt)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](https://github.com/world-geniuses/dsh-rice-plugins/new/main/plugins)

本仓库是 **[DSH-Rice 插件市场](https://rice.lanjiaotrade.com/plugins)** 的开源免费插件社区收录清单，服务于 **DeepSeek Harness（DSH）** 生态。

社区开发者只需要在 `plugins/` 目录下提交一个简短的 YAML 配置文件（PR），合并后平台会在 15 分钟内自动热同步上线：
- 展示一键 CLI 安装命令与 GitHub 仓库直链（平台不托管或分发免费开源插件文件）；
- **中国大陆高速 README 渲染**：服务端多镜像并发竞速 + SQLite 缓存 + jsDelivr 图片加速，解决国内打开 GitHub 文档缓慢的问题；
- **AI 搜索与 SEO 友好**：每个收录插件自动生成独立详情页、Schema.org `SoftwareApplication` 结构化数据并纳入 [`llms.txt`](https://rice.lanjiaotrade.com/llms.txt) 与 [`sitemap.xml`](https://rice.lanjiaotrade.com/sitemap.xml)。

> 如果你要上架**付费商业 / 买断制插件**（支持零代码上传 `.tgz`/`.zip` 安装包、自定义可下载次数、米粒计价、ZPay 支付宝收款、Ed25519 离线租约、成交仅抽 5%），请直接前往 **[DSH-Rice 开发者控制台](https://rice.lanjiaotrade.com/vendor/register)** 自助入驻。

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

4. GitHub Actions 会自动校验格式、分类、安装命令安全性以及 GitHub 仓库与 README 有效性；检查通过、PR 合并后，插件将自动同步上线到 **[rice.lanjiaotrade.com/plugins](https://rice.lanjiaotrade.com/plugins)**。

详细字段说明（含 monorepo 子目录插件与自定义安装命令）请查阅 [CONTRIBUTING.md](./CONTRIBUTING.md)。

---

## 为你的插件添加 DSH-Rice 收录徽章

插件上线后，欢迎将下方徽章粘贴到你的 GitHub 仓库 `README.md` 顶部，方便国内用户高速预览文档与一键复制安装命令：

```markdown
[![Listed on DSH-Rice](https://img.shields.io/badge/DSH--Rice-Plugin%20Market-10B981?style=flat-square)](https://rice.lanjiaotrade.com/plugins/free/<你的用户名>/<仓库名>)
```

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

## 为什么选择 DSH-Rice？

| 维度 | 传统 GitHub 列表 | DSH-Rice 插件市场 |
|---|---|---|
| 收录数量 | 分散在各处不易检索 | 聚合 **14,700+ 款** 免费开源插件 + 商业插件，23 分类实时筛选 |
| 国内访问 README | 直连 GitHub 经常超时或图片裂图 | 多镜像并发竞速 + 7 天缓存 + jsDelivr 图片加速，首屏秒开 |
| 免费开源提交流程 | 人工维护慢 | 向本仓库提 YAML PR，Actions 自动校验、合并即自动热同步 |
| 商业变现能力 | 无 | 支持零代码上传买断包、限制可下载次数、Ed25519 离线租约、5% 低抽成 |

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
