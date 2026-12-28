// Builds desktop/plugin.js and THIRD_PARTY_NOTICES.txt. Packages come from ./node_modules (npm install), or from the folder in
// OPENUI_NODE_MODULES.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import { build } from 'esbuild'

const root = import.meta.dirname

// react-ui's own import of the full highlighter goes to src/highlighter.ts, whose imports go to the package.
const highlighter = {
  name: 'highlighter',
  setup({ onResolve, resolve }) {
    onResolve({ filter: /^react-syntax-highlighter$/ }, () => ({ path: path.join(root, 'src/highlighter.ts') }))
    onResolve({ filter: /^react-syntax-highlighter\/dist\/esm\// }, async ({ kind, path: file, pluginData }) => {
      if (pluginData !== 'resolved') {
        const ui = await resolve('@openuidev/react-ui', { kind, resolveDir: root })

        return resolve(file, { kind, pluginData: 'resolved', resolveDir: path.dirname(ui.path) })
      }
    })
  }
}

const { metafile } = await build({
  absWorkingDir: root,
  bundle: true,
  define: { 'process.env.NODE_ENV': '"production"' },
  entryPoints: ['src/index.tsx'],
  external: ['@hermes/plugin-sdk'],
  format: 'esm',
  jsx: 'automatic',
  legalComments: 'none',
  loader: { '.css': 'text' },
  metafile: true,
  minify: true,
  nodePaths: process.env.OPENUI_NODE_MODULES ? [process.env.OPENUI_NODE_MODULES] : [],
  plugins: [highlighter],
  outfile: 'desktop/plugin.js',
  target: 'chrome130'
})

console.log(Object.entries(metafile.outputs).map(([file, { bytes }]) => `${file} ${(bytes / 1e6).toFixed(1)} MB`).join('\n'))

const packages = new Map()

for (const file of Object.keys(metafile.inputs)) {
  const dir = path.resolve(root, file).match(/^.*\/node_modules\/(?:@[^/]+\/)?[^/]+/)?.[0]

  if (dir && existsSync(`${dir}/package.json`)) {
    const { license, name, version } = JSON.parse(readFileSync(`${dir}/package.json`, 'utf8'))
    const text = readdirSync(dir).find(entry => /^licen[cs]e/i.test(entry))
    packages.set(`${name} ${version}`, { license, text: text ? readFileSync(`${dir}/${text}`, 'utf8').trim() : '' })
  }
}

const notices = [...packages].sort(([a], [b]) => (a < b ? -1 : 1))
const rule = '='.repeat(80)

writeFileSync(
  path.join(root, 'THIRD_PARTY_NOTICES.txt'),
  `desktop/plugin.js contains the following packages.\n\n${notices
    .map(([name, { license, text }]) => `${rule}\n${name} (${license ?? 'see text'})\n${rule}\n\n${text || `Licensed under ${license}. The package has no licence file.`}\n`)
    .join('\n')}`
)

console.log(`${notices.length} bundled packages:`, Object.groupBy(notices.map(([, { license }]) => String(license)), l => l))
console.log('without a licence file:', notices.filter(([, { text }]) => !text).map(([name, { license }]) => `${name} (${license})`).join(', ') || 'none')
