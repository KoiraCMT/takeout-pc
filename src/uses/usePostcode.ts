export function usePostcode() {
  const ukPostcodeRegEx
    = RegExp('(^[Gg][Ii][Rr] 0[Aa]{2})|(([A-Za-z][0-9]{1,2})|(([A-Za-z][A-Ha-hJ-Yj-y][0-9]{1,2})|(([AZa-z][0-9][A-Za-z])|([A-Za-z][A-Ha-hJ-Yj-y][0-9]?[A-Za-z])))) ?([0-9][A-Za-z]{2}$)')

  const isValidUKPostcode = (val: string): boolean => {
    return ukPostcodeRegEx.test(val)
  }

  const formatUKPostcode = (val: string): string => {
    val = val.trimStart().toUpperCase()
    if (val) {
      if (isValidUKPostcode(val)) {
        const res = val.replace(ukPostcodeRegEx, '$2 $9')
        return res.trim()
      }
    }
    return val
  }

  // 国家配置里的 postcode_pattern（不含分隔符），例如比利时 '^\d{4}$'
  const isValidPostcodeByPattern = (val: string, pattern?: string): boolean => {
    if (!pattern)
      return true
    try {
      return new RegExp(pattern).test(val)
    }
    catch {
      return true
    }
  }

  const formatPostcodeByPattern = (val: string): string => {
    return val.replace(/[^0-9A-Za-z]/g, '').toUpperCase()
  }

  return {
    isValidUKPostcode,
    formatUKPostcode,
    isValidPostcodeByPattern,
    formatPostcodeByPattern,
  }
}
