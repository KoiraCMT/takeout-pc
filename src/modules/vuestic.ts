import {
  VaBadge,
  VaButton,
  VaDivider,
  VaForm,
  VaImage,
  VaInput,
  VaModal,
  VaPopover,
  VaRadio,
  VaSelect,
  VaTab,
  VaTabs,
  createVuesticEssential,
} from 'vuestic-ui'
import type { UserModule } from '~/types'
import 'vuestic-ui/styles/essential.css'
export const install: UserModule = ({ app }) => {
  app.use(createVuesticEssential({
    components: { VaButton, VaImage, VaModal, VaForm, VaInput, VaBadge, VaDivider, VaTabs, VaTab, VaSelect, VaRadio, VaPopover },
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
