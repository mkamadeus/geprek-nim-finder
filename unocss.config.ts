import {
  defineConfig,
  presetAttributify,
  presetIcons,
  presetTypography,
  presetWebFonts,
  presetWind4,
  transformerDirectives,
} from 'unocss'

const lightTokens = {
  'radius': '0.5rem',
  'background': '#ffffff',
  'foreground': '#111827',
  'card': '#ffffff',
  'card-foreground': '#111827',
  'popover': '#ffffff',
  'popover-foreground': '#111827',
  'primary': '#0f766e',
  'primary-foreground': '#ffffff',
  'secondary': '#f3f4f6',
  'secondary-foreground': '#374151',
  'muted': '#f3f4f6',
  'muted-foreground': '#6b7280',
  'accent': '#f3f4f6',
  'accent-foreground': '#111827',
  'destructive': '#dc2626',
  'destructive-foreground': '#ffffff',
  'border': '#e5e7eb',
  'input': '#d1d5db',
  'ring': '#14b8a6',
}

const darkTokens = {
  'background': '#111827',
  'foreground': '#d1d5db',
  'card': '#1f2937',
  'card-foreground': '#e5e7eb',
  'popover': '#1f2937',
  'popover-foreground': '#e5e7eb',
  'primary': '#2dd4bf',
  'primary-foreground': '#042f2e',
  'secondary': '#1f2937',
  'secondary-foreground': '#d1d5db',
  'muted': '#1f2937',
  'muted-foreground': '#9ca3af',
  'accent': '#374151',
  'accent-foreground': '#f3f4f6',
  'destructive': '#f87171',
  'destructive-foreground': '#111827',
  'border': '#374151',
  'input': '#4b5563',
  'ring': '#2dd4bf',
}

const toCSS = (tokens: Record<string, string>) =>
  Object.entries(tokens).map(([name, value]) => `--${name}:${value};`).join('')

const pairedColors = ['primary', 'secondary', 'muted', 'accent', 'destructive', 'popover', 'card']

const animationCSS = `
@property --enter-opacity{syntax:"*";inherits:false;initial-value:1;}
@property --enter-scale{syntax:"*";inherits:false;initial-value:1;}
@property --enter-x{syntax:"*";inherits:false;initial-value:0;}
@property --enter-y{syntax:"*";inherits:false;initial-value:0;}
@property --exit-opacity{syntax:"*";inherits:false;initial-value:1;}
@property --exit-scale{syntax:"*";inherits:false;initial-value:1;}
@property --exit-x{syntax:"*";inherits:false;initial-value:0;}
@property --exit-y{syntax:"*";inherits:false;initial-value:0;}
@keyframes enter{from{opacity:var(--enter-opacity);transform:translate3d(var(--enter-x),var(--enter-y),0) scale(var(--enter-scale));}}
@keyframes exit{to{opacity:var(--exit-opacity);transform:translate3d(var(--exit-x),var(--exit-y),0) scale(var(--exit-scale));}}
`

export default defineConfig({
  // The production minifier wraps merged lists containing :has() in :is(), which raises
  // the specificity of every class in the list and breaks variants such as lg:
  mergeSelectors: false,
  presets: [
    presetAttributify(),
    presetWind4(),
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
  theme: {
    aria: { invalid: 'invalid="true"' },
    colors: {
      background: 'var(--background)',
      foreground: 'var(--foreground)',
      border: 'var(--border)',
      input: 'var(--input)',
      ring: 'var(--ring)',
      ...Object.fromEntries(pairedColors.map(name => [name, {
        DEFAULT: `var(--${name})`,
        foreground: `var(--${name}-foreground)`,
      }])),
    },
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
  // Like Tailwind, let [&>*]:w-full on a parent win over w-fit on the child: they are equally specific
  postprocess: util => {
    if (util.selector.endsWith('>*')) util.sort = 1
  },
  variants: [
    // Tailwind's [a]: and [.border-b]: variants, used by shadcn-vue
    matcher => {
      const match = matcher.match(/^\[(\.?[a-z][\w-]*)\]:/)
      if (!match) return matcher
      return { matcher: matcher.slice(match[0].length), selector: s => `${s}:is(${match[1]})` }
    },
  ],
  rules: [
    // wind4 only accepts container names without a hyphen, shadcn-vue has @container/field-group
    [/^@container\/([\w-]+)$/, ([, name]) => ({ 'container-type': 'inline-size', 'container-name': name })],
    // The tw-animate-css classes that shadcn-vue uses
    ['animate-in', { animation: 'enter var(--un-duration,150ms) var(--un-ease,ease)' }],
    ['animate-out', { animation: 'exit var(--un-duration,150ms) var(--un-ease,ease)' }],
    [/^fade-(in|out)-(\d+)$/, ([, dir, n]) => ({ [`--${dir === 'in' ? 'enter' : 'exit'}-opacity`]: `${Number(n) / 100}` })],
    [/^zoom-(in|out)-(\d+)$/, ([, dir, n]) => ({ [`--${dir === 'in' ? 'enter' : 'exit'}-scale`]: `${Number(n) / 100}` })],
    [/^slide-(in-from|out-to)-(top|bottom|left|right)(?:-(\d+))?$/, ([, dir, side, n]) => {
      const axis = side === 'top' || side === 'bottom' ? 'y' : 'x'
      const sign = side === 'top' || side === 'left' ? '-' : ''
      return { [`--${dir === 'in-from' ? 'enter' : 'exit'}-${axis}`]: `${sign}${n ? `${Number(n) * 0.25}rem` : '100%'}` }
    }],
  ],
  preflights: [{
    // Same layer as the wind4 reset, which it has to follow
    layer: 'base',
    getCSS: () => `
:root{${toCSS(lightTokens)}}
.dark{${toCSS(darkTokens)}}
*,::before,::after,::backdrop{border-color:var(--border);}
:where(button,[role="button"]):not(:disabled){cursor:pointer;}
${animationCSS}`,
  }],
  transformers: [transformerDirectives()],
  content: {
    pipeline: {
      include: [/\.ts$/, /\.vue$/, /\.vue\?vue/],
      exclude: [/unocss\.config\.ts$/],
    },
  },
})
