<script setup lang="ts">
import VueCountdown from '@chenfengyuan/vue-countdown'
import { useRouteParams } from '@vueuse/router'
import { getCreditCardNameByNumber, isExpirationDateValid, isValid } from 'creditcard.js'
import { formatPrice, symbolWithPrice } from '~/utils/helper'
import { useMerchantStore } from '~/store/merchant'
import type { PaymentInfo } from '~/apis/order'
import { findOrderPayment } from '~/apis/order'
import { useCustomerStore } from '~/store/customer'
// @ts-expect-error
import { required } from '~/utils/formRules'
import { worldpayPayment } from '~/apis/payment'

const merchantStore = useMerchantStore()
const customerStore = useCustomerStore()
const router = useRouter()
const { t } = useI18n()
const id = useRouteParams('id')

const showModal = ref(false)
const loading = ref(true)
const data = ref<PaymentInfo>({
  total: 0,
  remain_seconds: 0,
})

const user = useStorage('card-user', {
  name: '',
  postal_code: '',
})

if (user.value.name === '') {
  user.value.name = customerStore.customer.name
  user.value.postal_code = customerStore.customer.postcode
}
const formState = reactive({
  card_number: '',
  cvc: '',
  card_expiration: '',
})

const jump = () => {
  router.replace(`/order/${id.value}`)
}

findOrderPayment(Number(id.value)).then((res) => {
  data.value = res
}).catch(() => showModal.value = true).finally(() => loading.value = false)
function transformSlotProps(props: Record<string, number>) {
  const formattedProps: Record<string, number | string> = {}

  Object.entries(props).forEach(([key, value]) => {
    formattedProps[key] = value < 10 ? `0${value}` : String(value)
  })

  return formattedProps
}
const formRef = ref()
const brand = ref('credit-card')
watchThrottled(
  () => formState.card_number,
  () => {
    const cardBrand = getCreditCardNameByNumber(formState.card_number).toLowerCase()
    brand.value = ['visa', 'jcb', 'amex', 'discover', 'mastercard', 'unionpay'].includes(cardBrand)
      ? cardBrand
      : 'credit-card'
  },
  {
    throttle: 500,
  },
)
const validateCardNumber = (val: string) => {
  if (!isValid(val) && val.length !== 19)
    return t('invalid_card_number')
}

const validateCardExpiry = (val: string) => {
  const [month, year] = val.split(' / ')
  if (!isExpirationDateValid(month, year))
    return t('invalid_expiry_date')
}

const cvcRules = required(`${t('pleaseEnter')} CVC`)
const nameRules = required(`${t('pleaseEnter')} ${t('cardholder_name')}`)
const postcodeRules = required(`${t('pleaseEnter')} ${t('postcode')}`)
const btnLoading = ref(false)
const paymentError = ref('')
const pay = async () => {
  if (formRef.value!.validate()) {
    try {
      btnLoading.value = true
      const [month, year] = formState.card_expiration.split(' / ')
      const data = {
        name: user.value.name,
        postal_code: user.value.postal_code,
        card_number: formState.card_number.replaceAll(' ', ''),
        cvc: formState.cvc,
        expiration_month: Number(month),
        expiration_year: Number((year.length === 2 ? '20' : '') + year),
      }
      await worldpayPayment(Number(id.value), data)
      await router.replace(`/success/${id.value}`)
    }
    catch (e: any) {
      paymentError.value = e.message || e.data.message
    }
    finally {
      btnLoading.value = false
    }
  }
}
</script>

<template>
  <div flex="" flex-col="" items-center="">
    <p mt-12 mb-5 font-bold text-7="">
      {{ symbolWithPrice(data.total / 100) }}
    </p>
    <div>
      <VueCountdown v-if="data.remain_seconds !== 0" v-slot="{ minutes, seconds }" class="payment_countdown" :time="data.remain_seconds * 1000" :transform="transformSlotProps" @end="showModal = true">
        {{ `${t('payment_countdown')} ${minutes}: ${seconds}` }}
      </VueCountdown>
    </div>
    <div class="card-container" mt-8="">
      <p v-t="'card'" font-bold />
      <div class="card-input" mt-4="">
        <va-form ref="formRef" class="w-100" flex flex-col gap-4>
          <va-input
            v-model="formState.card_number"
            class="w-100"
            mask="creditCard"
            :placeholder="t('card_number')"
            input-class="text-right"
            :rules="[validateCardNumber]"
          >
            <template #prependInner>
              <img :src="`/svgs/${brand}.svg`" style="height: 30px">
            </template>
          </va-input>
          <div flex gap-3>
            <va-input
              v-model="formState.card_expiration"
              v-cardformat:formatCardExpiry
              placeholder="MM/YY"
              input-class="text-right"
              :rules="[validateCardExpiry]"
            />
            <va-input
              v-model="formState.cvc"
              v-cardformat:formatCardCVC placeholder="CVC" input-class="text-right" :rules="cvcRules"
            />
          </div>
          <va-input v-model="user.name" input-class="text-right" :label="t('cardholder_name')" :rules="nameRules" />
          <va-input v-model="user.postal_code" input-class="text-right" :label="t('postcode')" :rules="postcodeRules" />
        </va-form>
      </div>
      <div style="color: red">
        {{ paymentError }}
      </div>
      <div class="payment-logo">
        <img src="/visa.png">
        <img src="/mastercard.png">
        <img src="/jcb.png">
        <img src="/am-ex.png">
      </div>
    </div>
    <div class="btn-space">
      <va-button text-color="white" style="width: 400px" mt-12="" round :loading="btnLoading" @click="pay">
        {{ t('pay') }}
      </va-button>
    </div>
  </div>
  <Loading :value="loading" />
  <va-modal
    v-model="showModal"
    hide-default-actions
    overlay-opacity="0.2"
  >
    <div text-5>
      {{ t('order_closed') }}
    </div>
    <template #footer>
      <va-button text-color="white" @click="showModal = false; jump()">
        {{ t('confirm') }}
      </va-button>
    </template>
  </va-modal>
</template>

<style scoped>
.payment_countdown {
  padding: 10px 20px;
  border: 1px solid #e5e5e5;
  color: #999;
  border-radius: 100px;
}
.card-container {
  width: 400px;
  background-color: white;
  padding: 20px 10px;
  border-radius: 10px;
  box-shadow: rgb(0 0 0 / 10%) 0 2px 12px 0;
}
.card-input {
  padding: 20px 0;
  border: 1px solid #f7f8fa;
  border-left: none;
  border-right: none;
}
.payment-logo {
  padding: 10px 0;
  display: flex;
  justify-content: center;
  height: 60px;
}
.payment-logo img {
  margin-right: 6px;
}
.w-100{
  width: 100% !important;
}
</style>
