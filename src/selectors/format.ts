const MONTH_NAMES = [
  '',
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
] as const

export function formatNumber(value: number, fractionDigits = 1): string {
  return new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: Number.isInteger(value) ? 0 : fractionDigits,
    minimumFractionDigits: 0,
  }).format(value)
}

export function formatPercent(value: number): string {
  return `${formatNumber(value, 1)}%`
}

export function formatMoney(value: number): string {
  return `${new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value)} ₽`
}

export function formatSignedMoney(value: number): string {
  const formatted = formatMoney(Math.abs(value))
  if (value > 0) return `+${formatted}`
  if (value < 0) return `−${formatted}`
  return formatted
}

export function formatSignedNumber(value: number): string {
  const formatted = formatNumber(Math.abs(value), 1)
  if (value > 0) return `+${formatted}`
  if (value < 0) return `−${formatted}`
  return formatted
}

export function formatSignedPercent(value: number): string {
  return `${formatSignedNumber(value)}%`
}

export function formatDurationMinutes(totalMinutes: number): string {
  const hours = Math.trunc(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${hours} ч ${minutes} мин`
}

export function monthName(month: number): string {
  return MONTH_NAMES[month] ?? String(month)
}

export function formatPeriodLabel(
  startMonth: number,
  endMonth: number,
  year: number,
): string {
  const start = (MONTH_NAMES[startMonth] ?? String(startMonth)).toLowerCase()
  const end = (MONTH_NAMES[endMonth] ?? String(endMonth)).toLowerCase()
  return `${start}–${end} ${year}`
}
