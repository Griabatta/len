import { useMemo, useState, type ReactNode } from 'react'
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
  const evaluation = useMemo(() => evaluateStaffingInputs(inputs), [inputs])

  const value = useMemo<StaffingCalculatorContextValue>(
    () => ({
      inputs,
      evaluation,
      setInput: (field, nextValue) => {
        setInputs((current) => ({ ...current, [field]: nextValue }))
      },
    }),
    [inputs, evaluation],
  )

  return (
    <StaffingCalculatorContext.Provider value={value}>
      {children}
    </StaffingCalculatorContext.Provider>
  )
}
