import { describe, expect, it } from 'vitest'
import { emptyFinanceInputs } from '../data/financeDefaults'
import { evaluateFinanceInputs } from './financeView'
import { buildRecommendationView } from './recommendationView'
import {
  defaultStaffingInputs,
  evaluateStaffingInputs,
} from './staffingView'

describe('management recommendation', () => {
  it('uses live staffing values and does not conclude savings without finance', () => {
    const staffing = evaluateStaffingInputs(defaultStaffingInputs())
    const finance = evaluateFinanceInputs(emptyFinanceInputs, staffing)
    const view = buildRecommendationView(staffing, finance)
    const text = [
      view.decision,
      ...view.resourceNeed,
      ...view.comparison,
      ...view.recommendation,
    ].join(' ')

    expect(text).toContain('ежедневное покрытие — 7')
    expect(text).toContain('10 человек на графике 5/2')
    expect(text).toContain('9 человек на графике 6/1')
    expect(text).toContain('11 человек на 5/2')
    expect(text).toContain('10 человек на 6/1')
    expect(text).toContain('не доказывают более высокую эффективность')
    expect(text).toContain('экономия не делается')
    expect(text).toContain('недостаточно для окончательного решения')
    expect(text).toContain('пилот')
    expect(text).not.toContain('своя команда эффективнее')
  })

  it('recalculates resource need after staffing parameters change', () => {
    const staffing = evaluateStaffingInputs({
      ...defaultStaffingInputs(),
      usefulHoursPerShift: '8',
    })
    const finance = evaluateFinanceInputs(emptyFinanceInputs, staffing)
    const view = buildRecommendationView(staffing, finance)
    const text = view.resourceNeed.join(' ')

    expect(text).toContain('ежедневное покрытие — 6')
    expect(text).toContain('9 человек на графике 5/2')
    expect(text).toContain('7 человек на графике 6/1')
  })
})
