/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com`
 */

// Composables
import { createVuetify } from 'vuetify'
import { zhHant } from 'vuetify/locale'
// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  theme: {
    defaultTheme: 'mapleForest',
    themes: {
      mapleForest: {
        dark: false,
        colors: {
          primary: '#d94f3f',
          secondary: '#5f9b47',
          success: '#3f8f56',
          warning: '#efaa37',
          error: '#a34236',
          surface: '#fff8dc',
          background: '#8ec36a',
        },
      },
    },
  },
  locale: {
    locale: 'zhHant',
    messages: { zhHant },
  },
})
