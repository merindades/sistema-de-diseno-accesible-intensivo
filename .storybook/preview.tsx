import { definePreview } from '@storybook/react-vite'
import addonDocs from '@storybook/addon-docs'
import addonA11y from '@storybook/addon-a11y'

// Tipografía y tokens del sistema (variables de Figma)
import '@fontsource-variable/inter'
import '../src/tokens/tokens.css'

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
    a11y: {
      // 'error': una incidencia de axe hace fallar la prueba de la historia,
      // en el botón «Run tests» y en `npm run test-storybook`.
      // No lo bajes a 'todo' para que una prueba pase: corrige la componente.
      test: 'error',
    },
  },
});
