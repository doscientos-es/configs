import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join, resolve } from 'node:path'
import test from 'node:test'

const preset = resolve(import.meta.dirname, '..', '.githooks')
const pathKey = Object.keys(process.env).find((key) => key.toLowerCase() === 'path') ?? 'PATH'

function fixture(t, initialize = true) {
  const root = mkdtempSync(join(tmpdir(), 'doscientos hooks '))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const env = {
    ...process.env,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: join(root, 'no-global-config'),
    GIT_CONFIG_COUNT: '0',
  }
  const run = (file, args) => spawnSync(file, args, { cwd: root, env, encoding: 'utf8' })
  const git = (...args) => run('git', args)
  const emptyTemplate = join(root, 'empty-template')
  mkdirSync(emptyTemplate)
  if (initialize) assert.equal(git('init', '--quiet', `--template=${emptyTemplate}`).status, 0)
  cpSync(preset, join(root, '.githooks'), { recursive: true })
  writeFileSync(
    join(root, 'package.json'),
    JSON.stringify({ scripts: { 'quality:quick': 'test' } }),
  )
  const install = () => run(process.execPath, [join(root, '.githooks', 'install.mjs')])
  return { root, env, run, git, install }
}

test('installer is local and idempotent, and Git executes the read-only hook', (t) => {
  const { root, env, git, install } = fixture(t)
  assert.equal(install().status, 0)
  assert.equal(install().status, 0)
  assert.equal(git('config', '--local', '--get', 'core.hooksPath').stdout.trim(), '.githooks')

  // Synthetic staged/unstaged versions: a rejected commit must preserve both.
  writeFileSync(join(root, 'partial.txt'), 'staged\n')
  assert.equal(git('add', 'partial.txt').status, 0)
  writeFileSync(join(root, 'partial.txt'), 'unstaged\n')
  const indexBefore = git('write-tree').stdout
  const bin = join(root, 'test-bin')
  mkdirSync(bin)
  env[pathKey] = `${bin}${delimiter}${process.env[pathKey]}`

  for (const exitCode of [7, 0]) {
    writeFileSync(
      join(bin, 'pnpm'),
      `#!/bin/sh\nprintf '%s\\n' "$*" > hook-invocation.txt\nexit ${exitCode}\n`,
      { mode: 0o755 },
    )
    const result = git('hook', 'run', 'pre-commit')
    assert.equal(result.status === 0, exitCode === 0, result.stderr)
    assert.equal(readFileSync(join(root, 'hook-invocation.txt'), 'utf8').trim(), 'quality:quick')
    assert.equal(git('write-tree').stdout, indexBefore)
    assert.equal(readFileSync(join(root, 'partial.txt'), 'utf8'), 'unstaged\n')
  }
})

test('installer preserves an existing hooksPath', (t) => {
  const { git, install } = fixture(t)
  assert.equal(git('config', '--local', 'core.hooksPath', 'custom-hooks').status, 0)
  assert.equal(install().status, 1)
  assert.equal(git('config', '--local', '--get', 'core.hooksPath').stdout.trim(), 'custom-hooks')
})

test('installer refuses to hide existing default hooks', (t) => {
  const { root, git, install } = fixture(t)
  mkdirSync(join(root, '.git', 'hooks'), { recursive: true })
  writeFileSync(join(root, '.git', 'hooks', 'pre-push'), '#!/bin/sh\nexit 0\n')
  assert.equal(install().status, 1)
  assert.equal(git('config', '--local', '--get', 'core.hooksPath').status, 1)
  assert.equal(readFileSync(join(root, '.git', 'hooks', 'pre-push'), 'utf8'), '#!/bin/sh\nexit 0\n')
})

test('installer refuses a package without the quick gate', (t) => {
  const { root, git, install } = fixture(t)
  writeFileSync(join(root, 'package.json'), '{}')
  assert.equal(install().status, 1)
  assert.equal(git('config', '--local', '--get', 'core.hooksPath').status, 1)
})

test('installer refuses an uninitialized repository', (t) => {
  const { install } = fixture(t, false)
  assert.equal(install().status, 1)
})

test('installer in a nested package cannot change the parent repository', (t) => {
  const { root, run, git } = fixture(t)
  const nested = join(root, 'nested-package')
  cpSync(join(root, '.githooks'), join(nested, '.githooks'), { recursive: true })
  writeFileSync(
    join(nested, 'package.json'),
    JSON.stringify({ scripts: { 'quality:quick': 'test' } }),
  )
  assert.equal(run(process.execPath, [join(nested, '.githooks', 'install.mjs')]).status, 1)
  assert.equal(git('config', '--local', '--get', 'core.hooksPath').status, 1)
})

test('package quality scripts and published hook recipe stay connected', () => {
  const { scripts, files } = JSON.parse(readFileSync(resolve(preset, '..', 'package.json'), 'utf8'))
  assert.ok(files.includes('.githooks'))
  assert.equal(scripts['hooks:install'], 'node .githooks/install.mjs')
  assert.equal(scripts['quality:quick'], 'pnpm format:check && pnpm lint')
  assert.equal(scripts.quality, 'pnpm format:check && pnpm lint && pnpm test')
  assert.match(scripts['release:check'], /^pnpm quality && /)
  assert.doesNotMatch(
    readFileSync(join(preset, 'pre-commit'), 'utf8'),
    /\r|--fix|--write|stash|git add/,
  )
})
