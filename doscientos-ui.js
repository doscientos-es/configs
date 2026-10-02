const nativeElementWarnings = [
  {
    element: 'button',
    message: 'Usa Button de @doscientos/ui salvo que documentes una excepción semántica.',
  },
  {
    element: 'input',
    message: 'Usa Input de @doscientos/ui salvo que documentes una excepción semántica.',
  },
  {
    element: 'textarea',
    message: 'Usa Textarea de @doscientos/ui salvo que documentes una excepción semántica.',
  },
  {
    element: 'select',
    message: 'Usa Select de @doscientos/ui salvo que documentes una excepción semántica.',
  },
]

/**
 * Builds the design-system policy for applications that consume @doscientos/ui.
 *
 * - `strict: false` (default): every rule is a warning, for gradual adoption.
 * - `strict: true`: colors outside the semantic tokens and native form controls are
 *   errors; restyling and arbitrary values stay warnings because they need judgment.
 */
export function createDoscientosUiConfig({ strict = false } = {}) {
  const hard = strict ? 'error' : 'warn'
  return {
    jsPlugins: ['@shadcn/lint'],
    settings: {
      shadcn: {
        ui: '@doscientos/ui',
        componentImports: ['^@doscientos/ui(?:/|$)'],
        note: 'Usa tokens semánticos y variantes de @doscientos/ui antes de añadir clases propias.',
      },
    },
    rules: {
      'shadcn/no-raw-colors': hard,
      'shadcn/no-unknown-classes': 'warn',
      'shadcn/no-arbitrary-values': ['warn', { allow: ['layout'] }],
      'shadcn/no-restyle': ['warn', { allow: ['layout'] }],
      'react/forbid-elements': [hard, { forbid: nativeElementWarnings }],
    },
  }
}

/** Gradual-adoption policy (all warnings). */
export const doscientosUiConfig = createDoscientosUiConfig()

/** Strict policy: raw colors and native form controls fail the lint. */
export const doscientosUiStrictConfig = createDoscientosUiConfig({ strict: true })
