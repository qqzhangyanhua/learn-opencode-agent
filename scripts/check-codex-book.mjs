import { access, readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const bookDir = path.join(rootDir, 'docs', 'codex')

const chapterPattern = /^(?:[A-G]\d+|附录[Ａ-ＦA-F])-/

const files = (await readdir(bookDir)).filter((file) => file.endsWith('.md'))
const chapters = files.filter((file) => chapterPattern.test(file))
const numberedChapters = files.filter((file) => /^[A-G]\d+-/.test(file))
const issues = []

if (numberedChapters.length !== 41) {
  issues.push(`expected 41 numbered chapters, found ${numberedChapters.length}`)
}

const index = await readFile(path.join(bookDir, 'index.md'), 'utf8')
const declared = index.match(/Codex 源码电子书（(\d+) 章）/)?.[1]
if (declared !== String(numberedChapters.length)) {
  issues.push(`index chapter count does not match files: declared ${declared ?? 'missing'}, found ${numberedChapters.length}`)
}

const linkPattern = /\[[^\]]+\]\(([^)#]+)(?:#[^)]+)?\)/g
for (const file of files) {
  const content = await readFile(path.join(bookDir, file), 'utf8')
  const body = content.replace(/^```[\s\S]*?^```\s*$/gm, '')
  for (const match of body.matchAll(linkPattern)) {
    const target = match[1]
    if (target.startsWith('http') || target.startsWith('/')) continue
    try {
      await access(path.join(bookDir, target))
    } catch {
      issues.push(`${file}: missing internal link ${target}`)
    }
  }
}

if (issues.length > 0) {
  console.error('check:codex-book failed')
  for (const issue of issues) console.error(`- ${issue}`)
  process.exit(1)
}

console.log(`check:codex-book passed (${numberedChapters.length} chapters, internal links valid)`)
