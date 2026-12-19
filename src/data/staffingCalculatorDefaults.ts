import { ANNUAL_CALENDAR_DEDUCTION_DAYS } from '../calculations/staffing'
import { sourceData } from './index'

export const DEFAULT_SICK_CALENDAR_DAYS = 10

export interface StaffingCalculatorParameters {
  usefulHoursPerDay: number
  usefulHoursPerShift: number
  sickCalendarDaysPerYear: number
  departmentDaysPerWeek: number
  shiftsPerEmployeePerWeek: number
  vacationCalendarDays: number
}

export const staffingCalculatorDefaults: StaffingCalculatorParameters = {
  usefulHoursPerDay: sourceData.staffingAssumptions.usefulWorkHoursRequiredPerDay,
  usefulHoursPerShift: sourceData.staffingAssumptions.usefulHoursPerManagerShift,
  sickCalendarDaysPerYear: DEFAULT_SICK_CALENDAR_DAYS,
  departmentDaysPerWeek: sourceData.staffingAssumptions.departmentDaysPerWeek,
  shiftsPerEmployeePerWeek: sourceData.staffingAssumptions.shiftsPerEmployeePerWeek,
  vacationCalendarDays: ANNUAL_CALENDAR_DEDUCTION_DAYS,
}
