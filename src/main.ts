// src/main.js
import { createApp } from 'vue'
import App from './App.vue'
import 'vuetify/styles'
import './shared/config/theme.css'
import { MM_LIGHT, MM_DARK } from './shared/config/theme'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import '@mdi/font/css/materialdesignicons.css'
// import 'highlight.js/styles/atom-one-dark.css'
// import 'highlight.js/styles/github.css'
import 'highlight.js/styles/github-dark.css'

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light',
    themes: { light: MM_LIGHT, dark: MM_DARK },
  },
})

createApp(App).use(vuetify).mount('#app')