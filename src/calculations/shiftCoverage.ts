import { sourceData } from '../data'
import { assertPositive, divide } from './guards'

export const MIN_MANAGERS_ON_SHIFT = 1
export const MAX_MANAGERS_ON_SHIFT = sourceData.currentTeam.managersOnContractorStaff
export const COVERAGE_MINIMUM_MANAGERS = 7

export type ShiftCoverageStatus = 'deficit' | 'minimum' | 'reserve'

export interface ShiftCoverage {
  managersOnShift: number
  usefulHoursPerDay: number
  usefulHoursPerShift: number
  loadPerManager: number
  shiftCapacity: number
  difference: number
  status: ShiftCoverageStatus
}

export function calculateShiftCoverage(
  managersOnShift: number,
  usefulHoursPerDay = sourceData.staffingAssumptions.usefulWorkHoursRequiredPerDay,
  usefulHoursPerShift = sourceData.staffingAssumptions.usefulHoursPerManagerShift,
): ShiftCoverage {
  assertPositive(managersOnShift, 'managersOnShift')
  if (!Number.isInteger(managersOnShift)) {
    throw new RangeError('managersOnShift must be an integer')
  }
  if (
    managersOnShift < MIN_MANAGERS_ON_SHIFT ||
    managersOnShift > MAX_MANAGERS_ON_SHIFT
  ) {
    throw new RangeError(
      `managersOnShift must be between ${MIN_MANAGERS_ON_SHIFT} and ${MAX_MANAGERS_ON_SHIFT}`,
    )
  }

  const loadPerManager = divide(
    usefulHoursPerDay,
    managersOnShift,
    'load per manager',
  )
  const shiftCapacity = managersOnShift * usefulHoursPerShift
  const difference = shiftCapacity - usefulHoursPerDay
  const status: ShiftCoverageStatus =
    managersOnShift < COVERAGE_MINIMUM_MANAGERS
      ? 'deficit'
      : managersOnShift === COVERAGE_MINIMUM_MANAGERS
        ? 'minimum'
        : 'reserve'

  return {
    managersOnShift,
    usefulHoursPerDay,
    usefulHoursPerShift,
    loadPerManager,
    shiftCapacity,
    difference,
    status,
  }
}
