import type { Ref } from 'vue'
import { useCartStore } from '~/store/cart'
import { useMerchantStore } from '~/store/merchant'
import { OrderType, PaymentMethod } from '~/apis/CommonEnum'
import { useCustomerStore } from '~/store/customer'

export function useCost() {
  const cartStore = useCartStore()
  const merchantStore = useMerchantStore()
  const customerStore = useCustomerStore()
  const serviceCharge = computed(() => {
    if (merchantStore.delivery) {
      if (merchantStore.delivery.service_rate > 0)
        return parseFloat(((cartStore.cart.total * merchantStore.delivery.service_rate) / 100).toFixed(2))
      else
        return cartStore.cart.type === OrderType.Delivery ? merchantStore.delivery.service_charge : merchantStore.delivery.collection_service_charge
    }
    return 0
  })
  const goodsWithPromotionPrice = computed<number>(() => {
    return (
      cartStore.cart.total
        - cartStore.cart.discount_amount
        + (merchantStore.delivery ? merchantStore.delivery.packing_charge : 0)
        + serviceCharge.value
        + (cartStore.cart.type === OrderType.Delivery && !cartStore.isFreightFree && cartStore.cart.distance_and_charge
          ? cartStore.cart.distance_and_charge.cost
          : 0)
    )
  })

  const startingPrice = computed(() => {
    const merchantStore = useMerchantStore()
    if (customerStore.customer.town) {
      const res = merchantStore.delivery?.town_charges.find(it =>
        customerStore.customer.town.toLowerCase().startsWith(it.town.toLowerCase()),
      )
      if (res && res.starting_price)
        return res.starting_price
    }

    if (customerStore.customer.postcode) {
      const res = merchantStore.delivery?.postcode_charges.find(it =>
        customerStore.customer.postcode.startsWith(it.postcode_prefix),
      )
      if (res && res.starting_price)
        return res.starting_price
    }
    return merchantStore.delivery?.starting_price ?? 0
  })

  const deliverySurcharge = computed(() => {
    if (
      merchantStore
      && merchantStore.delivery
      && cartStore
      && cartStore.cart.type === OrderType.Delivery
      && merchantStore.delivery.delivery_surcharge > 0
      && cartStore.cart.total < startingPrice.value
    )
      return merchantStore.delivery.delivery_surcharge

    return 0
  })

  const onlinePaymentFee = computed(() => {
    return Math.round((goodsWithPromotionPrice.value / 100) * (merchantStore.paymentConfig?.online_payment_rate ?? 0))
  })

  const wrapTotal = (paymentMethod: Ref<PaymentMethod>) => {
    return computed(() => {
      return (
        goodsWithPromotionPrice.value
          + deliverySurcharge.value
          + (paymentMethod.value === PaymentMethod.Online ? onlinePaymentFee.value : 0)
      )
    })
  }

  return {
    serviceCharge,
    goodsWithPromotionPrice,
    deliverySurcharge,
    startingPrice,
    onlinePaymentFee,
    wrapTotal,
  }
}
