import unocss from '@unocss/eslint-config/flat'
import antfu from '@antfu/eslint-config'
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  antfu(),
  unocss,
  // {
  //   rules: {
  //     // '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
  //     'vue/valid-attribute-name': 'off',
  //     'vue/multi-word-component-names': 'off',
  //   },
  // },
)
