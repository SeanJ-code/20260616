import vuetify from 'eslint-config-vuetify'

export default vuetify(
  {
    ts: false,
  },
  {
    ignores: ['src/typed-router.d.ts'],
  },
  {
    rules: {
      'vue/block-lang': 'off',
      'antfu/top-level-function': 'off',
    },
  },
)
