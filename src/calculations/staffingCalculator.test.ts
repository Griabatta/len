import { describe, expect, it } from 'vitest'
import { sourceData } from '../data'
import { staffingCalculatorDefaults } from '../data/staffingCalculatorDefaults'
import {
  calculateAnnualHeadcount,
  calculateRequiredHeadcount,
  calculateStaffingPlan,
  evaluateStaffingCalculator,
} from './index'
import {
  defaultStaffingInputs,
  evaluateStaffingInputs,
  parseStaffingNumber,
} from '../selectors/staffingView'

const defaultInput = {
  usefulHoursPerDay: staffingCalculatorDefaults.usefulHoursPerDay,
  usefulHoursPerShift: staffingCalculatorDefaults.usefulHoursPerShift,
  sickCalendarDaysPerYear: staffingCalculatorDefaults.sickCalendarDaysPerYear,
  departmentDaysPerWeek: staffingCalculatorDefaults.departmentDaysPerWeek,
  shiftsPerEmployeePerWeek: staffingCalculatorDefaults.shiftsPerEmployeePerWeek,
}

describe('staffing calculator defaults', () => {
  it('uses source defaults 48 and 7 and sick days 10', () => {
    expect(staffingCalculatorDefaults.usefulHoursPerDay).toBe(48)
    expect(staffingCalculatorDefaults.usefulHoursPerShift).toBe(7)
    expect(staffingCalculatorDefaults.sickCalendarDaysPerYear).toBe(10)
    expect(staffingCalculatorDefaults.vacationCalendarDays).toBe(28)
    expect(sourceData.staffingAssumptions.usefulWorkHoursRequiredPerDay).toBe(48)
    expect(sourceData.staffingAssumptions.usefulHoursPerManagerShift).toBe(7)
  })

  it('matches existing staffing functions for both schedules', () => {
    const result = evaluateStaffingCalculator(defaultInput)
    const plan = calculateStaffingPlan(sourceData.staffingAssumptions)

    expect(result.dailyCoverage).toBe(Math.ceil(48 / 7))
    expect(result.weeklyShifts).toBe(7 * 7)
    expect(result.fiveTwo.dailyCoverage).toBe(plan.employeesNeededPerDay)
    expect(result.sixOne.dailyCoverage).toBe(plan.employeesNeededPerDay)
    expect(result.fiveTwo.baseHeadcount).toBe(
      calculateRequiredHeadcount('5/2').requiredHeadcount,
    )
    expect(result.sixOne.baseHeadcount).toBe(
      calculateRequiredHeadcount('6/1').requiredHeadcount,
    )
    expect(result.fiveTwo.annualHeadcount).toBe(
      calculateAnnualHeadcount(5, 10).requiredHeadcount,
    )
    expect(result.sixOne.annualHeadcount).toBe(
      calculateAnnualHeadcount(6, 10).requiredHeadcount,
    )
    expect(result.fiveTwo.extraReserve).toBe(
      result.fiveTwo.annualHeadcount - result.fiveTwo.baseHeadcount,
    )
    expect(result.sixOne.extraReserve).toBe(
      result.sixOne.annualHeadcount - result.sixOne.baseHeadcount,
    )
    expect(result.fiveTwo.baseHeadcount).toBe(10)
    expect(result.sixOne.baseHeadcount).toBe(9)
    expect(result.fiveTwo.annualHeadcount).toBe(11)
    expect(result.sixOne.annualHeadcount).toBe(10)
  })
})

describe('staffing calculator parameter changes', () => {
  it('recalculates both schedules when useful hours per shift change', () => {
    const result = evaluateStaffingCalculator({
      ...defaultInput,
      usefulHoursPerShift: 8,
    })

    expect(result.dailyCoverage).toBe(Math.ceil(48 / 8))
    expect(result.weeklyShifts).toBe(6 * 7)
    expect(result.fiveTwo.baseHeadcount).toBe(Math.ceil(42 / 5))
    expect(result.sixOne.baseHeadcount).toBe(Math.ceil(42 / 6))
    expect(result.fiveTwo.annualHeadcount).toBe(
      calculateAnnualHeadcount(5, 10, 48, 8).requiredHeadcount,
    )
    expect(result.sixOne.annualHeadcount).toBe(
      calculateAnnualHeadcount(6, 10, 48, 8).requiredHeadcount,
    )
  })

  it('recalculates both schedules when daily load changes', () => {
    const result = evaluateStaffingCalculator({
      ...defaultInput,
      usefulHoursPerDay: 56,
    })

    expect(result.dailyCoverage).toBe(Math.ceil(56 / 7))
    expect(result.weeklyShifts).toBe(8 * 7)
    expect(result.fiveTwo.baseHeadcount).toBe(Math.ceil(56 / 5))
    expect(result.sixOne.baseHeadcount).toBe(Math.ceil(56 / 6))
    expect(result.fiveTwo.annualHeadcount).toBe(
      calculateAnnualHeadcount(5, 10, 56, 7).requiredHeadcount,
    )
    expect(result.sixOne.annualHeadcount).toBe(
      calculateAnnualHeadcount(6, 10, 56, 7).requiredHeadcount,
    )
  })

  it('recalculates annual headcount for different sick-day values', () => {
    const seven = evaluateStaffingCalculator({
      ...defaultInput,
      sickCalendarDaysPerYear: 7,
    })
    const fourteen = evaluateStaffingCalculator({
      ...defaultInput,
      sickCalendarDaysPerYear: 14,
    })

    expect(seven.fiveTwo.annualHeadcount).toBe(
      calculateAnnualHeadcount(5, 7).requiredHeadcount,
    )
    expect(seven.sixOne.annualHeadcount).toBe(
      calculateAnnualHeadcount(6, 7).requiredHeadcount,
    )
    expect(fourteen.fiveTwo.annualHeadcount).toBe(
      calculateAnnualHeadcount(5, 14).requiredHeadcount,
    )
    expect(fourteen.sixOne.annualHeadcount).toBe(
      calculateAnnualHeadcount(6, 14).requiredHeadcount,
    )
    expect(seven.fiveTwo.baseHeadcount).toBe(fourteen.fiveTwo.baseHeadcount)
    expect(fourteen.fiveTwo.annualHeadcount).toBeGreaterThan(
      seven.fiveTwo.annualHeadcount,
    )
  })
})

describe('staffing calculator zeros and invalid values', () => {
  it('accepts a zero daily load and a zero sick-day count', () => {
    const zeroLoad = evaluateStaffingCalculator({
      ...defaultInput,
      usefulHoursPerDay: 0,
    })
    const zeroSick = evaluateStaffingCalculator({
      ...defaultInput,
      sickCalendarDaysPerYear: 0,
    })

    expect(zeroLoad.dailyCoverage).toBe(0)
    expect(zeroLoad.fiveTwo.baseHeadcount).toBe(0)
    expect(zeroLoad.sixOne.annualHeadcount).toBe(0)
    expect(zeroSick.fiveTwo.annualHeadcount).toBe(
      calculateAnnualHeadcount(5, 0).requiredHeadcount,
    )
    expect(zeroSick.sixOne.annualHeadcount).toBe(
      calculateAnnualHeadcount(6, 0).requiredHeadcount,
    )
  })

  it('rejects zero useful hours, negative values, and impossible sick days', () => {
    expect(() =>
      evaluateStaffingCalculator({ ...defaultInput, usefulHoursPerShift: 0 }),
    ).toThrow(/greater than zero/)
    expect(() =>
      evaluateStaffingCalculator({ ...defaultInput, usefulHoursPerDay: -1 }),
    ).toThrow(/must not be negative/)
    expect(() =>
      evaluateStaffingCalculator({
        ...defaultInput,
        sickCalendarDaysPerYear: -1,
      }),
    ).toThrow(/must not be negative/)
    expect(() =>
      evaluateStaffingCalculator({
        ...defaultInput,
        sickCalendarDaysPerYear: 337,
      }),
    ).toThrow(/greater than zero/)
  })

  it('parses calculator inputs and reports invalid text without throwing', () => {
    expect(parseStaffingNumber('48')).toBe(48)
    expect(parseStaffingNumber('7,5')).toBe(7.5)
    expect(parseStaffingNumber('')).toBeNull()
    expect(parseStaffingNumber('abc')).toBeNull()

    expect(evaluateStaffingInputs(defaultStaffingInputs()).ok).toBe(true)
    expect(
      evaluateStaffingInputs({
        ...defaultStaffingInputs(),
        usefulHoursPerShift: '0',
      }).ok,
    ).toBe(false)
    expect(
      evaluateStaffingInputs({
        ...defaultStaffingInputs(),
        usefulHoursPerDay: '',
      }).ok,
    ).toBe(false)
    expect(
      evaluateStaffingInputs({
        ...defaultStaffingInputs(),
        sickCalendarDaysPerYear: '-3',
      }).ok,
    ).toBe(false)
  })
})
