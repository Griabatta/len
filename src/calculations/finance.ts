import { assertNonNegative, divide } from './guards'

export interface EmployeeCostInput {
  netSalary: number
  personalTaxRatePercent: number
  insuranceRatePercent: number
  dmsPerEmployee: number
  otherEmployeeCosts: number
}

export interface EmployeeCostBreakdown {
  netSalary: number
  personalTaxRatePercent: number
  insuranceRatePercent: number
  grossSalary: number
  ndfl: number
  insurance: number
  dmsPerEmployee: number
  otherEmployeeCosts: number
  fullEmployeeCost: number
}

export interface ModelCost {
  headcount: number
  fullEmployeeCost: number
  fixedTeamCosts: number
  monthlyCost: number
  annualCost: number
}

export interface OutsourcingComparison {
  monthlyDifference: number
  annualDifference: number
  changePercent: number | null
  outcome: 'savings' | 'increase' | 'equal'
}

export function calculateEmployeeCost(
  input: EmployeeCostInput,
): EmployeeCostBreakdown {
  assertNonNegative(input.netSalary, 'netSalary')
  assertNonNegative(input.personalTaxRatePercent, 'personalTaxRatePercent')
  assertNonNegative(input.insuranceRatePercent, 'insuranceRatePercent')
  assertNonNegative(input.dmsPerEmployee, 'dmsPerEmployee')
  assertNonNegative(input.otherEmployeeCosts, 'otherEmployeeCosts')

  if (input.personalTaxRatePercent >= 100) {
    throw new RangeError('personalTaxRatePercent must be less than 100')
  }

  const grossSalary = divide(
    input.netSalary,
    1 - input.personalTaxRatePercent / 100,
    'gross salary',
  )
  const ndfl = grossSalary - input.netSalary
  const insurance = grossSalary * (input.insuranceRatePercent / 100)

  return {
    netSalary: input.netSalary,
    personalTaxRatePercent: input.personalTaxRatePercent,
    insuranceRatePercent: input.insuranceRatePercent,
    grossSalary,
    ndfl,
    insurance,
    dmsPerEmployee: input.dmsPerEmployee,
    otherEmployeeCosts: input.otherEmployeeCosts,
    fullEmployeeCost:
      grossSalary + insurance + input.dmsPerEmployee + input.otherEmployeeCosts,
  }
}

export function calculateModelCost(
  headcount: number,
  fullEmployeeCost: number,
  fixedTeamCosts: number,
): ModelCost {
  assertNonNegative(headcount, 'headcount')
  assertNonNegative(fullEmployeeCost, 'fullEmployeeCost')
  assertNonNegative(fixedTeamCosts, 'fixedTeamCosts')

  const monthlyCost = headcount * fullEmployeeCost + fixedTeamCosts

  return {
    headcount,
    fullEmployeeCost,
    fixedTeamCosts,
    monthlyCost,
    annualCost: monthlyCost * 12,
  }
}

export function compareWithOutsourcing(
  ownMonthlyCost: number,
  outsourcingMonthlyCost: number,
): OutsourcingComparison {
  assertNonNegative(ownMonthlyCost, 'ownMonthlyCost')
  assertNonNegative(outsourcingMonthlyCost, 'outsourcingMonthlyCost')

  const monthlyDifference = ownMonthlyCost - outsourcingMonthlyCost
  const annualDifference = monthlyDifference * 12
  const changePercent =
    outsourcingMonthlyCost === 0
      ? null
      : ((ownMonthlyCost - outsourcingMonthlyCost) / outsourcingMonthlyCost) *
        100

  return {
    monthlyDifference,
    annualDifference,
    changePercent,
    outcome:
      monthlyDifference < 0
        ? 'savings'
        : monthlyDifference > 0
          ? 'increase'
          : 'equal',
  }
}

export function fitsMonthlyBudget(
  monthlyCost: number,
  monthlyBudget: number,
): boolean {
  assertNonNegative(monthlyCost, 'monthlyCost')
  assertNonNegative(monthlyBudget, 'monthlyBudget')
  return monthlyCost <= monthlyBudget
}
