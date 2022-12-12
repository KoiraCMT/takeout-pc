import Toast from 'vue-toastification'
import type { UserModule } from '~/types'
import 'vue-toastification/dist/index.css'
export const install: UserModule = ({ app }) => {
  app.use(Toast, {
    transition: 'Vue-Toastification__fade',
  })
}
