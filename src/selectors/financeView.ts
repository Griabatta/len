import {
  calculateEmployeeCost,
  calculateModelCost,
  compareWithOutsourcing,
  fitsMonthlyBudget,
  type EmployeeCostBreakdown,
  type ModelCost,
  type OutsourcingComparison,
} from '../calculations'
import type { FinanceInputs } from '../data/financeDefaults'
import { formatMoney, formatNumber, formatPercent, formatSignedMoney } from './format'
import { parseStaffingNumber } from './staffingView'
import type { StaffingEvaluation } from './staffingView'

export interface FinanceEmployeeView {
  netSalary: string
  grossSalary: string
  ndfl: string
  insurance: string
  dmsPerEmployee: string
  otherEmployeeCosts: string
  fullEmployeeCost: string
}

export interface FinanceModelView {
  title: string
  headcount: string
  monthlyCost: string
  annualCost: string
  monthlyDifference?: string
  annualDifference?: string
  changeLabel?: string
  budgetLabel?: string
}

export interface FinanceView {
  employee: FinanceEmployeeView | null
  employeePending: string | null
  fiveTwo: FinanceModelView | null
  sixOne: FinanceModelView | null
  outsourcing: FinanceModelView | null
  modelsPending: string | null
  comparisonNote: string | null
  budgetNote: string | null
}

export type FinanceEvaluation =
  | { ok: true; view: FinanceView }
  | { ok: false; error: string }

function parseOptional(value: string): number | null | 'invalid' {
  if (value.trim() === '') {
    return null
  }
  const parsed = parseStaffingNumber(value)
  return parsed === null ? 'invalid' : parsed
}

function employeeView(cost: EmployeeCostBreakdown): FinanceEmployeeView {
  return {
    netSalary: formatMoney(cost.netSalary),
    grossSalary: formatMoney(cost.grossSalary),
    ndfl: formatMoney(cost.ndfl),
    insurance: formatMoney(cost.insurance),
    dmsPerEmployee: formatMoney(cost.dmsPerEmployee),
    otherEmployeeCosts: formatMoney(cost.otherEmployeeCosts),
    fullEmployeeCost: formatMoney(cost.fullEmployeeCost),
  }
}

function comparisonFields(
  comparison: OutsourcingComparison,
): Pick<FinanceModelView, 'monthlyDifference' | 'annualDifference' | 'changeLabel'> {
  const changeLabel =
    comparison.outcome === 'equal'
      ? 'Стоимость совпадает с аутсорсингом'
      : comparison.changePercent === null
        ? comparison.outcome === 'savings'
          ? 'Экономия относительно аутсорсинга'
          : 'Рост затрат относительно аутсорсинга'
        : comparison.outcome === 'savings'
          ? `Экономия ${formatPercent(Math.abs(comparison.changePercent))}`
          : `Рост затрат ${formatPercent(Math.abs(comparison.changePercent))}`

  return {
    monthlyDifference: formatSignedMoney(comparison.monthlyDifference),
    annualDifference: formatSignedMoney(comparison.annualDifference),
    changeLabel,
  }
}

function modelView(
  title: string,
  cost: ModelCost,
  comparison: OutsourcingComparison | null,
  budget: number | null,
): FinanceModelView {
  return {
    title,
    headcount: formatNumber(cost.headcount),
    monthlyCost: formatMoney(cost.monthlyCost),
    annualCost: formatMoney(cost.annualCost),
    ...(comparison ? comparisonFields(comparison) : {}),
    ...(budget === null
      ? {}
      : {
          budgetLabel: fitsMonthlyBudget(cost.monthlyCost, budget)
            ? 'Укладывается в бюджет'
            : 'Не укладывается в бюджет',
        }),
  }
}

export function evaluateFinanceInputs(
  inputs: FinanceInputs,
  staffing: StaffingEvaluation,
): FinanceEvaluation {
  const parsed = {
    netSalary: parseOptional(inputs.netSalary),
    personalTaxRate: parseOptional(inputs.personalTaxRate),
    insuranceRate: parseOptional(inputs.insuranceRate),
    dmsPerEmployee: parseOptional(inputs.dmsPerEmployee),
    otherEmployeeCosts: parseOptional(inputs.otherEmployeeCosts),
    fixedTeamCosts: parseOptional(inputs.fixedTeamCosts),
    outsourcingCost: parseOptional(inputs.outsourcingCost),
    monthlyBudget: parseOptional(inputs.monthlyBudget),
  }

  if (Object.values(parsed).includes('invalid')) {
    return { ok: false, error: 'Введите числовые финансовые параметры.' }
  }

  const employeeFields = [
    parsed.netSalary,
    parsed.personalTaxRate,
    parsed.insuranceRate,
    parsed.dmsPerEmployee,
    parsed.otherEmployeeCosts,
  ]
  const employeeReady = employeeFields.every((value) => value !== null)

  let employee: EmployeeCostBreakdown | null = null
  if (employeeReady) {
    try {
      employee = calculateEmployeeCost({
        netSalary: parsed.netSalary as number,
        personalTaxRatePercent: parsed.personalTaxRate as number,
        insuranceRatePercent: parsed.insuranceRate as number,
        dmsPerEmployee: parsed.dmsPerEmployee as number,
        otherEmployeeCosts: parsed.otherEmployeeCosts as number,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      if (message.includes('less than 100')) {
        return { ok: false, error: 'Ставка НДФЛ должна быть меньше 100%.' }
      }
      if (message.includes('must not be negative')) {
        return {
          ok: false,
          error: 'Финансовые параметры не могут быть отрицательными.',
        }
      }
      return { ok: false, error: 'Финансовые параметры заданы некорректно.' }
    }
  }

  const view: FinanceView = {
    employee: employee ? employeeView(employee) : null,
    employeePending: employee
      ? null
      : 'Заполните зарплату на руки, НДФЛ, страховые взносы, ДМС и прочие расходы на сотрудника.',
    fiveTwo: null,
    sixOne: null,
    outsourcing: null,
    modelsPending: null,
    comparisonNote: null,
    budgetNote: null,
  }

  if (!employee) {
    return { ok: true, view }
  }

  if (!staffing.ok) {
    view.modelsPending =
      'Сначала исправьте параметры численности, чтобы взять годовую численность из раздела 04.'
    return { ok: true, view }
  }

  if (parsed.fixedTeamCosts === null) {
    view.modelsPending =
      'Заполните постоянные расходы команды, чтобы рассчитать стоимость моделей.'
    return { ok: true, view }
  }

  try {
    const fiveTwoCost = calculateModelCost(
      staffing.result.fiveTwo.annualHeadcount,
      employee.fullEmployeeCost,
      parsed.fixedTeamCosts as number,
    )
    const sixOneCost = calculateModelCost(
      staffing.result.sixOne.annualHeadcount,
      employee.fullEmployeeCost,
      parsed.fixedTeamCosts as number,
    )
    const outsourcingMonthly =
      parsed.outsourcingCost === null ? null : (parsed.outsourcingCost as number)
    const budget =
      parsed.monthlyBudget === null ? null : (parsed.monthlyBudget as number)

    if (parsed.fixedTeamCosts !== null && (parsed.fixedTeamCosts as number) < 0) {
      throw new RangeError('fixedTeamCosts must not be negative')
    }
    if (outsourcingMonthly !== null && outsourcingMonthly < 0) {
      throw new RangeError('outsourcingCost must not be negative')
    }
    if (budget !== null && budget < 0) {
      throw new RangeError('monthlyBudget must not be negative')
    }

    const fiveTwoComparison =
      outsourcingMonthly === null
        ? null
        : compareWithOutsourcing(fiveTwoCost.monthlyCost, outsourcingMonthly)
    const sixOneComparison =
      outsourcingMonthly === null
        ? null
        : compareWithOutsourcing(sixOneCost.monthlyCost, outsourcingMonthly)

    view.fiveTwo = modelView(
      'Своя команда 5/2',
      fiveTwoCost,
      fiveTwoComparison,
      budget,
    )
    view.sixOne = modelView(
      'Своя команда 6/1',
      sixOneCost,
      sixOneComparison,
      budget,
    )

    if (outsourcingMonthly === null) {
      view.comparisonNote =
        'Стоимость аутсорсинга не указана, поэтому экономия не рассчитывается.'
    } else {
      view.outsourcing = {
        title: 'Текущий аутсорсинг',
        headcount: '—',
        monthlyCost: formatMoney(outsourcingMonthly),
        annualCost: formatMoney(outsourcingMonthly * 12),
        ...(budget === null
          ? {}
          : {
              budgetLabel: fitsMonthlyBudget(outsourcingMonthly, budget)
                ? 'Укладывается в бюджет'
                : 'Не укладывается в бюджет',
            }),
      }
    }

    if (budget === null) {
      view.budgetNote =
        'Бюджет не указан, поэтому соответствие бюджету не проверяется.'
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    if (message.includes('must not be negative')) {
      return {
        ok: false,
        error: 'Финансовые параметры не могут быть отрицательными.',
      }
    }
    return { ok: false, error: 'Финансовые параметры заданы некорректно.' }
  }

  return { ok: true, view }
}
