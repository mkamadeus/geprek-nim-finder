import {
  defineConfig,
  presetAttributify,
  presetIcons,
  presetTypography,
  presetWind3,
  presetWebFonts,
  transformerDirectives,
} from 'unocss'

export default defineConfig({
  presets: [
    presetAttributify(),
    presetWind3(),
    presetIcons(),
    presetTypography({
      cssExtend: {
        'h1, h2, h3, h4, h5, h6': {
          'text-decoration': 'none',
          'font-weight': '600',
        },
      },
    }),
    presetWebFonts({
      fonts: {
        header: [
          {
            name: 'Plus Jakarta Sans',
            weights: [400, 500, 600, 700, 800, 900],
            italic: true,
          },
        ],
        body: [
          {
            name: 'Open Sans',
            weights: [300, 400, 500, 600, 700, 800],
            italic: true,
          },
        ],
        monospace: 'Ubuntu Mono',
      },
    }),
  ],
  shortcuts: {
    'nav-button': 'transition transition-ease-out hover:text-teal-500 dark:hover:text-teal-300',
    'nav-button-active': 'text-teal-500 dark:text-teal-300',
  },
  theme: {
    animation: {
      keyframes: {
        wiggle: '{0%, 100% { transform: rotate(-2deg) } 50% { transform: rotate(2deg) }}',
      },
      duration: {
        wiggle: '1s',
      },
      timingFns: {
        wiggle: 'ease-in-out',
      },
    },
  },
  transformers: [transformerDirectives()],
  content: {
    pipeline: {
      include: [/\.ts$/, /\.vue$/, /\.vue\?vue/],
      exclude: [/unocss\.config\.ts$/],
    },
  },
})
