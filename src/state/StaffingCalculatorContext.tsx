import { useMemo, useState, type ReactNode } from 'react'
import { emptyFinanceInputs, type FinanceInputs } from '../data/financeDefaults'
import { evaluateFinanceInputs } from '../selectors/financeView'
import {
  defaultStaffingInputs,
  evaluateStaffingInputs,
  type ParsedStaffingInputs,
} from '../selectors/staffingView'
import {
  StaffingCalculatorContext,
  type StaffingCalculatorContextValue,
} from './staffingCalculatorStore'

export function StaffingCalculatorProvider({
  children,
}: {
  children: ReactNode
}) {
  const [inputs, setInputs] = useState<ParsedStaffingInputs>(defaultStaffingInputs)
  const [financeInputs, setFinanceInputs] =
    useState<FinanceInputs>(emptyFinanceInputs)
  const evaluation = useMemo(() => evaluateStaffingInputs(inputs), [inputs])
  const financeEvaluation = useMemo(
    () => evaluateFinanceInputs(financeInputs, evaluation),
    [financeInputs, evaluation],
  )

  const value = useMemo<StaffingCalculatorContextValue>(
    () => ({
      inputs,
      evaluation,
      setInput: (field, nextValue) => {
        setInputs((current) => ({ ...current, [field]: nextValue }))
      },
      financeInputs,
      financeEvaluation,
      setFinanceInput: (field, nextValue) => {
        setFinanceInputs((current) => ({ ...current, [field]: nextValue }))
      },
    }),
    [inputs, evaluation, financeInputs, financeEvaluation],
  )

  return (
    <StaffingCalculatorContext.Provider value={value}>
      {children}
    </StaffingCalculatorContext.Provider>
  )
}
