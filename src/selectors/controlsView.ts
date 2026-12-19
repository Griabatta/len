import {
  calculateFunnel,
  calculateShiftCoverage,
  hotRequestsAsShareOfWarmContacts,
  type FunnelStageId,
  type ShiftCoverageStatus,
} from '../calculations'
import { sourceData } from '../data'
import { formatNumber, formatPercent, formatSignedNumber, monthName } from './format'

export type FunnelKind = 'warm' | 'hot'

export interface PeriodView {
  month: number
  year: number
  label: string
  warmContacts: string
  hotRequests: string
  hotShare: string
}

export interface FunnelStageView {
  id: FunnelStageId
  label: string
  count: string
  conversionFromBase: string
  conversionFromPrevious: string
  loss: string
  widthPercent: number
}

export interface FunnelView {
  kind: FunnelKind
  title: string
  stages: FunnelStageView[]
}

export interface ShiftCoverageView {
  managersOnShift: string
  loadPerManager: string
  shiftCapacity: string
  difference: string
  status: string
  sourceAverage: string
  contractorStaff: string
  usefulHoursPerDay: string
  usefulHoursPerShift: string
}

const STAGE_LABELS: Record<FunnelStageId, string> = {
  initialBase: 'База',
  startedDialogue: 'Начали диалог',
  placedOrderOrPaid: 'Заказ или оплата',
  fullyPaidWithin14Days: 'Полная оплата за 14 дней',
}

const STATUS_LABELS: Record<ShiftCoverageStatus, string> = {
  deficit: 'Дефицит покрытия',
  minimum: 'Минимально достаточное покрытие',
  reserve: 'Резерв мощности',
}

export function getPeriodMonth(month: number) {
  const period = sourceData.appealFlow.find((item) => item.month === month)
  if (!period) {
    throw new RangeError(`Unknown period month: ${month}`)
  }
  return period
}

export function buildPeriodView(month: number): PeriodView {
  const period = getPeriodMonth(month)
  return {
    month: period.month,
    year: period.year,
    label: `${monthName(period.month).toLowerCase()} ${period.year}`,
    warmContacts: formatNumber(period.warmContactsPerDay),
    hotRequests: formatNumber(period.hotRequestsPerDay),
    hotShare: formatPercent(
      hotRequestsAsShareOfWarmContacts(
        period.hotRequestsPerDay,
        period.warmContactsPerDay,
      ),
    ),
  }
}

export function buildFunnelView(kind: FunnelKind): FunnelView {
  const funnel = calculateFunnel(sourceData.funnel)
  const analysis = kind === 'warm' ? funnel.warm : funnel.hot
  const maxCount = Math.max(...analysis.stages.map((stage) => stage.count), 1)

  return {
    kind,
    title: kind === 'warm' ? 'Тёплые контакты' : 'Горячие заявки',
    stages: analysis.stages.map((stage, index) => {
      const loss = analysis.losses[index - 1]
      return {
        id: stage.stage,
        label: STAGE_LABELS[stage.stage],
        count: formatNumber(stage.count),
        conversionFromBase: formatPercent(stage.conversionFromBasePercent),
        conversionFromPrevious:
          stage.conversionFromPreviousPercent === null
            ? '—'
            : formatPercent(stage.conversionFromPreviousPercent),
        loss: loss
          ? `${formatNumber(loss.absoluteLoss)} / ${formatPercent(loss.lossPercentOfPrevious)}`
          : '—',
        widthPercent: (stage.count / maxCount) * 100,
      }
    }),
  }
}

export function buildShiftCoverageView(managersOnShift: number): ShiftCoverageView {
  const coverage = calculateShiftCoverage(managersOnShift)
  return {
    managersOnShift: formatNumber(coverage.managersOnShift),
    loadPerManager: formatNumber(coverage.loadPerManager),
    shiftCapacity: formatNumber(coverage.shiftCapacity),
    difference: formatSignedNumber(coverage.difference),
    status: STATUS_LABELS[coverage.status],
    sourceAverage: formatNumber(
      sourceData.currentTeam.averageManagersPerShift,
    ),
    contractorStaff: formatNumber(
      sourceData.currentTeam.managersOnContractorStaff,
    ),
    usefulHoursPerDay: formatNumber(
      sourceData.staffingAssumptions.usefulWorkHoursRequiredPerDay,
    ),
    usefulHoursPerShift: formatNumber(
      sourceData.staffingAssumptions.usefulHoursPerManagerShift,
    ),
  }
}
