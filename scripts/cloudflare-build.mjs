import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'

const require = createRequire(import.meta.url)
process.env.INIT_CWD = process.cwd()
execFileSync(process.execPath, [require.resolve('next/dist/bin/next'), 'build'], {
  stdio: 'inherit',
})
execFileSync(process.execPath, ['scripts/postbuild.mjs'], { stdio: 'inherit' })
const [{ headers }] = await require('../next.config.js')().headers()
writeFileSync(
  'out/_headers',
  '/*\n' + headers.map(({ key, value }) => '  ' + key + ': ' + value).join('\n') + '\n'
)
