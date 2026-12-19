import type { CurrentTeam } from '../types/currentTeam'
import type { StaffingAssumptions } from '../types/staffingAssumptions'
import { assertNonNegative, assertPositive, divide, percentOf } from './guards'

export const USEFUL_HOURS_PER_DAY = 48
export const DEPARTMENT_DAYS_PER_WEEK = 7
export const USEFUL_HOURS_PER_SHIFT = 7
export const FIVE_TWO_USEFUL_HOURS_PER_WEEK = 35
export const SIX_ONE_USEFUL_HOURS_PER_WEEK = 42
export const DAYS_PER_YEAR = 365
export const ANNUAL_CALENDAR_DEDUCTION_DAYS = 28

export type WorkSchedule = '5/2' | '6/1'

export interface RequiredHeadcount {
  schedule: WorkSchedule
  weeklyHoursNeeded: number
  employeeUsefulHoursPerWeek: number
  requiredHeadcount: number
}

export interface AnnualHeadcount {
  usefulHoursPerDay: number
  workingDaysPerWeek: number
  sickCalendarDaysPerYear: number
  availableDaysPerEmployee: number
  requiredHeadcount: number
}

export interface StaffingPlan {
  weeklyHoursNeeded: number
  fiveTwo: RequiredHeadcount
  sixOne: RequiredHeadcount
}

export interface CurrentTeamMetrics {
  shareOfStaffOnShiftPercent: number
  phoneActivityHoursPerDay: number
}

export function weeklyHoursNeeded(
  usefulHoursPerDay: number,
  daysPerWeek: number,
): number {
  assertNonNegative(usefulHoursPerDay, 'usefulHoursPerDay')
  assertPositive(daysPerWeek, 'daysPerWeek')
  return usefulHoursPerDay * daysPerWeek
}

export function employeeUsefulHoursPerWeek(
  usefulHoursPerShift: number,
  shiftsPerWeek: number,
): number {
  assertPositive(usefulHoursPerShift, 'usefulHoursPerShift')
  assertPositive(shiftsPerWeek, 'shiftsPerWeek')
  return usefulHoursPerShift * shiftsPerWeek
}

export function requiredHeadcount(
  weeklyHours: number,
  employeeHoursPerWeek: number,
): number {
  assertNonNegative(weeklyHours, 'weeklyHours')
  assertPositive(employeeHoursPerWeek, 'employeeHoursPerWeek')
  return Math.ceil(divide(weeklyHours, employeeHoursPerWeek, 'required headcount'))
}

export function scheduleHoursPerWeek(schedule: WorkSchedule): number {
  return schedule === '5/2'
    ? FIVE_TWO_USEFUL_HOURS_PER_WEEK
    : SIX_ONE_USEFUL_HOURS_PER_WEEK
}

export function scheduleWorkingDays(schedule: WorkSchedule): number {
  return schedule === '5/2' ? 5 : 6
}

export function calculateRequiredHeadcount(
  schedule: WorkSchedule,
  usefulHoursPerDay = USEFUL_HOURS_PER_DAY,
  daysPerWeek = DEPARTMENT_DAYS_PER_WEEK,
): RequiredHeadcount {
  const weeklyHours = weeklyHoursNeeded(usefulHoursPerDay, daysPerWeek)
  const employeeHours = scheduleHoursPerWeek(schedule)

  return {
    schedule,
    weeklyHoursNeeded: weeklyHours,
    employeeUsefulHoursPerWeek: employeeHours,
    requiredHeadcount: requiredHeadcount(weeklyHours, employeeHours),
  }
}

export function annualAvailableDays(
  workingDaysPerWeek: number,
  sickCalendarDaysPerYear: number,
): number {
  assertPositive(workingDaysPerWeek, 'workingDaysPerWeek')
  assertNonNegative(sickCalendarDaysPerYear, 'sickCalendarDaysPerYear')

  const remainingCalendarDays =
    DAYS_PER_YEAR - ANNUAL_CALENDAR_DEDUCTION_DAYS - sickCalendarDaysPerYear

  if (remainingCalendarDays <= 0) {
    throw new RangeError('annual available days must be greater than zero')
  }

  return workingDaysPerWeek * remainingCalendarDays
}

export function calculateAnnualHeadcount(
  workingDaysPerWeek: number,
  sickCalendarDaysPerYear: number,
  usefulHoursPerDay = USEFUL_HOURS_PER_DAY,
): AnnualHeadcount {
  assertNonNegative(usefulHoursPerDay, 'usefulHoursPerDay')
  const availableDays = annualAvailableDays(
    workingDaysPerWeek,
    sickCalendarDaysPerYear,
  )

  return {
    usefulHoursPerDay,
    workingDaysPerWeek,
    sickCalendarDaysPerYear,
    availableDaysPerEmployee: availableDays,
    requiredHeadcount: Math.ceil(
      divide(
        usefulHoursPerDay * DAYS_PER_YEAR,
        availableDays,
        'annual headcount',
      ),
    ),
  }
}

export function calculateStaffingPlan(
  assumptions: StaffingAssumptions,
): StaffingPlan {
  return {
    weeklyHoursNeeded: weeklyHoursNeeded(
      assumptions.usefulWorkHoursRequiredPerDay,
      assumptions.departmentDaysPerWeek,
    ),
    fiveTwo: calculateRequiredHeadcount(
      '5/2',
      assumptions.usefulWorkHoursRequiredPerDay,
      assumptions.departmentDaysPerWeek,
    ),
    sixOne: calculateRequiredHeadcount(
      '6/1',
      assumptions.usefulWorkHoursRequiredPerDay,
      assumptions.departmentDaysPerWeek,
    ),
  }
}

export function calculateCurrentTeamMetrics(team: CurrentTeam): CurrentTeamMetrics {
  assertPositive(team.managersOnContractorStaff, 'managersOnContractorStaff')
  assertNonNegative(team.averageManagersPerShift, 'averageManagersPerShift')
  assertNonNegative(team.phoneActivityMinutesPerDay, 'phoneActivityMinutesPerDay')

  return {
    shareOfStaffOnShiftPercent: percentOf(
      team.averageManagersPerShift,
      team.managersOnContractorStaff,
      'share of staff on shift',
    ),
    phoneActivityHoursPerDay: divide(
      team.phoneActivityMinutesPerDay,
      60,
      'phone activity hours',
    ),
  }
}
