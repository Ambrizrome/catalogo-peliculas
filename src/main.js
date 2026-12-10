import { createApp } from 'vue'
import { createPinia } from 'pinia'

// Fuentes (servidas localmente con Fontsource)
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/700.css'
import '@fontsource/bebas-neue/400.css'

// Estilos: reset -> variables de Open Props -> tokens propios -> base -> utilidades
import 'modern-normalize/modern-normalize.css'
import 'open-props/style'
import '@/assets/styles/tokens.css'
import '@/assets/styles/base.css'
import '@/assets/styles/utilities.css'

import App from './App.vue'
import router from './router'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
