import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs"
  ],
  "framework": "@storybook/react-vite",
  // La Introducción va primero: es la página que se abre al entrar.
  // Después, los fundamentos y los niveles de Atomic Design, de menor a mayor.
  "storySorts": [
    { order: ['Arte Norte', ['Introducción', 'Fundamentos', 'Átomos', 'Moléculas', 'Organismos', 'Plantillas', 'Páginas']] }
  ]
});