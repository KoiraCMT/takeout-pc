import http from '~/utils/http'
import type { SpecificationOption } from '~/apis/goods'

export function getSpecification(id: number): Promise<SpecificationOption[]> {
  return http.get(`/specification/${id}`)
}
