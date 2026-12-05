/**
 * 极简零依赖平铺 YAML 解析器（专为插件收录配置文件设计）。
 * 支持：# 注释、单引号/双引号字符串、裸标量值与 > / | 多行块标量。
 */
export function parseSimpleYaml(text, filePath = '<input>') {
  const lines = String(text).replace(/\r\n/gu, '\n').split('\n')
  const data = {}

  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i]
    const trimmed = rawLine.trim()
    if (trimmed === '' || trimmed.startsWith('#')) continue

    const match = /^([a-z][a-z0-9_]*)\s*:\s*(.*)$/u.exec(rawLine)
    if (!match) {
      throw new Error(`${filePath}:${i + 1}: 无法解析的配置行「${trimmed}」，请使用 key: value 格式`)
    }

    const key = match[1]
    let rest = match[2].trim()

    // 多行块标量（| 或 >）
    if (rest === '|' || rest === '>' || rest === '|-' || rest === '>-') {
      const folded = rest.startsWith('>')
      const blockLines = []
      while (i + 1 < lines.length) {
        const nextLine = lines[i + 1]
        if (nextLine.trim() === '') {
          blockLines.push('')
          i += 1
          continue
        }
        if (/^\s+/u.test(nextLine)) {
          blockLines.push(nextLine.replace(/^\s+/u, ''))
          i += 1
          continue
        }
        break
      }
      const value = folded
        ? blockLines.join(' ').replace(/\s+/gu, ' ').trim()
        : blockLines.join('\n').trim()
      data[key] = value
      continue
    }

    // 带引号标量
    if (rest.startsWith('"')) {
      const endQuote = rest.lastIndexOf('"')
      if (endQuote <= 0) throw new Error(`${filePath}:${i + 1}: 双引号未闭合`)
      const inner = rest.slice(1, endQuote)
      data[key] = inner.replace(/\\(["\\ntr])/gu, (_, ch) => {
        if (ch === 'n') return '\n'
        if (ch === 't') return '\t'
        if (ch === 'r') return '\r'
        return ch
      })
      continue
    }

    if (rest.startsWith("'")) {
      const endQuote = rest.lastIndexOf("'")
      if (endQuote <= 0) throw new Error(`${filePath}:${i + 1}: 单引号未闭合`)
      data[key] = rest.slice(1, endQuote).replace(/''/gu, "'")
      continue
    }

    // 去掉行尾注释（要求 # 前有空白，避免截断 URL 中的 #subpath）
    const commentIdx = rest.search(/\s+#/u)
    if (commentIdx >= 0) rest = rest.slice(0, commentIdx).trim()

    if (rest === 'null' || rest === '~') data[key] = ''
    else data[key] = rest
  }

  return data
}
