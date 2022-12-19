<script lang="ts" setup>
import { useMerchantStore } from '~/store/merchant'
import { MerchantSupportedMode, OrderType, PaymentMethod } from '~/apis/CommonEnum.js'
import { useCustomerStore } from '~/store/customer'
import { required } from '~/utils/formRules'
import { usePostcode } from '~/uses/usePostcode'
import type { DistanceAndCharge } from '~/apis/customer'
import { promotionLabels } from '~/utils/helper'
import { formatPrice } from '~/apis/goods'
import type { StoreOrder } from '~/apis/order'
import { useCost } from '~/uses/useCost'
const { t } = useI18n()
const cartStore = useCartStore()
const merchantStore = useMerchantStore()
merchantStore.loadDelivery()
merchantStore.loadPaymentConfig()
const customerStore = useCustomerStore()
const { isValidUKPostcode, formatUKPostcode } = usePostcode()
const tabIndex = ref(!cartStore.cart?.type ? 0 : cartStore.cart.type - 1)
watch(() => tabIndex.value, (val) => {
  cartStore.cart.type = (val + 1) as OrderType
  cartStore.all()
})

const addressRules = required(`${t('pleaseEnter')} ${t('address')}`)
const postcodeRules = [(val: string) => isValidUKPostcode(val) || t('invalid_postcode')]
watch(() => customerStore.customer.postcode, (val) => {
  if (val)
    customerStore.customer.postcode = formatUKPostcode(val)
})
const form = ref()

const distanceAndCharge = ref<DistanceAndCharge | null>(null)
const loadDistanceAndCharge = () => {
  if (cartStore.cart.type === OrderType.Delivery && customerStore.customer.address && customerStore.customer.postcode) {
    customerStore.getDistanceAndCharge().then((res) => {
      distanceAndCharge.value = res
      cartStore.cart.distance_and_charge = res
    })
  }
}

const { run, loading: addressLoading } = customerStore.updateAddress()
const handleConfirm = () => {
  if (form.value!.validate())
    run().then(() => loadDistanceAndCharge())
}
loadDistanceAndCharge()
const { serviceCharge, onlinePaymentFee, wrapTotal, goodsWithPromotionPrice } = useCost()

const promotions = computed(() => promotionLabels(cartStore.cart.promotions, merchantStore.symbol))
const placeOrderData = reactive<Omit<StoreOrder, 'gift_index' | 'online_payment_method' | 'type'>>({
  payment_method: PaymentMethod.None,
  note: '',
  delivery_at: '',
})
const total = wrapTotal(ref(placeOrderData.payment_method))
</script>

<template>
  <div flex flex-col>
    <div style="width: 620px">
      <va-tabs v-model="tabIndex" :hide-pagination="true">
        <template #tabs>
          <va-tab
            v-if="merchantStore.merchant?.range_and_mode.mode !== MerchantSupportedMode.Collection"
          >
            {{ t('delivery') }}
          </va-tab>
          <va-tab
            v-if="merchantStore.merchant?.range_and_mode.mode !== MerchantSupportedMode.Delivery"
          >
            {{ t('collection') }}
          </va-tab>
        </template>
      </va-tabs>
      <div v-if="cartStore.cart.type === OrderType.Collection" flex>
        <div v-t="'address'" mr-4 />
        <div>
          {{ merchantStore.merchant.address }}
        </div>
      </div>
      <div my-4>
        {{ customerStore.customer.name }}
        <span ml-4>{{ customerStore.customer.phone }}</span>
      </div>
      <va-form v-if="cartStore.cart.type === OrderType.Delivery" ref="form">
        <div flex justify-evently>
          <va-input v-if="merchantStore.merchant?.need_postcode" v-model="customerStore.customer.postcode" :label="t('postcode')" style="margin-right: 10px;width: 130px" :rules="postcodeRules" />
          <va-input v-model="customerStore.customer.address" :label="t('address')" style="flex: 3;margin-right: 10px" :rules="addressRules" />
          <va-input v-if="merchantStore.delivery?.has_town_charges" v-model="customerStore.customer.town" :label="t('town')" style="width: 130px;margin-right: 10px" />
          <va-button text-color="white" :loading="addressLoading" @click="handleConfirm">
            {{ t('confirm') }}
          </va-button>
        </div>
      </va-form>

      <va-divider mt-4 />
      <div v-for="(promotion, idx) in promotions" :key="idx" justify-between flex w-60>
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
        w-60
      >
        <div v-t="'packing_charge'" />
        <div>{{ merchantStore.symbol + formatPrice(merchantStore.delivery?.packing_charge) }}</div>
      </div>
      <div v-if="serviceCharge > 0" flex justify-between w-60>
        <div v-t="'service_money'" />
        <div>{{ merchantStore.symbol + formatPrice(serviceCharge) }}</div>
      </div>
      <div
        v-if="placeOrderData.payment_method === PaymentMethod.Online && merchantStore.paymentConfig?.online_payment_rate"
        flex
        justify-between
        w-60
      >
        <div v-t="'online_payment_fee'" />
        <div>
          {{ merchantStore.symbol + formatPrice(onlinePaymentFee) }}
        </div>
      </div>
      <template v-if="cartStore.cart.type === OrderType.Delivery">
        <div v-if="distanceAndCharge !== null" flex justify-between w-60>
          <div v-t="'delivery_charge'" />
          <div v-if="!cartStore.isFreightFree">
            {{ merchantStore.symbol + formatPrice(distanceAndCharge.cost) }}
          </div>
          <div v-else>
            <del text-gray-3 mr-2>{{ merchantStore.symbol + formatPrice(distanceAndCharge.cost) }}</del>
            <span>{{ merchantStore.symbol }}0</span>
          </div>
        </div>
        <div v-else v-t="'address_error'" class="ta-r error-address" text-red />
      </template>
      <div flex justify-between w-60 font-bold text-xl>
        <div v-t="'total'" />
        <div>
          {{ merchantStore.symbol + formatPrice(total) }}
        </div>
      </div>
      <va-divider mt-4 />
      <va-form ref="orderForm">
        <h2>Payment</h2>
      </va-form>
    </div>
  </div>
</template>

<style scoped>

</style>
