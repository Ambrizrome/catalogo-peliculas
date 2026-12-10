/**
 * Today's date as "YYYY-MM-DD" in the user's local time zone.
 *
 * `new Date().toISOString()` returns the UTC date, which in Mexico is already
 * "tomorrow" from the afternoon on and would hide the movies released today.
 */
export function todayLocal() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}
