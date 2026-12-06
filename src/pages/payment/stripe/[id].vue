<script setup lang="ts">
import { StripeElement, StripeElements } from 'vue-stripe-js'
import type { PaymentIntentResult, StripeElementChangeEvent } from '@stripe/stripe-js'
import { useRouteParams } from '@vueuse/router'
import VueCountdown from '@chenfengyuan/vue-countdown'
import { symbolWithPrice, toStripeLocale } from '../../../utils/helper'
import { formatPrice } from '~/apis/goods'
import type { Stripe } from '~/apis/payment'
import { stripeComplete, stripePayment } from '~/apis/payment'
import { useMerchantStore } from '~/store/merchant'
const { t } = useI18n()
const id = useRouteParams('id')
const router = useRouter()
const data = ref<Stripe>({
  total: 0,
  remain_seconds: 0,
  public_key: '',
  client_secret: '',
})
const showModal = ref(false)
const loading = ref(true)
stripePayment(id.value as string).then((res) => {
  data.value = res
}).catch(() => showModal.value = true).finally(() => loading.value = false)
const merchantStore = useMerchantStore()
function transformSlotProps(props: Record<string, number>) {
  const formattedProps: Record<string, number | string> = {}

  Object.entries(props).forEach(([key, value]) => {
    formattedProps[key] = value < 10 ? `0${value}` : String(value)
  })

  return formattedProps
}

const instanceOptions = {
  locale: toStripeLocale(merchantStore.merchant?.local.lang),
}

const cardOptions = {
  style: {
    base: {
      'color': '#32325d',
      'fontFamily': '"Helvetica Neue", Helvetica, sans-serif',
      'fontSmoothing': 'antialiased',
      'fontSize': '16px',
      '::placeholder': {
        color: '#aab7c4',
      },
    },
    invalid: {
      color: '#fa755a',
      iconColor: '#fa755a',
    },
  },
  hidePostalCode: true,
}
const elmsRef = ref()
const cardRef = ref()
const cardErrorMsg = ref('')
watch(
  () => cardRef.value,
  (val) => {
    val.stripeElement.on('change', (event: StripeElementChangeEvent) => {
      if (event.error)
        cardErrorMsg.value = event.error.message
      else
        cardErrorMsg.value = ''
    })
  },
)
const checkPaymentStatus = async () => {
  const { paymentIntent } = await elmsRef.value.instance.retrievePaymentIntent(
    data.value.client_secret,
  )
  switch (paymentIntent.status) {
    case 'succeeded':
      await router.replace(`/success/pay/${id}`)
      break
    case 'processing':
      cardErrorMsg.value = t('stripe_processing')
      break
    case 'requires_payment_method':
      cardErrorMsg.value = t('stripe_requires_payment_method')
      break
    default:
      cardErrorMsg.value = t('something_wrong')
      break
  }
}

const btnLoading = ref(false)
const pay = async () => {
  try {
    btnLoading.value = true
    const res: PaymentIntentResult = await elmsRef.value.instance.confirmCardPayment(
      data.value!.client_secret,
      {
        payment_method: {
          card: cardRef.value.stripeElement,
        },
      },
    )
    if (res.paymentIntent && res.paymentIntent.status === 'succeeded') {
      await stripeComplete(id.value as string, res.paymentIntent.id)
      await router.replace(`/success/${id.value}`)
    }
    else {
      await checkPaymentStatus()
    }
  }
  catch (e: any) {
    console.log(e)
  }
  finally {
    btnLoading.value = false
  }
}
const jump = () => {
  router.replace(`/order/${id.value}`)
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
        <StripeElements
          v-if="data.public_key"
          v-slot="{ elements }"
          ref="elmsRef"
          :instance-options="instanceOptions"
          :stripe-key="data.public_key"
        >
          <StripeElement ref="cardRef" :elements="elements" :options="cardOptions" />
        </StripeElements>
        <div class="error-info" mt-2 text-red>
          {{ cardErrorMsg }}
        </div>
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
</style>
