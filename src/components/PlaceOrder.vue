<script lang="ts" setup>
import dayjs from 'dayjs'
import { useToast } from 'vue-toastification'
import { useRouter } from 'vue-router'
import { useMerchantStore } from '~/store/merchant'
import { MerchantSupportedMode, OpenState, OrderType, PaymentMethod } from '~/apis/CommonEnum.js'
import { useCustomerStore } from '~/store/customer'
import { required } from '~/utils/formRules'
import { isNumericOnlyAddress } from '~/utils/address'
import { usePostcode } from '~/uses/usePostcode'
import type { DistanceAndCharge } from '~/apis/customer'
import { promotionLabels, symbolWithPrice } from '~/utils/helper'
import type { StoreOrder } from '~/apis/order'
import { storeOrder } from '~/apis/order'
import { useCost } from '~/uses/useCost'
import { getDeliveryTimes } from '~/apis/common'
import { usePlaceOrder } from '~/uses/pages/placeOrder'
import { useAppStore } from '~/store/app'

const { t } = useI18n()
const cartStore = useCartStore()
const merchantStore = useMerchantStore()
merchantStore.loadDelivery()
merchantStore.loadPaymentConfig()
const customerStore = useCustomerStore()
const appStore = useAppStore()
const { isValidUKPostcode, formatUKPostcode, isValidPostcodeByPattern, formatPostcodeByPattern } = usePostcode()

const addressRules = [
  ...required(`${t('pleaseEnter')} ${t('address')}`),
  (val: string) => !isNumericOnlyAddress(val || '') || t('invalid_address_format'),
]
const postcodePattern = computed(() => merchantStore.merchant?.local.postcode_pattern)
const postcodeRules = [
  (val: string) => {
    if (merchantStore.merchant?.local.country_code === 44)
      return isValidUKPostcode(val) || t('invalid_postcode')
    if (postcodePattern.value)
      return isValidPostcodeByPattern(val, postcodePattern.value) || t('invalid_postcode')
    return true
  },
]
watch(() => customerStore.customer.postcode, (val) => {
  if (!val)
    return
  if (merchantStore.merchant?.local.country_code === 44)
    customerStore.customer.postcode = formatUKPostcode(val)
  else if (postcodePattern.value)
    customerStore.customer.postcode = formatPostcodeByPattern(val)
})
const form = ref()

const distanceAndCharge = ref<DistanceAndCharge | null>(null)
const loadDistanceAndCharge = () => {
  if (cartStore.cart.type === OrderType.Delivery && customerStore.customer.address && customerStore.customer.postcode) {
    if (postcodePattern.value && !isValidPostcodeByPattern(customerStore.customer.postcode, postcodePattern.value))
      return
    customerStore.getDistanceAndCharge().then((res) => {
      distanceAndCharge.value = res
      cartStore.cart.distance_and_charge = res
    })
  }
}

const { run, loading: addressLoading } = customerStore.updateAddress()
const handleConfirm = () => {
  if (isNumericOnlyAddress(customerStore.customer.address || '')) {
    toast.warning(t('invalid_address_format'))
    return
  }

  if (form.value!.validate())
    run().then(() => loadDistanceAndCharge())
}
loadDistanceAndCharge()
const { serviceCharge, onlinePaymentFee, wrapTotal, startingPrice } = useCost()

const placeOrderData = reactive<StoreOrder>({
  type: cartStore.cart.type!,
  online_payment_method: 'stripe',
  payment_method: PaymentMethod.None,
  note: '',
  delivery_at: '',
  gift_index: 0,
  is_book: 0,
})
const promotions = computed(() => {
  return promotionLabels(cartStore.cart.promotions, symbolWithPrice, placeOrderData.payment_method, t, cartStore.cart.total ?? 0)
})

const tabIndex = ref(!cartStore.cart?.type ? 0 : cartStore.cart.type - 1)
watch(() => tabIndex.value, (val) => {
  cartStore.cart.type = (val + 1) as OrderType
  cartStore.all()
  placeOrderData.type = (val + 1)
})
const noteLength = 100
watch(() => placeOrderData.note, (val) => {
  if (val.length > noteLength)
    placeOrderData.note = val.substr(0, 100)
})
const total = computed(() => {
  const pd = cartStore.cart.promotions[6]?.promotions?.findLast(
    p => p.payment_method === placeOrderData.payment_method && cartStore.cart.total >= p.price,
  )

  // if (pd)
  return wrapTotal(toRef(placeOrderData, 'payment_method')).value - (pd?.discount_amount ?? 0) - (pd?.discount ? (cartStore.cart.total * (10 - pd.discount)) / 10 : 0)

  // return wrapTotal(toRef(placeOrderData, 'payment_method')).value
})

let timer: NodeJS.Timer
const updateDeliveryTimesIntervalMinute = () => {
  if (timer)
    clearInterval(timer)
  timer = setInterval(() => {
    const times = placeOrderData.delivery_at.split('~')
    placeOrderData.delivery_at = times
      .map((it) => {
        const [hour, minutes] = it.split(':')
        return dayjs().hour(parseInt(hour)).minute(parseInt(minutes)).add(1, 'm').format('HH:mm')
      })
      .join('~')
  }, 1000 * 60)
}

onBeforeUnmount(() => {
  clearInterval(timer)
})

const deliveryTimes = ref<string[]>([])
watch(() => cartStore.cart.type, (val) => {
  getDeliveryTimes(val as OrderType).then((res) => {
    deliveryTimes.value = res
    placeOrderData.delivery_at = res[0]
    if (merchantStore.merchant!.open_state === OpenState.Opening)
      updateDeliveryTimesIntervalMinute()
  })
}, {
  immediate: true,
})

const { formatPaymentMethod } = usePlaceOrder()
const paymentMethods = formatPaymentMethod(placeOrderData)
const paymentMethodRule = [(val: number) => val !== 0]
const toast = useToast()
const checkoutLoading = ref(false)
const router = useRouter()

const handleBooking = (val: string) => {
  placeOrderData.is_book = deliveryTimes.value.indexOf(val) > 0 ? 1 : 0
}
const handleCheckout = () => {
  if (placeOrderData.payment_method === PaymentMethod.None) {
    toast.warning(t('payment_method_tip'))
    return
  }

  if (placeOrderData.type === OrderType.Delivery && distanceAndCharge.value === null) {
    toast.warning(t('address_error'))
    return
  }

  checkoutLoading.value = true
  storeOrder(customerStore.customer.id, placeOrderData).then((res) => {
    appStore.hiddenCart()
    if (placeOrderData.payment_method === PaymentMethod.Online)
      router.push(`/payment/${placeOrderData.online_payment_method}/${res.id}`)
    else router.push(`/success/${res.id}`)
  }).finally(() => {
    checkoutLoading.value = false
  })
}

const canCheckout = computed(() => {
  return (cartStore.cart.type === OrderType.Delivery && (startingPrice.value <= cartStore.cart.total || merchantStore.delivery!.delivery_surcharge > 0))
      || (cartStore.cart.type === OrderType.Collection && (merchantStore.delivery?.collection_charge ? merchantStore.delivery.collection_charge : 0) <= cartStore.cart.total)
})

const onlineMinimumChargeTip = computed(() => {
  if (placeOrderData.payment_method === PaymentMethod.Online
    && merchantStore.paymentConfig!.online_minimum_charge
    && cartStore.cart.total < merchantStore.paymentConfig!.online_minimum_charge
  )
    return t('online_minimum_charge_tip', { total: symbolWithPrice((merchantStore.paymentConfig?.online_minimum_charge ?? 0) / 100) })

  return ''
})

const startingCharge = computed(() => {
  return symbolWithPrice(cartStore.cart.type === OrderType.Delivery ? startingPrice.value / 100 : (merchantStore.delivery?.collection_charge ? merchantStore.delivery.collection_charge / 100 : 0))
})

const onlineVisible = ref(false)
watch(() => placeOrderData.payment_method, (val) => {
  if (val === PaymentMethod.Online) {
    placeOrderData.online_payment_method = merchantStore.paymentConfig!.online_payment_methods[0]
    if (merchantStore.paymentConfig!.online_payment_methods.length > 0)
      onlineVisible.value = true
  }
  else {
    onlineVisible.value = false
  }
})
</script>

<template>
  <div flex flex-col>
    <div style="width: 620px">
      <va-tabs v-model="tabIndex" :hide-pagination="true" mb-5="">
        <template #tabs>
          <va-tab
            v-if="merchantStore.merchant?.range_and_mode?.mode !== MerchantSupportedMode.Collection"
            text-5
          >
            {{ t('delivery') }}
          </va-tab>
          <va-tab
            v-if="merchantStore.merchant?.range_and_mode?.mode !== MerchantSupportedMode.Delivery"
            text-5
          >
            {{ t('collection') }}
          </va-tab>
        </template>
      </va-tabs>
      <div v-if="cartStore.cart.type === OrderType.Collection" flex>
        <div v-t="'address'" mr-4 />
        <div>
          {{ merchantStore.merchant?.address }}
        </div>
      </div>
      <div my-4>
        {{ customerStore.customer.name }}
        <span ml-4>{{ customerStore.customer.phone }}</span>
      </div>
      <template v-if="cartStore.cart.type === OrderType.Delivery">
        <va-form ref="form">
          <div flex justify-evently>
            <va-input v-if="merchantStore.merchant?.need_postcode" v-model="customerStore.customer.postcode" :label="t('postcode')" style="margin-right: 10px;width: 130px" :rules="postcodeRules" />
            <va-input v-model="customerStore.customer.address" :label="t('address')" style="flex: 3;margin-right: 10px" :rules="addressRules" />
            <va-input v-if="merchantStore.delivery?.has_town_charges" v-model="customerStore.customer.town" :label="t('town')" style="width: 130px;margin-right: 10px" />
            <va-button text-color="white" :loading="addressLoading" @click="handleConfirm">
              {{ t('confirm') }}
            </va-button>
          </div>
          <div v-if="distanceAndCharge !== null && distanceAndCharge.label">
            {{ t('distance', { distance: distanceAndCharge.label }) }}
          </div>
        </va-form>
      </template>

      <div v-if="cartStore.gifts.length > 0" flex mt-4 items-center>
        <div v-t="'gift'" mr-6 />
        <va-select v-model="placeOrderData.gift_index" :options="cartStore.gifts" value-by="value" text-by="label" />
      </div>

      <div flex mt-4 items-center>
        <div v-t="cartStore.cart.type === OrderType.Delivery ? 'expected_delivery_time' : 'take_time'" mr-6 />
        <va-select v-model="placeOrderData.delivery_at" :options="deliveryTimes" @update:model-value="handleBooking" />
      </div>

      <va-divider mt-4 />
      <div v-for="(promotion, idx) in promotions" :key="idx" justify-between flex w-90>
        <div>
          {{ promotion[0] }}
        </div>
        <div>
          {{ promotion[1] }}
        </div>
      </div>
      <div
        v-if="merchantStore.delivery?.packing_charge > 0"
        flex
        justify-between
        w-90
      >
        <div v-t="'packing_charge'" />
        <div>{{ symbolWithPrice(merchantStore.delivery?.packing_charge / 100) }}</div>
      </div>
      <div v-if="serviceCharge > 0" flex justify-between w-90>
        <div v-t="'service_money'" />
        <div>{{ symbolWithPrice(serviceCharge / 100) }}</div>
      </div>
      <div
        v-if="placeOrderData.payment_method === PaymentMethod.Online && merchantStore.paymentConfig?.online_payment_rate"
        flex
        justify-between
        w-90
      >
        <div v-t="'online_payment_fee'" />
        <div>
          {{ symbolWithPrice(onlinePaymentFee / 100) }}
        </div>
      </div>
      <template v-if="cartStore.cart.type === OrderType.Delivery">
        <template v-if="merchantStore.delivery?.delivery_surcharge > 0 && cartStore.cart.total < startingPrice">
          <div flex w-90 justify-between>
            <div v-t="'delivery_surcharge'" />
            <div>{{ symbolWithPrice(merchantStore.delivery?.delivery_surcharge) }}</div>
          </div>
        </template>
        <template v-if="distanceAndCharge !== null">
          <div flex justify-between w-90>
            <div v-t="'delivery_charge'" />
            <div v-if="!cartStore.isFreightFree">
              {{ symbolWithPrice(distanceAndCharge.cost / 100) }}
            </div>
            <div v-else>
              <del text-gray-3 mr-2>{{ symbolWithPrice(distanceAndCharge.cost / 100) }}</del>
              <span>{{ symbolWithPrice(0) }}</span>
            </div>
          </div>
        </template>
        <div v-else v-t="'address_error'" class="ta-r error-address" text-red />
      </template>
      <div flex justify-between w-90 font-bold text-xl>
        <div v-t="'total'" />
        <div>
          {{ symbolWithPrice(total / 100) }}
        </div>
      </div>
      <va-divider mt-4 />
      <va-form ref="orderForm">
        <h2 v-t="'payment'" mb-3 />
        <div v-for="(label, idx) in paymentMethods" :key="idx">
          <va-radio v-model="placeOrderData.payment_method" :option="+idx" :rules="paymentMethodRule">
            <div flex items-center>
              <div v-if="+idx === PaymentMethod.Cash" i-carbon-money color-orange mr-3 text-6 />
              <div v-else-if="+idx === PaymentMethod.Online" i-carbon-carbon-for-ibm-dotcom color-orange mr-3 text-6 />
              {{ label }}
            </div>
          </va-radio>
        </div>

        <template v-if="onlineVisible">
          <va-divider mt-4 />
          <h2 v-t="'online_payment'" mb-3 />
          <div v-for="item in merchantStore.paymentConfig?.online_payment_methods" :key="item">
            <va-radio v-model="placeOrderData.online_payment_method" :option="item">
              <div>
                <img :src="`/${item}.png`" style="height: 40px">
              </div>
            </va-radio>
          </div>
        </template>

        <va-divider mt-4 />
        <h2 v-t="'note'" mb-3 />
        <va-input
          v-model="placeOrderData.note"
          style="width: 70%"
          type="textarea"
          :max-length="noteLength"
          counter
        />
        <img src="/allergy.jpeg" style="width: 70%">
      </va-form>
      <div mt-4>
        <p v-if="merchantStore.merchant?.remind" text-5="">
          {{ merchantStore.merchant?.remind }}
        </p>
        <div text-right color-red>
          {{ onlineMinimumChargeTip }}
        </div>
        <div v-if="merchantStore.delivery?.delivery_surcharge > 0 && cartStore.cart.total < startingPrice" v-t="{ path: 'delivery_surcharge_tip', args: { money: symbolWithPrice(merchantStore.delivery?.delivery_surcharge / 100) } }" text-right text-red />
        <div flex flex-row-reverse mt-1>
          <va-button text-color="white" :disabled="!canCheckout || onlineMinimumChargeTip !== '' || placeOrderData.payment_method === PaymentMethod.None" :loading="checkoutLoading" @click="handleCheckout">
            {{ canCheckout ? t('checkout') : `${t('order_at_least')}  ${startingCharge}` }}
          </va-button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>
