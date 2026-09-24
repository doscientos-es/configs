import { doscientosUiConfig } from './doscientos-ui.js'
import { reactViteConfig } from './react-vite.js'

/** React/Vite profile with the Doscientos UI design-system policy. */
export const reactViteDoscientosUiConfig = {
  extends: [reactViteConfig, doscientosUiConfig],
}
