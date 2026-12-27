/**
 * 把 dist 产物打包成一个自包含的单文件 HTML（图片 base64 内嵌、CSS/JS 全内联），
 * 双击即可在浏览器中直接打开，无需服务器或 npm。
 *
 * 用法：npm run build && node scripts/build-standalone.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(root, 'dist')
const distHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8')

const cssMatch = distHtml.match(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/)
const jsMatch = distHtml.match(/<script[^>]+type="module"[^>]+src="([^"]+)"[^>]*>/)
if (!cssMatch || !jsMatch) {
  throw new Error('dist/index.html 中未找到样式或脚本引用，请先执行 npm run build')
}

const css = fs.readFileSync(path.join(distDir, cssMatch[1].replace(/^\//, '')), 'utf8')
let js = fs.readFileSync(path.join(distDir, jsMatch[1].replace(/^\//, '')), 'utf8')

// 将构建后的图片路径（立绘 + 推动贴图）全部替换为 data URI，使单文件完全离线可用
const assetRefs = [...new Set(js.match(/\/assets\/[^"'`\s)]+\.(?:webp|png|jpe?g|svg)/g) ?? [])]
for (const ref of assetRefs) {
  const file = path.join(distDir, ref.replace(/^\//, ''))
  if (!fs.existsSync(file)) throw new Error(`缺少图片资源：${file}`)
  const ext = path.extname(file).slice(1).toLowerCase()
  const mime = ext === 'webp' ? 'image/webp' : ext === 'png' ? 'image/png' : ext === 'svg' ? 'image/svg+xml' : 'image/jpeg'
  const base64 = fs.readFileSync(file).toString('base64')
  js = js.split(`"${ref}"`).join(`"data:${mime};base64,${base64}"`)
}

// 用函数形式替换，避免压缩 JS 中的 $& / $' / $` 被 String.replace 当成特殊模式展开
let html = distHtml
  .replace(cssMatch[0], () => `<style>\n${css}\n</style>`)
  .replace(jsMatch[0], () => `<script type="module">\n${js}\n</script>`)
  // 单文件不需要预加载标签
  .replace(/<link[^>]+rel="modulepreload"[^>]*>\s*/g, '')
  .replace('<meta name="theme-color"', '<meta name="generator" content="standalone single-file build" />\n    <meta name="theme-color"')

const outPath = path.join(root, '大肥鱼变祖器_单文件HTML版.html')
fs.writeFileSync(outPath, html, 'utf8')
console.log(`已生成单文件 HTML：${outPath}（${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MB，内嵌 ${assetRefs.length} 张图片）`)
