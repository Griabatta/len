import { createContext, useContext } from 'react'
import type { FinanceInputs } from '../data/financeDefaults'
import type { FinanceEvaluation } from '../selectors/financeView'
import type {
  ParsedStaffingInputs,
  StaffingEvaluation,
} from '../selectors/staffingView'

export interface StaffingCalculatorContextValue {
  inputs: ParsedStaffingInputs
  evaluation: StaffingEvaluation
  setInput: (field: keyof ParsedStaffingInputs, value: string) => void
  financeInputs: FinanceInputs
  financeEvaluation: FinanceEvaluation
  setFinanceInput: (field: keyof FinanceInputs, value: string) => void
}

export const StaffingCalculatorContext =
  createContext<StaffingCalculatorContextValue | null>(null)

export function useStaffingCalculator(): StaffingCalculatorContextValue {
  const value = useContext(StaffingCalculatorContext)
  if (!value) {
    throw new Error('StaffingCalculatorProvider is required')
  }
  return value
}
