export const required = (msg: string) => {
  return [(value: string) => value.trim().length > 0 || msg]
}
