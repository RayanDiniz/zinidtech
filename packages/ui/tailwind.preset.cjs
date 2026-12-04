/**
 * Preset do Tailwind CSS com os tokens da marca ZinidTech.
 * Uso (nas aplicações React, a partir da Fase 3):
 *   module.exports = { presets: [require('../../packages/ui/tailwind.preset.cjs')], content: [...] };
 */
const tokens = require('./tokens/tokens.json');

module.exports = {
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: tokens.color.brand.red,
          secondary: tokens.color.brand['red-secondary'],
        },
        bg: {
          primary: tokens.color.bg.primary,
          secondary: tokens.color.bg.secondary,
          surface: tokens.color.bg.surface,
        },
        content: {
          primary: tokens.color.text.primary,
          muted: tokens.color.text.muted,
        },
        line: tokens.color.border.default,
      },
      fontFamily: {
        // Mantenha em sincronia com font.family em tokens.json
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', 'monospace'],
      },
      borderRadius: {
        sm: tokens.radius.sm,
        md: tokens.radius.md,
        lg: tokens.radius.lg,
      },
    },
  },
};
