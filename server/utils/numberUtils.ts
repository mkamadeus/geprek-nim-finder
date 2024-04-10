export function hasNumber(text: string) {
  for (const c of text) {
    const charCode = c.charCodeAt(0)
    if (charCode >= 48 && charCode <= 57)
      return true
  }
  return false
}

export function isNumber(text: string) {
  for (const c of text) {
    const charCode = c.charCodeAt(0)
    if (charCode < 48 || charCode > 57)
      return false
  }
  return true
}
