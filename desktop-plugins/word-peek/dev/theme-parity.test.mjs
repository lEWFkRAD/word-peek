import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const devDir = path.dirname(fileURLToPath(import.meta.url))
const localRoot = path.resolve(devDir, '../..')
const repoRoot = path.basename(localRoot) === 'desktop-plugins' ? path.dirname(localRoot) : localRoot

const HEX_COLOR_RE = /(?<![\w&-])#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![\w-])/g

test('Word Peek UI sources avoid dead --ui-bg-base and hardcoded hex colors', () => {
  for (const file of ['plugin.js', 'panel.js', 'reader.js']) {
    const source = fs.readFileSync(path.join(devDir, file), 'utf8')
    assert.equal(source.includes('--ui-bg-base'), false, `${file} still references undefined --ui-bg-base`)
    assert.deepEqual(source.match(HEX_COLOR_RE) || [], [], `${file} contains hardcoded hex colors`)
  }
})

test('Word Peek uses Hermes 1.0 Portal semantic tokens and scoped style/event cleanup', () => {
  const pluginSrc = fs.readFileSync(path.join(devDir, 'plugin.js'), 'utf8')
  const panelSrc = fs.readFileSync(path.join(devDir, 'panel.js'), 'utf8')
  const readerSrc = fs.readFileSync(path.join(devDir, 'reader.js'), 'utf8')
  const combined = [pluginSrc, panelSrc, readerSrc].join('\n')

  for (const token of [
    '--portal-surface-elevated',
    '--portal-surface-stage',
    '--portal-surface-card',
    '--portal-surface-field',
    '--portal-surface-control',
    '--portal-surface-brand',
    '--portal-text-on-brand',
    '--portal-stroke-floating',
    '--portal-stroke-hairline',
    '--portal-shadow-floating',
    '--portal-radius-floating',
    '--portal-radius-control',
    '--portal-focus-ring-color',
    '--portal-text-danger',
  ]) {
    assert.equal(combined.includes(token), true, `Missing Hermes 1.0 Portal token: ${token}`)
  }

  assert.equal(pluginSrc.includes('pluginContext?.addEventListener'), true, 'plugin.js should use ctx.addEventListener')
  assert.equal(readerSrc.includes('ctx?.addEventListener'), true, 'reader.js should use ctx.addEventListener')
  assert.equal(readerSrc.includes("document.getElementById('word-peek-reader-style')?.remove()"), true, 'reader.js should remove injected style on dispose')
})

test('manifest declares requires_hermes and shipped desktop bundle stays theme-clean', () => {
  const manifest = fs.readFileSync(path.join(repoRoot, 'plugin.yaml'), 'utf8')
  assert.match(manifest, /^requires_hermes:\s*['"]?>=1\.0\.0['"]?\s*$/m)

  const distPath = path.join(devDir, 'dist/plugin.js')
  const bundlePath = fs.existsSync(distPath) ? distPath : path.join(repoRoot, 'desktop/plugin.js')
  const bundle = fs.readFileSync(bundlePath, 'utf8')
  assert.equal(bundle.includes('--ui-bg-base'), false, 'bundled plugin.js still references --ui-bg-base')
  assert.equal(bundle.includes('--portal-surface-elevated'), true, 'bundled plugin.js missing Portal tokens')
})
