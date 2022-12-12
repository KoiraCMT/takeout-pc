import type { CartItem } from '~/apis/cart'

export const specificationLabel = (cart: CartItem) => {
  if (cart.specifications) {
    return cart.specifications
      .map(it => it.name + (it.count && it.count > 1 ? `x${it.count}` : ''))
      .join(',')
  }
  return null
}
