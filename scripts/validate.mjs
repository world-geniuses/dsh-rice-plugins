/**
 * 校验 plugins/ 目录下所有免费插件 YAML 配置文件。
 *
 * 用法：
 *   node scripts/validate.mjs                  # 本地离线格式/安全校验
 *   node scripts/validate.mjs --check-github   # 额外调用 GitHub API 校验仓库公开存在且含 README
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseSimpleYaml } from './yaml.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PLUGINS_DIR = path.join(ROOT, 'plugins')
const CATEGORIES = JSON.parse(fs.readFileSync(path.join(ROOT, 'categories.json'), 'utf8'))
const CATEGORY_SET = new Set(CATEGORIES.map((c) => c.slug))

const ALLOWED_KEYS = new Set([
  'owner',
  'repo',
  'name',
  'subdir',
  'github',
  'category',
  'description',
  'npm',
  'install_cmd',
  'added',
])

const GH_SEGMENT_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/u
const NPM_PKG_RE = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]{0,213}$/u
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/u
const UNSAFE_SHELL_RE = /[;&|`$<>\\\r\n]/u

export function listYamlFiles(dir = PLUGINS_DIR) {
  if (!fs.existsSync(dir)) return []
  const files = []
  function walk(current) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name)
      if (entry.isDirectory()) {
        walk(full)
      } else if (entry.isFile() && /\.(?:ya?ml)$/iu.test(entry.name) && !entry.name.startsWith('_')) {
        files.push(full)
      }
    }
  }
  walk(dir)
  return files.sort()
}

export function normalizePluginFile(absFile) {
  const relFile = path.relative(ROOT, absFile).replaceAll(path.sep, '/')
  const errors = []

  let raw
  try {
    raw = parseSimpleYaml(fs.readFileSync(absFile, 'utf8'), relFile)
  } catch (err) {
    return { relFile, entry: null, errors: [err.message] }
  }

  for (const key of Object.keys(raw)) {
    if (!ALLOWED_KEYS.has(key)) {
      errors.push(`${relFile}: 不支持的字段「${key}」`)
    }
  }

  const owner = String(raw.owner || '').trim()
  const repo = String(raw.repo || '').trim()
  const subdir = String(raw.subdir || '').trim().replace(/^\/+|\/+$/gu, '')
  const name = String(raw.name || (subdir ? `${repo}#${subdir}` : repo)).trim()
  const category = String(raw.category || '').trim().toLowerCase()
  const description = String(raw.description || '').trim()
  const npm = String(raw.npm || '').trim()
  const github = String(raw.github || '').trim()
  const installCmdInput = String(raw.install_cmd || '').trim()
  const added = String(raw.added || '').trim()

  if (!GH_SEGMENT_RE.test(owner)) errors.push(`${relFile}: owner 不合法「${owner}」`)
  if (!GH_SEGMENT_RE.test(repo)) errors.push(`${relFile}: repo 不合法「${repo}」`)
  if (subdir && (subdir.includes('..') || subdir.startsWith('/'))) {
    errors.push(`${relFile}: subdir 不能包含 .. 或前导斜杠`)
  }
  if (!name || name.length > 120) errors.push(`${relFile}: name 不能为空且不能超过 120 字符`)
  if (!CATEGORY_SET.has(category)) {
    errors.push(`${relFile}: category「${category}」无效，合法值为：${Array.from(CATEGORY_SET).join(', ')}`)
  }
  if (description.length < 6 || description.length > 360) {
    errors.push(`${relFile}: description 长度需在 6–360 字符之间（当前 ${description.length}）`)
  }
  if (npm && !NPM_PKG_RE.test(npm)) {
    errors.push(`${relFile}: npm 包名格式不合法「${npm}」`)
  }
  if (added && !DATE_RE.test(added)) {
    errors.push(`${relFile}: added 日期需为 YYYY-MM-DD 格式`)
  }

  // 校验目录结构：plugins/<owner>/<repo>.yaml 或 plugins/<owner>/<repo>--<subslug>.yaml
  const expectedDir = `plugins/${owner}/`
  if (owner && !relFile.startsWith(expectedDir)) {
    errors.push(`${relFile}: 文件必须放在 ${expectedDir} 目录下`)
  }
  const baseName = path.basename(relFile).replace(/\.(?:ya?ml)$/iu, '')
  if (repo && !subdir && baseName !== repo) {
    errors.push(`${relFile}: 文件名应为 ${repo}.yaml`)
  }
  if (repo && subdir && !baseName.startsWith(`${repo}--`)) {
    errors.push(`${relFile}: monorepo 子插件文件名应以 ${repo}-- 开头（例如 ${repo}--${subdir.replaceAll('/', '-')}.yaml）`)
  }

  // 校验 github 字段（如果填写）必须与 owner/repo 匹配，防欺骗跳转
  const canonicalRepoUrl = `https://github.com/${owner}/${repo}`
  if (github) {
    const cleanGh = github.replace(/\.git$/iu, '').replace(/\/+$/u, '')
    const matchesRoot = cleanGh.toLowerCase() === canonicalRepoUrl.toLowerCase()
    const matchesTree = subdir && cleanGh.toLowerCase().startsWith(`${canonicalRepoUrl.toLowerCase()}/tree/`)
    if (!matchesRoot && !matchesTree) {
      errors.push(`${relFile}: github 地址必须指向 ${canonicalRepoUrl}${subdir ? ` 或其子目录 tree 链接` : ''}`)
    }
  }

  // 校验安装命令白名单（防 shell 注入）
  const defaultCmd = npm
    ? `dsh plugin --profile web add ${npm}`
    : `dsh plugin --profile web add github:${owner}/${repo}${subdir ? `#${subdir}` : ''}`
  const installCmd = installCmdInput || defaultCmd
  if (!installCmd.startsWith('dsh plugin ')) {
    errors.push(`${relFile}: install_cmd 必须以 "dsh plugin " 开头`)
  }
  if (UNSAFE_SHELL_RE.test(installCmd)) {
    errors.push(`${relFile}: install_cmd 包含不允许的 shell 特殊字符`)
  }

  const slug = `${owner}/${baseName}`
  return {
    relFile,
    errors,
    entry: errors.length === 0
      ? {
        slug,
        owner,
        repo,
        subdir: subdir || null,
        name,
        category,
        description,
        npm: npm ? 1 : 0,
        pkg: npm || null,
        cmd: installCmd,
        added: added || null,
      }
      : null,
  }
}

async function verifyGitHubRepo(entry, token) {
  const headers = {
    'user-agent': 'dsh-rice-plugins-validator/1.0',
    accept: 'application/vnd.github+json',
    ...(token ? { authorization: `Bearer ${token}` } : {}),
  }
  const repoUrl = `https://api.github.com/repos/${encodeURIComponent(entry.owner)}/${encodeURIComponent(entry.repo)}`
  const res = await fetch(repoUrl, { headers })
  if (!res.ok) {
    return `${entry.slug}: GitHub 仓库不存在或不可访问（HTTP ${res.status}）`
  }
  const info = await res.json()
  if (info.private) return `${entry.slug}: 仅收录公开仓库`
  if (info.archived) return `${entry.slug}: 仓库已归档，暂不收录`

  const readmeUrl = entry.subdir
    ? `https://api.github.com/repos/${encodeURIComponent(entry.owner)}/${encodeURIComponent(entry.repo)}/contents/${entry.subdir.split('/').map(encodeURIComponent).join('/')}`
    : `https://api.github.com/repos/${encodeURIComponent(entry.owner)}/${encodeURIComponent(entry.repo)}/readme`
  const rmRes = await fetch(readmeUrl, { headers })
  if (!rmRes.ok) {
    return `${entry.slug}: 未检测到有效${entry.subdir ? `子目录 ${entry.subdir}` : ' README'}（HTTP ${rmRes.status}）`
  }
  return null
}

async function main() {
  const checkGithub = process.argv.includes('--check-github')
  const token = process.env.GITHUB_TOKEN || ''
  const files = listYamlFiles()
  const allErrors = []
  const seenSlugs = new Map()
  const entries = []

  for (const file of files) {
    const { relFile, entry, errors } = normalizePluginFile(file)
    allErrors.push(...errors)
    if (!entry) continue
    const key = entry.slug.toLowerCase()
    if (seenSlugs.has(key)) {
      allErrors.push(`${relFile}: 重复的插件 slug「${entry.slug}」（与 ${seenSlugs.get(key)} 冲突）`)
      continue
    }
    seenSlugs.set(key, relFile)
    entries.push(entry)
  }

  if (checkGithub && allErrors.length === 0) {
    for (const entry of entries) {
      const ghErr = await verifyGitHubRepo(entry, token)
      if (ghErr) allErrors.push(ghErr)
    }
  }

  if (allErrors.length > 0) {
    console.error(`[validate] 发现 ${allErrors.length} 处错误：`)
    for (const err of allErrors) console.error(`  - ${err}`)
    process.exit(1)
  }

  console.log(`[validate] 全部通过：共校验 ${entries.length} 个插件配置文件${checkGithub ? '（含 GitHub 在线校验）' : ''}`)
}

if (process.argv[1] && /validate\.mjs$/u.test(process.argv[1])) {
  main().catch((err) => {
    console.error('[validate] 执行异常:', err)
    process.exit(1)
  })
}
