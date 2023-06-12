export interface ResponsePage<T> {
  data: T
  meta: Meta
}

export interface Meta {
  current_page: number
  form: number
  last_page: number
}
