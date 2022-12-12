import { VaBadge, VaButton, VaDivider, VaForm, VaImage, VaInput, VaModal, createVuesticEssential } from 'vuestic-ui'
import type { UserModule } from '~/types'
import 'vuestic-ui/styles/essential.css'
export const install: UserModule = ({ app }) => {
  app.use(createVuesticEssential({
    components: { VaButton, VaImage, VaModal, VaForm, VaInput, VaBadge, VaDivider },
    config: {
      colors: {
        variables: {
          primary: '#ff7a18',
          secondary: '#f04206',
          white: '#fff',
        },
      },
    },
  }))
}
