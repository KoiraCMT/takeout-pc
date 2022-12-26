import type { UnwrapNestedRefs } from 'vue'
import { useMerchantStore } from '~/store/merchant'
import { useCartStore } from '~/store/cart'
import { OrderType, PaymentMethod } from '~/apis/CommonEnum'
import type { StoreOrder } from '~/apis/order'

export function usePlaceOrder() {
  const merchantStore = useMerchantStore()
  const cartStore = useCartStore()
  const { t } = useI18n()

  function formatPaymentMethod(form: UnwrapNestedRefs<StoreOrder>) {
    return computed(() => {
      const tmp: Record<number, string> = {}
      if (
        (cartStore.cart.type === OrderType.Collection && merchantStore.paymentConfig?.collection_payment_method === PaymentMethod.Online)
        || (cartStore.cart.type === OrderType.Delivery && merchantStore.paymentConfig?.takeout_payment_method === PaymentMethod.Online)
      ) {
        tmp[PaymentMethod.Online] = t('online_payment')

        form.payment_method = PaymentMethod.Online
        form.online_payment_method = merchantStore.paymentConfig?.online_payment_methods?.[0]
      }
      else if (
        (cartStore.cart.type === OrderType.Delivery && merchantStore.paymentConfig?.takeout_payment_method === PaymentMethod.Cash)
        || (cartStore.cart.type === OrderType.Collection && merchantStore.paymentConfig?.collection_payment_method === PaymentMethod.Cash)
      ) {
        tmp[PaymentMethod.Cash] = t('cash')

        form.payment_method = PaymentMethod.Cash
      }
      else {
        tmp[PaymentMethod.Online] = t('online_payment')
        tmp[PaymentMethod.Cash] = t('cash')

        // orderForm.payment_method = PaymentMethod.Online
        form.online_payment_method = merchantStore.paymentConfig?.online_payment_methods?.[0] ?? 'stripe'
      }
      return tmp
    })
  }

  return {
    formatPaymentMethod,
  }
}
