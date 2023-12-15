import BScroll from '@better-scroll/core'
import MouseWheel from '@better-scroll/mouse-wheel'
import ScrollBar from '@better-scroll/scroll-bar'

export function useIndexScroll() {
  BScroll.use(MouseWheel)
  BScroll.use(ScrollBar)

  const menuWrapper = ref<HTMLElement>()
  let menuScroll: BScroll
  let menuList: NodeListOf<Element>
  const menuIdx = ref(0)

  const initScroll = (menuItems: NodeListOf<Element>) => {
    menuScroll = BScroll(menuWrapper.value!, {
      scrollX: true,
      scrollY: false,
      mouseWheel: true,
      click: true,
    })

    menuList = menuItems
  }
  const menuRefresh = (idx: number) => {
    const menu = menuList[idx] as HTMLElement
    menuScroll?.scrollToElement(menu, 300, true, true)
    menuScroll.refresh()
  }

  watch(() => menuIdx.value, (val) => {
    menuRefresh(val)
  })

  return {
    menuWrapper, initScroll, menuIdx,
  }
}
