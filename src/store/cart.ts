import { acceptHMRUpdate, defineStore } from 'pinia'
import type { Cart, GoodsForm } from '~/apis/cart'
import { addGoods, emptyCart, getCart, removeGoods } from '~/apis/cart'
import { useCustomerStore } from '~/store/customer'
import { MerchantSupportedMode, OrderType, PromotionType } from '~/apis/CommonEnum'
import type { Merchant } from '~/apis/merchant'

export const useCartStore = defineStore('cart', () => {
  const customerStore = useCustomerStore()
  const cart = ref<Cart>({
    type: OrderType.Delivery,
    total: 0,
    goods: {},
    promotions: {},
    discount_amount: 0,
    length: 0,
    item_count: 0,
    gift_index: null,
    distance_and_charge: {
      length: 0,
      cost: 0,
      label: '',
    },
  })

  const gifts = computed(() => {
    const promotion = cart.value.promotions[PromotionType.Gift]
    return promotion ? promotion.promotion.gifts.map((it, idx) => ({ value: idx, label: `${it.name} * ${it.amount}` })) : []
  })

  const setCart = (data: Cart) => {
    cart.value.total = data.total
    cart.value.goods = data.goods
    cart.value.promotions = data.promotions
    cart.value.discount_amount = data.discount_amount
    cart.value.length = data.length
    cart.value.item_count = data.item_count
  }
  const add = async (data: GoodsForm) => {
    const res = await addGoods(customerStore.customer.phone, { ...data, type: cart.value.type })
    if (res !== null)
      setCart(res)
    return res
  }

  const minus = async (data: GoodsForm) => {
    const res = await removeGoods(customerStore.customer.phone, { ...data, type: cart.value.type })
    if (res !== null)
      setCart(res)
    return res
  }

  const empty = () => emptyCart(customerStore.customer.phone).then(res => setCart(res))

  const all = () => getCart(customerStore.customer.phone, cart.value.type).then(res => setCart(res))

  const setType = (merchant: Merchant | null) => {
    cart.value.type = merchant?.range_and_mode?.mode === MerchantSupportedMode.Collection ? OrderType.Collection : OrderType.Delivery
  }

  const isFreightFree = computed(() => {
    const promotions = cart.value.promotions
    if (
      customerStore.customer.postcode
      && promotions[5]
      && cart.value.distance_and_charge
      && cart.value.distance_and_charge.cost
      && cart.value.distance_and_charge.cost >= 0
      && cart.value.distance_and_charge.length === 0
    ) {
      const postcodePromotions = promotions[5]

      for (const it of postcodePromotions.promotions!) {
        if (it.price <= cart.value.total && it.postcode_prefixes.find(item => customerStore.customer.postcode.startsWith(item)))
          return true
      }
    }
    else {
      return (
        promotions[4]
        && cart.value.distance_and_charge.length > 0
        && cart.value.distance_and_charge.label !== ''
        && cart.value.distance_and_charge.cost
        && cart.value.distance_and_charge.cost >= 0
        && cart.value.distance_and_charge.length <= promotions[4].promotion.distance
      )
    }
    return false
  })

  return {
    cart,
    isFreightFree,
    gifts,
    add,
    minus,
    empty,
    all,
    setType,
  }
})

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useCartStore, import.meta.hot))
