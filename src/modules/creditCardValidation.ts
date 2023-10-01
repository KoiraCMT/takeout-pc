// @ts-ignore
import VueCreditCardValidation from 'vue-credit-card-validation'
import {UserModule} from "~/types";

export const install: UserModule = ({ app }) => {
  app.use(VueCreditCardValidation)
}
