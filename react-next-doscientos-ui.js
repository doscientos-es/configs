import { doscientosUiConfig } from './doscientos-ui.js'
import { reactNextConfig } from './react-next.js'

/** React/Next profile with the Doscientos UI design-system policy. */
export const reactNextDoscientosUiConfig = {
  extends: [reactNextConfig, doscientosUiConfig],
}
