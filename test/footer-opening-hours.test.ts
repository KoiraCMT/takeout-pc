import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Footer from '../src/components/Footer.vue'
import { useMerchantStore } from '../src/store/merchant'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({ t: (key: string) => key }),
}))

interface TimeRange {
  mode: string
  range: string[]
}
interface OpeningHourEntry {
  day: number[]
  data: TimeRange[]
}
interface FormattedDay {
  day: number
  data: TimeRange[] | null
}

// Mirrors backend MerchantResource::formatOpenHour: always 7 days, data null when the day has no times
function formatted(raw: OpeningHourEntry[]): FormattedDay[] {
  const tmp: Record<number, FormattedDay> = {}
  for (let i = 0; i < 7; i++) {
    for (const item of raw) {
      if (item.day.includes(i))
        tmp[i] = { day: i, data: item.data }
    }
    if (!(i in tmp))
      tmp[i] = { day: i, data: null }
  }
  return Object.values(tmp)
}

function merchantWith(openingHourWithDeliveryMode: unknown[]) {
  return {
    id: 1,
    announcement: '',
    remind: '',
    name: 'Test Shop',
    local: { currency: 'GBP', symbol: '£', time_zone: 'Europe/London', lang: 'en', length_unit: 'km', country_code: 44 },
    phone: '0123456789',
    address: '1 Test Street',
    logo: '',
    banner: '',
    need_postcode: 0,
    show_img: 1,
    show_chinese: 1,
    opening_hour_with_delivery_mode: openingHourWithDeliveryMode,
    today_open_hour: null,
    range_and_mode: { mode: 'all', range: [] },
    open_state: 1,
    can_book: 1,
    type: 0,
    index_images: [],
  }
}

function mountFooter() {
  return mount(Footer, {
    global: {
      stubs: {
        'va-tabs': { template: '<div><slot name="tabs" /></div>' },
        'va-tab': { template: '<button><slot /></button>' },
      },
      directives: { t: () => {} },
    },
  })
}

describe('Footer.vue opening hours', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('collection only: shows only the collection tab and its times', () => {
    const store = useMerchantStore()
    store.merchant = merchantWith(formatted([
      { day: [0, 1, 2, 3, 4], data: [{ mode: 'collection', range: ['16:30', '22:00'] }] },
    ]))
    const wrapper = mountFooter()
    const text = wrapper.text()
    expect(wrapper.findAll('button').map(b => b.text())).toEqual(['collection'])
    expect(text).toContain('16:30 ~ 22:00')
    expect(wrapper.findAll('div').filter(d => d.text() === '--').length).toBeGreaterThan(0)
  })

  it('delivery only: shows only the delivery tab and its times', () => {
    const store = useMerchantStore()
    store.merchant = merchantWith(formatted([
      { day: [0, 2, 3, 4, 5, 6], data: [{ mode: 'delivery', range: ['17:00', '21:00'] }] },
    ]))
    const wrapper = mountFooter()
    expect(wrapper.findAll('button').map(b => b.text())).toEqual(['delivery'])
    expect(wrapper.text()).toContain('17:00 ~ 21:00')
  })

  it('both modes: shows both tabs and renders each mode\u2019s times', async () => {
    const store = useMerchantStore()
    store.merchant = merchantWith(formatted([
      { day: [0, 1, 2, 3, 4], data: [{ mode: 'collection', range: ['11:30', '13:54'] }, { mode: 'all', range: ['16:50', '20:40'] }, { mode: 'collection', range: ['20:40', '22:12'] }] },
    ]))
    const wrapper = mountFooter()
    expect(wrapper.findAll('button').map(b => b.text())).toEqual(['delivery', 'collection'])
    // default tab is delivery: only the all-mode range
    expect(wrapper.text()).toContain('16:50 ~ 20:40')
    expect(wrapper.text()).not.toContain('11:30 ~ 13:54')
  })
})
