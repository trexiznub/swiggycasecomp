/** The demo clock is minutes since midnight. It only moves when a button is pressed. */
export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}
export const formatTime = (time: number | string) => {
  const t = typeof time === 'string' ? toMinutes(time) : time
  const h = Math.floor(t / 60) % 24
  return `${h % 12 || 12}:${String(t % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}
export const formatWindow = (start: string, end: string) => `${formatTime(start).slice(0, -3)}–${formatTime(end)}`
export const formatLeft = (minutes: number) => {
  const m = Math.max(0, minutes)
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`
}
