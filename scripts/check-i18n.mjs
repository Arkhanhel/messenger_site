/* Checks that each locale mirrors the English structure for the given
   top-level keys (same object keys, same array lengths, same {{vars}}).
   Usage: node scripts/check-i18n.mjs ru de …   (default: all locales)
   Keys checked: v2, featuresPage, securityPage, pricingPage. */
import { build } from 'esbuild'
import { readdirSync } from 'node:fs'

const KEYS = ['v2', 'featuresPage', 'securityPage', 'pricingPage']
const dir = 'src/i18n/locales'
const load = async (code) => {
  const r = await build({ entryPoints: [`${dir}/${code}.ts`], bundle: true, write: false, format: 'esm', platform: 'node' })
  const src = r.outputFiles[0].text
  return (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default
}
const en = await load('en')
const codes = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(dir).map(f => f.replace('.ts', '')).filter(c => c !== 'en')
let bad = 0
const vars = (s) => (s.match(/\{\{\w+\}\}/g) || []).sort().join(',')
function cmp(a, b, path, code) {
  if (b === undefined) { console.log(`  ✗ ${code}: missing ${path}`); bad++; return }
  if (Array.isArray(a)) {
    if (!Array.isArray(b)) { console.log(`  ✗ ${code}: ${path} should be an array`); bad++; return }
    if (a.length !== b.length) { console.log(`  ✗ ${code}: ${path} has ${b.length} items, expected ${a.length}`); bad++ }
    a.forEach((x, i) => cmp(x, b[i], `${path}[${i}]`, code)); return
  }
  if (a && typeof a === 'object') {
    if (!b || typeof b !== 'object') { console.log(`  ✗ ${code}: ${path} should be an object`); bad++; return }
    for (const k of Object.keys(a)) cmp(a[k], b[k], `${path}.${k}`, code)
    for (const k of Object.keys(b)) if (!(k in a)) { console.log(`  ✗ ${code}: extra key ${path}.${k}`); bad++ }
    return
  }
  if (typeof a !== typeof b) { console.log(`  ✗ ${code}: ${path} type ${typeof b}, expected ${typeof a}`); bad++; return }
  if (typeof a === 'string' && vars(a) !== vars(b)) { console.log(`  ✗ ${code}: ${path} placeholders differ (${vars(b)} vs ${vars(a)})`); bad++ }
}
for (const code of codes) {
  const loc = await load(code)
  const before = bad
  for (const k of KEYS) cmp(en[k], loc[k], k, code)
  console.log(bad === before ? `  ✓ ${code}` : `  ✗ ${code}: ${bad - before} issue(s)`)
}
process.exit(bad ? 1 : 0)
