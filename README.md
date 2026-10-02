# @doscientos/configs

Fast, strict, framework-aware engineering standards for Doscientos projects.

## Installation

Install only the peers required by the selected profile. Oxlint and Oxfmt run
natively. The Doscientos UI profiles additionally install and register
`@shadcn/lint` through the published `@doscientos/configs` dependency.

## Oxlint profiles

- `@doscientos/configs/oxlint/base`: language-agnostic correctness, safety and
  import-cycle rules.
- `@doscientos/configs/oxlint/typescript`: strict TypeScript rules suitable for
  applications that validate external data at their boundaries.
- `@doscientos/configs/oxlint/typescript-strict`: adds `no-unsafe-*` rules for
  fully typed domain libraries.
- `@doscientos/configs/oxlint/react`: React libraries and generic browser apps.
- `@doscientos/configs/oxlint/react-vite`: React/Vite with Fast Refresh rules.
- `@doscientos/configs/oxlint/react-next`: React/Next with non-blocking Next guidance.
- `@doscientos/configs/oxlint/react-doscientos-ui`: React plus the Doscientos UI policy.
- `@doscientos/configs/oxlint/react-vite-doscientos-ui`: React/Vite plus the Doscientos UI policy.
- `@doscientos/configs/oxlint/react-next-doscientos-ui`: React/Next plus the Doscientos UI policy.
- `@doscientos/configs/oxlint/astro`: Astro plus TypeScript rules.
- `@doscientos/configs/oxlint/node`: server and script profile; permits logging.
- `@doscientos/configs/architecture`: feature-layer import boundaries.

Compose profiles in `oxlint.config.ts`. Keep exceptions local and documented;
do not lower a shared rule to silence one application.

### Doscientos UI applications

Use the framework-specific Doscientos UI profile when an application consumes
`@doscientos/ui`:

```ts
import { reactViteDoscientosUiConfig } from '@doscientos/configs/oxlint/react-vite-doscientos-ui'

export default reactViteDoscientosUiConfig
```

The profile recognizes components imported from `@doscientos/ui` and warns
about raw colors, arbitrary appearance values, and component restyling. Layout
classes remain allowed by default. It also warns when an application uses
native `button`, `input`, `textarea`, or `select` elements instead of the
corresponding package component. Use the generic or Next profile for those
frameworks.

For a strict policy, compose the framework profile with
`doscientosUiStrictConfig` (or `createDoscientosUiConfig({ strict: true })`)
from `@doscientos/configs/oxlint/doscientos-ui`. Raw colors and native form
controls then fail the lint; restyling and arbitrary values stay warnings.

```ts
import { reactNextConfig } from '@doscientos/configs/oxlint/react-next'
import { doscientosUiStrictConfig } from '@doscientos/configs/oxlint/doscientos-ui'

export default { extends: [reactNextConfig, doscientosUiStrictConfig] }
```

## Formatting

Use `@doscientos/configs/oxfmt` as the shared Oxfmt policy. It enforces a
deterministic import order, 100-column line width, no semicolons, single quotes and
Tailwind utility ordering while excluding generated artifacts.

## Structure and naming

Run `doscientos-structure --root src`. The checker enforces:

- top-level source areas: `app`, `demos`, `features`, `pages`, `shared` (and `routes`
  with `--tanstack-router`); `demos` is for deterministic fixtures, never production data;
- kebab-case directories and source files;
- `*.test.*`, `*.spec.*` and `*.stories.*` suffixes;
- only `App.tsx`, `main.tsx` and `vite-env.d.ts` as source-root file exceptions.

Use Oxlint's feature-layer profile for dependency direction. The structure
checker deliberately does not parse imports, keeping it fast and deterministic.

## Vitest

`createVitestConfig` provides isolated tests, reset mocks, V8 coverage and
thresholds of 80% for statements/functions/lines and 75% for branches. Enable
coverage in CI with `vitest run --coverage`; pass narrower `coverage.include`
patterns for executable business code rather than measuring generated entrypoints.

## TypeScript

Extend `@doscientos/configs/tsconfig/base` then set module resolution, JSX and
paths per runtime. The base enables strict mode, override declarations,
isolated modules and consistent casing. Domain packages with fully migrated
optional values should extend `@doscientos/configs/tsconfig/strict` to add
exact optional properties and unchecked-index protection.

## Quality and lightweight Git hooks

Use `pnpm quality` in CI and before finishing a task. It checks formatting, lint
and tests (this JS/config package has no TypeScript build). `pnpm quality:quick`
only runs formatting checks and lint; it is the pre-commit command, not a replacement
for the full gate. Builds and integration/browser tests stay outside pre-commit.

This package includes the reviewed `.githooks/` recipe. Consumers can copy that
directory into their repository, define the same `quality:quick` script and
`hooks:install` as `node .githooks/install.mjs`, then review and version the files.
There is no dependency on Husky and no install-time side effect in consumer repos.

Run `pnpm hooks:install` once per clone **after reviewing the hooks**. The installer
refuses nested/uninitialized repositories and existing custom hooks; it never changes
global Git configuration. The hook checks the whole working tree without fixing,
stashing or staging files. Unstaged errors can therefore block a partial commit;
CI must still validate the committed content. Node and pnpm must be on the Git GUI PATH.

No automatic `prepare`, no heavy pre-push hook. If checks routinely take more than a
few seconds, measure before adopting lint-staged; do not build a custom stash manager.
Full policy: [quality gates](https://github.com/doscientos-es/skills/blob/main/skills/operational-react-supabase/references/quality-gates.md).

## Publishing

Run `pnpm release:check` before publishing; it includes `pnpm quality` and a dry-run
package check. The package is
configured for public scoped publication under the DAL license (see below).

Every regular commit to `main` publishes the next patch version and creates its
tag automatically. To publish a minor or major, edit the `version` in
`package.json` before pushing; the workflow publishes that exact version and
continues patch releases from it. Configure npm Trusted Publishing for
`doscientos-es/configs`, workflow
`.github/workflows/publish.yml`, and GitHub environment `npm-production`; no
registry token is stored in the repository.

## Licencia y crédito

Licencia propia [DAL v1.0](./LICENSE): uso gratuito, también comercial, instalando el paquete desde npm sin modificarlo, a cambio de dar crédito visible a Doscientos (por ejemplo: «Built with @doscientos/configs by Doscientos — https://doscientos.es»). No se permite modificar, redistribuir ni ofrecer el paquete como servicio. Las versiones publicadas antes bajo MIT siguen siendo MIT.
