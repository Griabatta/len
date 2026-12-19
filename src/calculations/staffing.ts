import type { CurrentTeam } from '../types/currentTeam'
import type { StaffingAssumptions } from '../types/staffingAssumptions'
import { assertNonNegative, assertPositive, divide, percentOf } from './guards'

export const USEFUL_HOURS_PER_DAY = 48
export const DEPARTMENT_DAYS_PER_WEEK = 7
export const USEFUL_HOURS_PER_SHIFT = 7
export const FIVE_TWO_SHIFTS_PER_WEEK = 5
export const SIX_ONE_SHIFTS_PER_WEEK = 6
export const FIVE_TWO_USEFUL_HOURS_PER_WEEK = 35
export const SIX_ONE_USEFUL_HOURS_PER_WEEK = 42
export const DAYS_PER_YEAR = 365
export const ANNUAL_CALENDAR_DEDUCTION_DAYS = 28

export type WorkSchedule = '5/2' | '6/1'

export interface RequiredHeadcount {
  schedule: WorkSchedule
  employeesNeededPerDay: number
  shiftsNeededPerWeek: number
  shiftsPerEmployeePerWeek: number
  weeklyHoursNeeded: number
  employeeUsefulHoursPerWeek: number
  requiredHeadcount: number
}

export interface AnnualHeadcount {
  usefulHoursPerDay: number
  employeesNeededPerDay: number
  workingDaysPerWeek: number
  sickCalendarDaysPerYear: number
  availableDaysPerEmployee: number
  requiredHeadcount: number
}

export interface StaffingPlan {
  employeesNeededPerDay: number
  shiftsNeededPerWeek: number
  weeklyHoursNeeded: number
  fiveTwo: RequiredHeadcount
  sixOne: RequiredHeadcount
}

export interface CurrentTeamMetrics {
  shareOfStaffOnShiftPercent: number
  phoneActivityHoursPerDay: number
}

function assertWorkingDaysPerWeek(workingDaysPerWeek: number): void {
  assertPositive(workingDaysPerWeek, 'workingDaysPerWeek')
  if (workingDaysPerWeek > DEPARTMENT_DAYS_PER_WEEK) {
    throw new RangeError('workingDaysPerWeek must not exceed 7')
  }
}

export function weeklyHoursNeeded(
  usefulHoursPerDay: number,
  daysPerWeek: number,
): number {
  assertNonNegative(usefulHoursPerDay, 'usefulHoursPerDay')
  assertPositive(daysPerWeek, 'daysPerWeek')
  return usefulHoursPerDay * daysPerWeek
}

export function employeesNeededPerDay(
  usefulHoursPerDay: number,
  usefulHoursPerShift: number,
): number {
  assertNonNegative(usefulHoursPerDay, 'usefulHoursPerDay')
  assertPositive(usefulHoursPerShift, 'usefulHoursPerShift')
  return Math.ceil(
    divide(usefulHoursPerDay, usefulHoursPerShift, 'employees needed per day'),
  )
}

export function shiftsNeededPerWeek(
  employeesPerDay: number,
  daysPerWeek: number,
): number {
  assertNonNegative(employeesPerDay, 'employeesPerDay')
  assertWorkingDaysPerWeek(daysPerWeek)
  return employeesPerDay * daysPerWeek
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
  shiftsNeeded: number,
  shiftsPerEmployee: number,
): number {
  assertNonNegative(shiftsNeeded, 'shiftsNeeded')
  assertPositive(shiftsPerEmployee, 'shiftsPerEmployee')
  return Math.ceil(divide(shiftsNeeded, shiftsPerEmployee, 'required headcount'))
}

export function scheduleHoursPerWeek(schedule: WorkSchedule): number {
  return schedule === '5/2'
    ? FIVE_TWO_USEFUL_HOURS_PER_WEEK
    : SIX_ONE_USEFUL_HOURS_PER_WEEK
}

export function scheduleWorkingDays(schedule: WorkSchedule): number {
  return schedule === '5/2'
    ? FIVE_TWO_SHIFTS_PER_WEEK
    : SIX_ONE_SHIFTS_PER_WEEK
}

export function calculateRequiredHeadcount(
  schedule: WorkSchedule,
  usefulHoursPerDay = USEFUL_HOURS_PER_DAY,
  daysPerWeek = DEPARTMENT_DAYS_PER_WEEK,
  usefulHoursPerShift = USEFUL_HOURS_PER_SHIFT,
): RequiredHeadcount {
  const employeesPerDay = employeesNeededPerDay(
    usefulHoursPerDay,
    usefulHoursPerShift,
  )
  const shiftsNeeded = shiftsNeededPerWeek(employeesPerDay, daysPerWeek)
  const shiftsPerEmployee = scheduleWorkingDays(schedule)

  return {
    schedule,
    employeesNeededPerDay: employeesPerDay,
    shiftsNeededPerWeek: shiftsNeeded,
    shiftsPerEmployeePerWeek: shiftsPerEmployee,
    weeklyHoursNeeded: weeklyHoursNeeded(usefulHoursPerDay, daysPerWeek),
    employeeUsefulHoursPerWeek: scheduleHoursPerWeek(schedule),
    requiredHeadcount: requiredHeadcount(shiftsNeeded, shiftsPerEmployee),
  }
}

export function annualAvailableDays(
  workingDaysPerWeek: number,
  sickCalendarDaysPerYear: number,
): number {
  assertWorkingDaysPerWeek(workingDaysPerWeek)
  assertNonNegative(sickCalendarDaysPerYear, 'sickCalendarDaysPerYear')

  const remainingCalendarDays =
    DAYS_PER_YEAR - ANNUAL_CALENDAR_DEDUCTION_DAYS - sickCalendarDaysPerYear

  if (remainingCalendarDays <= 0) {
    throw new RangeError('annual available days must be greater than zero')
  }

  return divide(
    workingDaysPerWeek * remainingCalendarDays,
    DEPARTMENT_DAYS_PER_WEEK,
    'annual available days',
  )
}

export function calculateAnnualHeadcount(
  workingDaysPerWeek: number,
  sickCalendarDaysPerYear: number,
  usefulHoursPerDay = USEFUL_HOURS_PER_DAY,
  usefulHoursPerShift = USEFUL_HOURS_PER_SHIFT,
): AnnualHeadcount {
  const employeesPerDay = employeesNeededPerDay(
    usefulHoursPerDay,
    usefulHoursPerShift,
  )
  const availableDays = annualAvailableDays(
    workingDaysPerWeek,
    sickCalendarDaysPerYear,
  )

  return {
    usefulHoursPerDay,
    employeesNeededPerDay: employeesPerDay,
    workingDaysPerWeek,
    sickCalendarDaysPerYear,
    availableDaysPerEmployee: availableDays,
    requiredHeadcount: Math.ceil(
      divide(
        employeesPerDay * DAYS_PER_YEAR,
        availableDays,
        'annual headcount',
      ),
    ),
  }
}

export function calculateStaffingPlan(
  assumptions: StaffingAssumptions,
): StaffingPlan {
  const employeesPerDay = employeesNeededPerDay(
    assumptions.usefulWorkHoursRequiredPerDay,
    assumptions.usefulHoursPerManagerShift,
  )

  return {
    employeesNeededPerDay: employeesPerDay,
    shiftsNeededPerWeek: shiftsNeededPerWeek(
      employeesPerDay,
      assumptions.departmentDaysPerWeek,
    ),
    weeklyHoursNeeded: weeklyHoursNeeded(
      assumptions.usefulWorkHoursRequiredPerDay,
      assumptions.departmentDaysPerWeek,
    ),
    fiveTwo: calculateRequiredHeadcount(
      '5/2',
      assumptions.usefulWorkHoursRequiredPerDay,
      assumptions.departmentDaysPerWeek,
      assumptions.usefulHoursPerManagerShift,
    ),
    sixOne: calculateRequiredHeadcount(
      '6/1',
      assumptions.usefulWorkHoursRequiredPerDay,
      assumptions.departmentDaysPerWeek,
      assumptions.usefulHoursPerManagerShift,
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
