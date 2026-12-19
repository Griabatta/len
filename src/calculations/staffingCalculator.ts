import type { StaffingAssumptions } from '../types/staffingAssumptions'
import {
  ANNUAL_CALENDAR_DEDUCTION_DAYS,
  calculateAnnualHeadcount,
  calculateStaffingPlan,
  scheduleWorkingDays,
  type WorkSchedule,
} from './staffing'

export interface StaffingCalculatorInput {
  usefulHoursPerDay: number
  usefulHoursPerShift: number
  sickCalendarDaysPerYear: number
  departmentDaysPerWeek: number
  shiftsPerEmployeePerWeek: number
}

export interface ScheduleStaffingResult {
  schedule: WorkSchedule
  dailyCoverage: number
  weeklyShifts: number
  baseHeadcount: number
  annualHeadcount: number
  extraReserve: number
}

export interface StaffingCalculatorResult {
  usefulHoursPerDay: number
  usefulHoursPerShift: number
  sickCalendarDaysPerYear: number
  departmentDaysPerWeek: number
  vacationCalendarDays: number
  dailyCoverage: number
  weeklyShifts: number
  fiveTwo: ScheduleStaffingResult
  sixOne: ScheduleStaffingResult
}

function scheduleResult(
  schedule: WorkSchedule,
  plan: ReturnType<typeof calculateStaffingPlan>,
  input: StaffingCalculatorInput,
): ScheduleStaffingResult {
  const base = schedule === '5/2' ? plan.fiveTwo : plan.sixOne
  const annual = calculateAnnualHeadcount(
    scheduleWorkingDays(schedule),
    input.sickCalendarDaysPerYear,
    input.usefulHoursPerDay,
    input.usefulHoursPerShift,
  )

  return {
    schedule,
    dailyCoverage: plan.employeesNeededPerDay,
    weeklyShifts: plan.shiftsNeededPerWeek,
    baseHeadcount: base.requiredHeadcount,
    annualHeadcount: annual.requiredHeadcount,
    extraReserve: annual.requiredHeadcount - base.requiredHeadcount,
  }
}

export function evaluateStaffingCalculator(
  input: StaffingCalculatorInput,
): StaffingCalculatorResult {
  const assumptions: StaffingAssumptions = {
    usefulWorkHoursRequiredPerDay: input.usefulHoursPerDay,
    usefulHoursPerManagerShift: input.usefulHoursPerShift,
    departmentDaysPerWeek: input.departmentDaysPerWeek,
    shiftsPerEmployeePerWeek: input.shiftsPerEmployeePerWeek,
  }
  const plan = calculateStaffingPlan(assumptions)

  return {
    usefulHoursPerDay: input.usefulHoursPerDay,
    usefulHoursPerShift: input.usefulHoursPerShift,
    sickCalendarDaysPerYear: input.sickCalendarDaysPerYear,
    departmentDaysPerWeek: input.departmentDaysPerWeek,
    vacationCalendarDays: ANNUAL_CALENDAR_DEDUCTION_DAYS,
    dailyCoverage: plan.employeesNeededPerDay,
    weeklyShifts: plan.shiftsNeededPerWeek,
    fiveTwo: scheduleResult('5/2', plan, input),
    sixOne: scheduleResult('6/1', plan, input),
  }
}
