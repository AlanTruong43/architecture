import './assets/main.css'
import 'primeicons/primeicons.css'
import { createApp } from 'vue'
import App from './App.vue'
import router from './routes'
import PrimeVue from 'primevue/config'
import { createPinia } from 'pinia'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(PrimeVue)

app.config.errorHandler = (err, instance, info) => {
  if (import.meta.env.DEV) console.error('[Global Error]', err, info)
}

app.mount('#app')
