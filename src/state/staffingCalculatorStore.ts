import { createContext, useContext } from 'react'
import type {
  ParsedStaffingInputs,
  StaffingEvaluation,
} from '../selectors/staffingView'

export interface StaffingCalculatorContextValue {
  inputs: ParsedStaffingInputs
  evaluation: StaffingEvaluation
  setInput: (field: keyof ParsedStaffingInputs, value: string) => void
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
