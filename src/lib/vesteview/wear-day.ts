export function wearToday(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {timeZone:"America/Sao_Paulo"}).format(now)
}

export function validDay(day: string, today = wearToday()) {
  if (typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day) || day < "0001-01-01" || day > today) return false
  const date = new Date(day+"T12:00:00Z")
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === day
}
