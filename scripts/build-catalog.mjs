/**
 * 将 plugins/<owner>/*.yaml 打包生成 dist/catalog.json，供 DSH-Rice 主站热拉取合并。
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { listYamlFiles, normalizePluginFile } from './validate.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT_FILE = path.join(ROOT, 'dist', 'catalog.json')

function gitAddedDate(absFile) {
  try {
    const out = execFileSync(
      'git',
      ['log', '--diff-filter=A', '--follow', '--format=%cs', '-1', '--', absFile],
      { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    ).trim()
    if (/^\d{4}-\d{2}-\d{2}$/u.test(out)) return out
  } catch {
    // ignore outside git repo
  }
  return new Date().toISOString().slice(0, 10)
}

async function fetchStars(owner, repo, token) {
  if (process.env.SKIP_GITHUB_STARS === '1') return 0
  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
      {
        headers: {
          'user-agent': 'dsh-rice-plugins-builder/1.0',
          accept: 'application/vnd.github+json',
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
      },
    )
    if (!res.ok) return 0
    const data = await res.json()
    return Number.isFinite(Number(data.stargazers_count)) ? Number(data.stargazers_count) : 0
  } catch {
    return 0
  }
}

async function main() {
  const token = process.env.GITHUB_TOKEN || ''
  const files = listYamlFiles()
  const items = []
  const errors = []

  for (const file of files) {
    const { entry, errors: fileErrors } = normalizePluginFile(file)
    if (fileErrors.length > 0 || !entry) {
      errors.push(...fileErrors)
      continue
    }
    const stars = await fetchStars(entry.owner, entry.repo, token)
    const added = entry.added || gitAddedDate(file)
    const record = {
      s: entry.slug,
      o: entry.owner,
      r: entry.repo,
      n: entry.name,
      c: entry.category,
      d: entry.description,
      cmd: entry.cmd,
      st: stars,
      dl: null,
      at: added,
      npm: entry.npm,
    }
    if (entry.subdir) record.sub = entry.subdir
    if (entry.pkg) record.pkg = entry.pkg
    items.push(record)
  }

  if (errors.length > 0) {
    console.error('[build] 校验失败，终止构建：')
    for (const err of errors) console.error(`  - ${err}`)
    process.exit(1)
  }

  items.sort((a, b) => (b.st - a.st) || b.at.localeCompare(a.at) || a.s.localeCompare(b.s))

  const payload = {
    version: 1,
    source: 'https://github.com/world-geniuses/dsh-rice-plugins',
    generated_at: new Date().toISOString(),
    count: items.length,
    items,
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true })
  fs.writeFileSync(OUT_FILE, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
  console.log(`[build] wrote ${items.length} plugins -> ${path.relative(ROOT, OUT_FILE)}`)
}

main().catch((err) => {
  console.error('[build] 执行失败:', err)
  process.exit(1)
})
