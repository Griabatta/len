import {
  evaluateStaffingCalculator,
  type StaffingCalculatorInput,
  type StaffingCalculatorResult,
} from '../calculations'
import { sourceData } from '../data'
import { staffingCalculatorDefaults } from '../data/staffingCalculatorDefaults'
import { formatNumber } from './format'

export interface StaffingScheduleView {
  dailyCoverage: string
  weeklyShifts: string
  baseHeadcount: string
  annualHeadcount: string
  extraReserve: string
}

export interface StaffingCalculatorView {
  usefulHoursPerDay: string
  usefulHoursPerShift: string
  sickCalendarDays: string
  vacationCalendarDays: string
  dailyCoverage: string
  weeklyShifts: string
  fiveTwo: StaffingScheduleView
  sixOne: StaffingScheduleView
  comparisonNote: string
  baseNeed: string
  scenarioNeed: string
}

export interface ParsedStaffingInputs {
  usefulHoursPerDay: string
  usefulHoursPerShift: string
  sickCalendarDaysPerYear: string
}

export type StaffingEvaluation =
  | { ok: true; result: StaffingCalculatorResult; view: StaffingCalculatorView }
  | { ok: false; error: string }

export function parseStaffingNumber(value: string): number | null {
  const normalized = value.trim().replace(',', '.')
  if (normalized === '') {
    return null
  }

  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : null
}

function scheduleView(
  result: StaffingCalculatorResult['fiveTwo'],
): StaffingScheduleView {
  return {
    dailyCoverage: formatNumber(result.dailyCoverage),
    weeklyShifts: formatNumber(result.weeklyShifts),
    baseHeadcount: formatNumber(result.baseHeadcount),
    annualHeadcount: formatNumber(result.annualHeadcount),
    extraReserve: formatNumber(result.extraReserve),
  }
}

export function buildStaffingCalculatorView(
  result: StaffingCalculatorResult,
): StaffingCalculatorView {
  const outsourcing = formatNumber(sourceData.currentTeam.managersOnContractorStaff)

  return {
    usefulHoursPerDay: formatNumber(result.usefulHoursPerDay),
    usefulHoursPerShift: formatNumber(result.usefulHoursPerShift),
    sickCalendarDays: formatNumber(result.sickCalendarDaysPerYear),
    vacationCalendarDays: formatNumber(result.vacationCalendarDays),
    dailyCoverage: formatNumber(result.dailyCoverage),
    weeklyShifts: formatNumber(result.weeklyShifts),
    fiveTwo: scheduleView(result.fiveTwo),
    sixOne: scheduleView(result.sixOne),
    comparisonNote: `${outsourcing} — фактический штат подрядчика. ${formatNumber(result.fiveTwo.baseHeadcount)} и ${formatNumber(result.sixOne.baseHeadcount)} — расчётная потребность своей команды на графиках 5/2 и 6/1. ${formatNumber(result.dailyCoverage)} — число сотрудников, нужных для ежедневного покрытия. Скорость ответа и качество сервиса для собственных моделей не заданы исходными данными.`,
    baseNeed: `Базовая потребность: ${formatNumber(result.fiveTwo.baseHeadcount)} человек на графике 5/2 или ${formatNumber(result.sixOne.baseHeadcount)} человек на графике 6/1.`,
    scenarioNeed: `С учётом отпуска ${formatNumber(result.vacationCalendarDays)} дней и ${formatNumber(result.sickCalendarDaysPerYear)} больничных дней: ${formatNumber(result.fiveTwo.annualHeadcount)} человек на 5/2 и ${formatNumber(result.sixOne.annualHeadcount)} человек на 6/1.`,
  }
}

export function evaluateStaffingInputs(
  inputs: ParsedStaffingInputs,
): StaffingEvaluation {
  const usefulHoursPerDay = parseStaffingNumber(inputs.usefulHoursPerDay)
  const usefulHoursPerShift = parseStaffingNumber(inputs.usefulHoursPerShift)
  const sickCalendarDaysPerYear = parseStaffingNumber(
    inputs.sickCalendarDaysPerYear,
  )

  if (
    usefulHoursPerDay === null ||
    usefulHoursPerShift === null ||
    sickCalendarDaysPerYear === null
  ) {
    return { ok: false, error: 'Введите числовые параметры расчёта.' }
  }

  const calculatorInput: StaffingCalculatorInput = {
    usefulHoursPerDay,
    usefulHoursPerShift,
    sickCalendarDaysPerYear,
    departmentDaysPerWeek: staffingCalculatorDefaults.departmentDaysPerWeek,
    shiftsPerEmployeePerWeek: staffingCalculatorDefaults.shiftsPerEmployeePerWeek,
  }

  try {
    const result = evaluateStaffingCalculator(calculatorInput)
    return { ok: true, result, view: buildStaffingCalculatorView(result) }
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    if (message.includes('greater than zero')) {
      return {
        ok: false,
        error: 'Полезные часы смены должны быть больше нуля, а доступные дни года — положительными.',
      }
    }
    if (message.includes('must not be negative')) {
      return { ok: false, error: 'Параметры расчёта не могут быть отрицательными.' }
    }
    return { ok: false, error: 'Параметры расчёта заданы некорректно.' }
  }
}

export function defaultStaffingInputs(): ParsedStaffingInputs {
  return {
    usefulHoursPerDay: String(staffingCalculatorDefaults.usefulHoursPerDay),
    usefulHoursPerShift: String(staffingCalculatorDefaults.usefulHoursPerShift),
    sickCalendarDaysPerYear: String(
      staffingCalculatorDefaults.sickCalendarDaysPerYear,
    ),
  }
}

export const defaultStaffingEvaluation = evaluateStaffingInputs(
  defaultStaffingInputs(),
)
