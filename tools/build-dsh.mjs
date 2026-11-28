// 生成 DSH 版用的静态素材：dsh/art/*.svg（珠小峰八款表情）与 dsh/art/scene-{light,dark}.svg（雪山背景）。
// 素材的唯一来源是 Claude Code 版的 hooks/scene.ts 与 hooks/pet.ts，两边保持同一套画面。
// 用法（仓库根目录）：node tools/build-dsh.mjs
import { build } from 'esbuild'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const hooks = join(root, 'themes/zhufeng-theme/hooks')
const out = join(root, 'dsh/art')
mkdirSync(out, { recursive: true })

const bundle = join(tmpdir(), `zhufeng-dsh-${process.pid}.mjs`)
await build({
  stdin: { contents: `export { sceneSvg } from './scene'\nexport { petSvg } from './pet'`, resolveDir: hooks, loader: 'ts' },
  bundle: true, format: 'esm', outfile: bundle, logLevel: 'error',
})
const { sceneSvg, petSvg } = await import(pathToFileURL(bundle).href)

// 场景的深色规则写在 @media (prefers-color-scheme: dark) 里；DSH 用自己的开关切深浅色，
// 所以拆成两张：浅色版去掉这段，深色版把这段规则无条件放到最后。
function splitScene(svg) {
  const start = svg.indexOf('@media (prefers-color-scheme: dark){')
  if (start < 0) throw new Error('scene has no dark block')
  let depth = 0, end = -1
  for (let i = svg.indexOf('{', start); i < svg.length; i++) {
    if (svg[i] === '{') depth++
    else if (svg[i] === '}' && --depth === 0) { end = i; break }
  }
  const inner = svg.slice(svg.indexOf('{', start) + 1, end)
  const light = svg.slice(0, start) + svg.slice(end + 1)
  const styleEnd = light.indexOf('</style>')
  const dark = light.slice(0, styleEnd) + inner + '\n' + light.slice(styleEnd)
  return { light, dark }
}

const scene = splitScene(sceneSvg())
writeFileSync(join(out, 'scene-light.svg'), scene.light)
writeFileSync(join(out, 'scene-dark.svg'), scene.dark)
for (const mood of ['idle', 'received', 'thinking', 'reading', 'cheer', 'done', 'confused', 'summit']) {
  writeFileSync(join(out, `${mood}.svg`), petSvg(mood))
}
console.log('wrote', out)
