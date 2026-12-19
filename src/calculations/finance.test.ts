import { describe, expect, it } from 'vitest'
import { emptyFinanceInputs } from '../data/financeDefaults'
import { defaultStaffingInputs, evaluateStaffingInputs } from '../selectors/staffingView'
import { evaluateFinanceInputs } from '../selectors/financeView'
import {
  calculateEmployeeCost,
  calculateModelCost,
  compareWithOutsourcing,
  evaluateStaffingCalculator,
  fitsMonthlyBudget,
} from './index'
import { staffingCalculatorDefaults } from '../data/staffingCalculatorDefaults'

const employeeInput = {
  netSalary: 87000,
  personalTaxRatePercent: 13,
  insuranceRatePercent: 30,
  dmsPerEmployee: 5000,
  otherEmployeeCosts: 2000,
}

const filledInputs = {
  netSalary: '87000',
  personalTaxRate: '13',
  insuranceRate: '30',
  dmsPerEmployee: '5000',
  otherEmployeeCosts: '2000',
  fixedTeamCosts: '40000',
  outsourcingCost: '1800000',
  monthlyBudget: '1600000',
}

const defaultStaffing = evaluateStaffingInputs(defaultStaffingInputs())

describe('employee cost', () => {
  it('converts net salary to gross and withholds NDFL from gross', () => {
    const cost = calculateEmployeeCost(employeeInput)

    expect(cost.grossSalary).toBe(87000 / (1 - 13 / 100))
    expect(cost.ndfl).toBe(cost.grossSalary - 87000)
    expect(cost.grossSalary).toBe(cost.netSalary + cost.ndfl)
  })

  it('adds insurance, DMS, and other costs on top of gross salary', () => {
    const cost = calculateEmployeeCost(employeeInput)

    expect(cost.insurance).toBe(cost.grossSalary * 0.3)
    expect(cost.fullEmployeeCost).toBe(
      cost.grossSalary + cost.insurance + 5000 + 2000,
    )
    expect(cost.fullEmployeeCost).not.toBe(
      cost.netSalary + cost.insurance + 5000 + 2000,
    )
  })
})

describe('model cost and headcount', () => {
  it('uses different 5/2 and 6/1 annual headcount values', () => {
    const staffing = evaluateStaffingCalculator({
      usefulHoursPerDay: staffingCalculatorDefaults.usefulHoursPerDay,
      usefulHoursPerShift: staffingCalculatorDefaults.usefulHoursPerShift,
      sickCalendarDaysPerYear: staffingCalculatorDefaults.sickCalendarDaysPerYear,
      departmentDaysPerWeek: staffingCalculatorDefaults.departmentDaysPerWeek,
      shiftsPerEmployeePerWeek: staffingCalculatorDefaults.shiftsPerEmployeePerWeek,
    })
    const employee = calculateEmployeeCost(employeeInput)
    const fiveTwo = calculateModelCost(
      staffing.fiveTwo.annualHeadcount,
      employee.fullEmployeeCost,
      40000,
    )
    const sixOne = calculateModelCost(
      staffing.sixOne.annualHeadcount,
      employee.fullEmployeeCost,
      40000,
    )

    expect(staffing.fiveTwo.annualHeadcount).toBe(11)
    expect(staffing.sixOne.annualHeadcount).toBe(10)
    expect(fiveTwo.monthlyCost).toBe(11 * employee.fullEmployeeCost + 40000)
    expect(sixOne.monthlyCost).toBe(10 * employee.fullEmployeeCost + 40000)
    expect(fiveTwo.annualCost).toBe(fiveTwo.monthlyCost * 12)
    expect(sixOne.annualCost).toBe(sixOne.monthlyCost * 12)
    expect(fiveTwo.monthlyCost).not.toBe(sixOne.monthlyCost)
  })

  it('recalculates model cost when headcount changes', () => {
    const employee = calculateEmployeeCost(employeeInput)
    const before = calculateModelCost(11, employee.fullEmployeeCost, 40000)
    const after = calculateModelCost(12, employee.fullEmployeeCost, 40000)

    expect(after.monthlyCost).toBe(before.monthlyCost + employee.fullEmployeeCost)
    expect(after.annualCost).toBe(after.monthlyCost * 12)
  })
})

describe('outsourcing comparison and budget', () => {
  it('compares own-team cost with outsourcing only from entered values', () => {
    const comparison = compareWithOutsourcing(1500000, 1800000)

    expect(comparison.monthlyDifference).toBe(-300000)
    expect(comparison.annualDifference).toBe(-3600000)
    expect(comparison.changePercent).toBe(((1500000 - 1800000) / 1800000) * 100)
    expect(comparison.outcome).toBe('savings')
    expect(compareWithOutsourcing(2000000, 1800000).outcome).toBe('increase')
  })

  it('checks monthly budget fit', () => {
    expect(fitsMonthlyBudget(1500000, 1600000)).toBe(true)
    expect(fitsMonthlyBudget(1700000, 1600000)).toBe(false)
  })
})

describe('empty and invalid finance values', () => {
  it('does not treat empty fields as zero', () => {
    const empty = evaluateFinanceInputs(emptyFinanceInputs, defaultStaffing)
    const withoutOutsourcing = evaluateFinanceInputs(
      { ...filledInputs, outsourcingCost: '' },
      defaultStaffing,
    )
    const withoutBudget = evaluateFinanceInputs(
      { ...filledInputs, monthlyBudget: '' },
      defaultStaffing,
    )

    expect(empty.ok).toBe(true)
    if (empty.ok) {
      expect(empty.view.employee).toBeNull()
      expect(empty.view.fiveTwo).toBeNull()
    }

    expect(withoutOutsourcing.ok).toBe(true)
    if (withoutOutsourcing.ok) {
      expect(withoutOutsourcing.view.fiveTwo?.monthlyDifference).toBeUndefined()
      expect(withoutOutsourcing.view.comparisonNote).toMatch(/не указана/)
    }

    expect(withoutBudget.ok).toBe(true)
    if (withoutBudget.ok) {
      expect(withoutBudget.view.fiveTwo?.budgetLabel).toBeUndefined()
      expect(withoutBudget.view.budgetNote).toMatch(/не указан/)
    }
  })

  it('rejects invalid, negative, and 100 percent tax values', () => {
    expect(
      evaluateFinanceInputs({ ...filledInputs, netSalary: 'abc' }, defaultStaffing)
        .ok,
    ).toBe(false)
    expect(
      evaluateFinanceInputs({ ...filledInputs, dmsPerEmployee: '-1' }, defaultStaffing)
        .ok,
    ).toBe(false)
    expect(
      evaluateFinanceInputs(
        { ...filledInputs, personalTaxRate: '100' },
        defaultStaffing,
      ).ok,
    ).toBe(false)
    expect(() =>
      calculateEmployeeCost({ ...employeeInput, personalTaxRatePercent: 100 }),
    ).toThrow(/less than 100/)
    expect(() =>
      calculateEmployeeCost({ ...employeeInput, netSalary: -1 }),
    ).toThrow(/must not be negative/)
  })

  it('recalculates finance results when staffing headcount changes', () => {
    const changedStaffing = evaluateStaffingInputs({
      ...defaultStaffingInputs(),
      usefulHoursPerShift: '8',
    })
    const defaults = evaluateFinanceInputs(filledInputs, defaultStaffing)
    const changed = evaluateFinanceInputs(filledInputs, changedStaffing)

    expect(defaults.ok && changed.ok).toBe(true)
    if (defaults.ok && changed.ok) {
      expect(defaults.view.fiveTwo?.headcount).toBe('11')
      expect(changed.view.fiveTwo?.headcount).toBe('10')
      expect(defaults.view.fiveTwo?.monthlyCost).not.toBe(
        changed.view.fiveTwo?.monthlyCost,
      )
    }
  })
})
