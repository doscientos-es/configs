import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { astroConfig } from '../astro.js'
import { baseConfig } from '../base.js'
import { doscientosUiConfig, doscientosUiStrictConfig } from '../doscientos-ui.js'
import { createFeatureLayersConfig } from '../feature-layers.js'
import { reactDoscientosUiConfig } from '../react-doscientos-ui.js'
import { reactNextDoscientosUiConfig } from '../react-next-doscientos-ui.js'
import { reactNextConfig } from '../react-next.js'
import { reactViteDoscientosUiConfig } from '../react-vite-doscientos-ui.js'
import { reactViteConfig } from '../react-vite.js'
import { reactConfig } from '../react.js'
import { typescriptConfig } from '../typescript.js'
import { createVitestConfig } from '../vitest.js'

test('base policy keeps high-signal safety rules enabled', () => {
  assert.equal(baseConfig.rules['no-debugger'], 'error')
  assert.equal(baseConfig.rules['import/no-cycle'], 'error')
  assert.equal(baseConfig.rules.eqeqeq[2].null, 'ignore')
  for (const pattern of [
    '.agent/**',
    '.agents/**',
    '.claude/**',
    '.codex/**',
    '.continue/**',
    '.cursor/**',
    '.gemini/**',
    '.opencode/**',
    '.pi/**',
    '.roo/**',
    '.windsurf/**',
    'node_modules/**',
  ]) {
    assert.ok(baseConfig.ignorePatterns.includes(pattern))
  }
})

test('framework profiles compose their intended foundations', () => {
  assert.equal(reactConfig.extends[0], typescriptConfig)
  assert.equal(reactViteConfig.extends[0], reactConfig)
  assert.equal(reactNextConfig.extends[0], reactConfig)
  assert.equal(astroConfig.extends[0], typescriptConfig)
})

test('Doscientos UI profiles register design-system and native-element guidance', () => {
  assert.deepEqual(doscientosUiConfig.jsPlugins, ['@shadcn/lint'])
  assert.equal(doscientosUiConfig.settings.shadcn.ui, '@doscientos/ui')
  assert.equal(doscientosUiConfig.rules['shadcn/no-raw-colors'], 'warn')
  assert.equal(doscientosUiConfig.rules['react/forbid-elements'][0], 'warn')
  assert.equal(reactDoscientosUiConfig.extends[0], reactConfig)
  assert.equal(reactViteDoscientosUiConfig.extends[0], reactViteConfig)
  assert.equal(reactNextDoscientosUiConfig.extends[0], reactNextConfig)
})

test('Doscientos UI strict profile fails on raw colors and native controls only', () => {
  assert.equal(doscientosUiStrictConfig.rules['shadcn/no-raw-colors'], 'error')
  assert.equal(doscientosUiStrictConfig.rules['react/forbid-elements'][0], 'error')
  assert.equal(doscientosUiStrictConfig.rules['shadcn/no-restyle'][0], 'warn')
  assert.equal(doscientosUiStrictConfig.rules['shadcn/no-arbitrary-values'][0], 'warn')
  assert.deepEqual(
    doscientosUiStrictConfig.rules['react/forbid-elements'][1],
    doscientosUiConfig.rules['react/forbid-elements'][1],
  )
})

test('Vitest factory provides strict and overrideable coverage thresholds', () => {
  const config = createVitestConfig({ coverage: { thresholds: { branches: 85 } } })
  assert.equal(config.coverage.thresholds.lines, 80)
  assert.equal(config.coverage.thresholds.branches, 85)
  assert.equal(config.clearMocks, true)
})

test('feature profile protects feature internals', () => {
  const config = createFeatureLayersConfig()
  assert.equal(config.rules['no-restricted-imports'][0], 'error')
})

test('structure checker supports TanStack file-based route adapters explicitly', () => {
  const fixture = mkdtempSync(join(tmpdir(), 'doscientos-structure-'))
  const sourceRoot = join(fixture, 'src')

  try {
    mkdirSync(join(sourceRoot, 'routes'), { recursive: true })
    mkdirSync(join(sourceRoot, 'demos'), { recursive: true })
    mkdirSync(join(sourceRoot, 'features', 'crm', 'ui'), { recursive: true })
    writeFileSync(join(sourceRoot, 'routeTree.gen.ts'), 'export {}')
    writeFileSync(join(sourceRoot, 'demos', 'crm.ts'), 'export {}')
    writeFileSync(join(sourceRoot, 'routes', '__root.tsx'), 'export {}')
    writeFileSync(join(sourceRoot, 'routes', 'contactos.$id.tsx'), 'export {}')
    writeFileSync(join(sourceRoot, 'features', 'crm', 'ui', 'crm-page.tsx'), 'export {}')

    execFileSync(process.execPath, [
      join(import.meta.dirname, '../structure/check-structure.mjs'),
      '--root',
      sourceRoot,
      '--tanstack-router',
    ])
  } finally {
    rmSync(fixture, { force: true, recursive: true })
  }
})
