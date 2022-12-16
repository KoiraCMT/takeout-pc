import { useCartStore } from '~/store/cart'
import { useMerchantStore } from '~/store/merchant'
import { OrderType } from '~/apis/CommonEnum'

export function usePlaceOrder() {
  const cartStore = useCartStore()
  const merchantStore = useMerchantStore()
  const serviceCharge = computed(() => {
    if (merchantStore.delivery) {
      if (merchantStore.delivery.service_rate > 0)
        return parseFloat(((cartStore.cart.total * merchantStore.delivery.service_rate) / 100).toFixed(2))
      else
        return merchantStore.delivery.service_charge
    }
    return 0
  })
  const goodsWithPromotionPrice = computed<number>(() => {
    return (
      (cartStore.cart.total
        - cartStore.cart.discount_amount
        + (merchantStore.delivery ? merchantStore.delivery?.service_charge : 0)
        + (cartStore.cart.type === OrderType.Delivery && !cartStore.isFreightFree && cartStore.cart.distance_and_charge
          ? cartStore.cart.distance_and_charge.cost
          : 0))
      / 100
    )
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
      return merchantStore.delivery.delivery_surcharge / 100

    return 0
  })

  return {
    serviceCharge,
    goodsWithPromotionPrice,
  }
}
