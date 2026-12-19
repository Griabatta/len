import { useMemo, useState, type ReactNode } from 'react'
import { MAX_MANAGERS_ON_SHIFT, MIN_MANAGERS_ON_SHIFT } from '../calculations'
import { emptyFinanceInputs, type FinanceInputs } from '../data/financeDefaults'
import { sourceData } from '../data'
import type { FunnelKind } from '../selectors/controlsView'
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

function isPeriodMonth(month: number): boolean {
  return sourceData.appealFlow.some((item) => item.month === month)
}

function clampManagersOnShift(value: number): number {
  if (!Number.isFinite(value)) return MIN_MANAGERS_ON_SHIFT
  return Math.min(
    MAX_MANAGERS_ON_SHIFT,
    Math.max(MIN_MANAGERS_ON_SHIFT, Math.round(value)),
  )
}

export function StaffingCalculatorProvider({
  children,
}: {
  children: ReactNode
}) {
  const [inputs, setInputs] = useState<ParsedStaffingInputs>(defaultStaffingInputs)
  const [financeInputs, setFinanceInputs] =
    useState<FinanceInputs>(emptyFinanceInputs)
  const [periodMonth, setPeriodMonthState] = useState(sourceData.period.startMonth)
  const [funnelKind, setFunnelKind] = useState<FunnelKind>('warm')
  const [managersOnShift, setManagersOnShiftState] = useState(7)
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
      periodMonth,
      setPeriodMonth: (month) => {
        if (isPeriodMonth(month)) {
          setPeriodMonthState(month)
        }
      },
      funnelKind,
      setFunnelKind,
      managersOnShift,
      setManagersOnShift: (nextValue) => {
        setManagersOnShiftState(clampManagersOnShift(nextValue))
      },
    }),
    [
      inputs,
      evaluation,
      financeInputs,
      financeEvaluation,
      periodMonth,
      funnelKind,
      managersOnShift,
    ],
  )

  return (
    <StaffingCalculatorContext.Provider value={value}>
      {children}
    </StaffingCalculatorContext.Provider>
  )
}
