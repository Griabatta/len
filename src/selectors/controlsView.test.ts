import { describe, expect, it } from 'vitest'
import { sourceData } from '../data'
import {
  buildFunnelView,
  buildPeriodView,
  buildShiftCoverageView,
} from './controlsView'
import { formatNumber, formatPercent } from './format'
import { calculateFunnel } from '../calculations'

describe('period views', () => {
  it('reads June, July, and August 2026 from source data', () => {
    const june = buildPeriodView(6)
    const july = buildPeriodView(7)
    const august = buildPeriodView(8)

    expect(june.label).toBe('июнь 2026')
    expect(june.warmContacts).toBe(formatNumber(sourceData.appealFlow[0]!.warmContactsPerDay))
    expect(june.hotRequests).toBe(formatNumber(9))
    expect(july.warmContacts).toBe(formatNumber(127))
    expect(july.hotRequests).toBe(formatNumber(14))
    expect(august.warmContacts).toBe(formatNumber(176))
    expect(august.hotRequests).toBe(formatNumber(18))
    expect(june.hotShare).toBe(formatPercent((9 / 92) * 100))
    expect(july.hotShare).toBe(formatPercent((14 / 127) * 100))
    expect(august.hotShare).toBe(formatPercent((18 / 176) * 100))
  })
})

describe('funnel views', () => {
  it('uses existing funnel calculations for warm and hot switches', () => {
    const funnel = calculateFunnel(sourceData.funnel)
    const warm = buildFunnelView('warm')
    const hot = buildFunnelView('hot')

    expect(warm.stages.map((stage) => stage.count)).toEqual(
      funnel.warm.stages.map((stage) => formatNumber(stage.count)),
    )
    expect(hot.stages.map((stage) => stage.count)).toEqual(
      funnel.hot.stages.map((stage) => formatNumber(stage.count)),
    )
    expect(warm.stages[1]?.conversionFromPrevious).toBe(
      formatPercent(funnel.warm.stages[1]!.conversionFromPreviousPercent!),
    )
    expect(hot.stages[2]?.loss).toContain(
      formatNumber(funnel.hot.losses[1]!.absoluteLoss),
    )
    expect(warm.stages[0]?.count).toBe('100')
    expect(warm.stages[3]?.count).toBe('7')
    expect(hot.stages[3]?.count).toBe('43')
  })
})

describe('shift coverage views', () => {
  it('recalculates load, capacity, difference, and status for min, boundary, and max', () => {
    const min = buildShiftCoverageView(1)
    const boundary = buildShiftCoverageView(7)
    const max = buildShiftCoverageView(12)

    expect(min.loadPerManager).toBe(formatNumber(48 / 1))
    expect(min.shiftCapacity).toBe(formatNumber(7))
    expect(min.difference).toBe('−41')
    expect(min.status).toBe('Дефицит покрытия')

    expect(boundary.loadPerManager).toBe(formatNumber(48 / 7))
    expect(boundary.shiftCapacity).toBe(formatNumber(49))
    expect(boundary.difference).toBe('+1')
    expect(boundary.status).toBe('Минимально достаточное покрытие')

    expect(max.loadPerManager).toBe(formatNumber(48 / 12))
    expect(max.shiftCapacity).toBe(formatNumber(84))
    expect(max.difference).toBe('+36')
    expect(max.status).toBe('Резерв мощности')
    expect(boundary.sourceAverage).toBe(formatNumber(9.2))
    expect(sourceData.currentTeam.averageManagersPerShift).toBe(9.2)
  })
})
