# 提交免费插件指南（CONTRIBUTING）

欢迎将你的开源 DeepSeek Harness（DSH）插件提交到 DSH-Rice 插件市场！

## 一、收录要求

1. 插件源码托管在**公开可访问**的 GitHub 仓库（未归档）；
2. 仓库根目录（或 monorepo 子目录）包含有效的 `README.md` 说明文档；
3. 免费插件仅展示安装命令、GitHub 链接与 README，不提供平台安装包下载。

---

## 二、文件命名规范

每个插件对应 `plugins/` 下的一个独立 YAML 文件（避免多人 PR 互相冲突）：

- **普通仓库插件**：`plugins/<owner>/<repo>.yaml`
  - 示例：`plugins/WNLUO/dsh-mobile-plugin.yaml`
- **Monorepo 子目录插件**：`plugins/<owner>/<repo>--<subslug>.yaml`
  - 示例：`plugins/PC2005-cloud/dsh-pet--dsh-pet.yaml`

---

## 三、YAML 字段说明

| 字段 | 必填 | 说明 |
|---|---|---|
| `owner` | 是 | GitHub 用户名或组织名（须与目录名一致） |
| `repo` | 是 | GitHub 仓库名 |
| `category` | 是 | 分类 slug（见 [categories.json](./categories.json) 或 README 速查表） |
| `description` | 是 | 6–360 字的简洁中文（或双语）插件介绍 |
| `name` | 否 | 卡片展示名，留空默认使用 `repo`（或 `repo#subdir`） |
| `github` | 否 | GitHub 仓库地址（须匹配 `https://github.com/<owner>/<repo>`），留空自动推导 |
| `npm` | 否 | 已发布的 npm 包名（例如 `dsh-mobile-plugin` 或 `@scope/pkg`），填写后自动生成 npm + GitHub 双安装命令 |
| `subdir` | 否 | monorepo 子目录路径（例如 `packages/my-plugin`） |
| `install_cmd` | 否 | 自定义安装命令（必须以 `dsh plugin ` 开头，禁止 shell 特殊字符）；通常留空自动推导即可 |

### 示例 1：已发布到 npm 的标准插件

```yaml
owner: yourname
repo: dsh-awesome-tool
name: dsh-awesome-tool
github: https://github.com/yourname/dsh-awesome-tool
category: tools
description: 为 DeepSeek Harness 增加本地工作区快捷搜索与批量替换能力。
npm: dsh-awesome-tool
```

### 示例 2：仅从 GitHub 安装的 monorepo 子插件

```yaml
owner: yourname
repo: dsh-monorepo
subdir: packages/my-theme
name: dsh-monorepo#packages/my-theme
github: https://github.com/yourname/dsh-monorepo/tree/main/packages/my-theme
category: theme
description: 为 DSH Web UI 提供高对比度护眼宣纸主题。
```

---

## 四、修改已有插件信息

如果某个插件已在市场中，但你想补充更准确的中文简介、修正分类或更新 npm 包名，同样提交对应 `plugins/<owner>/<repo>.yaml` 即可——本仓库中提交的字段将**优先覆盖**自动抓取的上游元信息。
