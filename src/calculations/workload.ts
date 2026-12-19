import type { FlowDistribution } from '../types/flowDistribution'
import type { LaunchMetrics } from '../types/launchMetrics'
import { assertNonNegative, assertPositive, divide } from './guards'

export interface PeakWindowWorkload {
  dailyContacts: number
  eveningSharePercent: number
  windowHours: number
  contactsInPeakWindow: number
  averageContactsPerHour: number
  evenDistributionApproximation: true
}

export interface LaunchWorkload {
  peakWindowHours: number
  averageDay: PeakWindowWorkload
  maximumDay: PeakWindowWorkload
}

function parseClockMinutes(value: string, name: string): number {
  const match = /^(\d{2}):(\d{2})$/.exec(value)
  if (!match) {
    throw new RangeError(`${name} must use HH:MM`)
  }

  const hours = Number(match[1])
  const minutes = Number(match[2])

  if (hours > 23 || minutes > 59) {
    throw new RangeError(`${name} is not a valid clock time`)
  }

  return hours * 60 + minutes
}

export function peakWindowHours(start: string, end: string): number {
  const startMinutes = parseClockMinutes(start, 'peak window start')
  const endMinutes = parseClockMinutes(end, 'peak window end')

  if (endMinutes <= startMinutes) {
    throw new RangeError('peak window end must be after peak window start')
  }

  return divide(endMinutes - startMinutes, 60, 'peak window hours')
}

export function contactsInPeakWindow(
  dailyContacts: number,
  eveningSharePercent: number,
): number {
  assertNonNegative(dailyContacts, 'dailyContacts')
  assertNonNegative(eveningSharePercent, 'eveningSharePercent')
  if (eveningSharePercent > 100) {
    throw new RangeError('eveningSharePercent must be between 0 and 100')
  }
  return (dailyContacts * eveningSharePercent) / 100
}

export function averageContactsPerHour(
  contactsInWindow: number,
  windowHours: number,
): number {
  assertNonNegative(contactsInWindow, 'contactsInWindow')
  assertPositive(windowHours, 'windowHours')
  return divide(contactsInWindow, windowHours, 'average contacts per hour')
}

export function calculatePeakWindowWorkload(
  dailyContacts: number,
  eveningSharePercent: number,
  windowHours: number,
): PeakWindowWorkload {
  const contacts = contactsInPeakWindow(dailyContacts, eveningSharePercent)

  return {
    dailyContacts,
    eveningSharePercent,
    windowHours,
    contactsInPeakWindow: contacts,
    averageContactsPerHour: averageContactsPerHour(contacts, windowHours),
    evenDistributionApproximation: true,
  }
}

export function calculateLaunchWorkload(
  launchMetrics: LaunchMetrics,
  flowDistribution: FlowDistribution,
): LaunchWorkload {
  const windowHours = peakWindowHours(
    flowDistribution.eveningWindowStart,
    flowDistribution.eveningWindowEnd,
  )

  return {
    peakWindowHours: windowHours,
    averageDay: calculatePeakWindowWorkload(
      launchMetrics.averageNewContactsPerDay,
      flowDistribution.eveningSharePercent,
      windowHours,
    ),
    maximumDay: calculatePeakWindowWorkload(
      launchMetrics.maximumPeakContactsPerDay,
      flowDistribution.eveningSharePercent,
      windowHours,
    ),
  }
}
