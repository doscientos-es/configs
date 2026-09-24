import { doscientosUiConfig } from './doscientos-ui.js'
import { reactConfig } from './react.js'

/** React profile with the Doscientos UI design-system policy. */
export const reactDoscientosUiConfig = {
  extends: [reactConfig, doscientosUiConfig],
}
