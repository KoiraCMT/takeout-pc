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

  return {
    isValidUKPostcode,
    formatUKPostcode,
  }
}
