import type { Funnel, FunnelStepCounts } from '../types/funnel'
import { assertNonNegative, percentOf } from './guards'

export type FunnelStageId =
  | 'initialBase'
  | 'startedDialogue'
  | 'placedOrderOrPaid'
  | 'fullyPaidWithin14Days'

export interface FunnelStageConversion {
  stage: FunnelStageId
  count: number
  conversionFromBasePercent: number
  conversionFromPreviousPercent: number | null
}

export interface FunnelStageLoss {
  fromStage: FunnelStageId
  toStage: FunnelStageId
  absoluteLoss: number
  lossPercentOfPrevious: number
}

export interface FunnelAnalysis {
  initialBase: number
  stages: FunnelStageConversion[]
  losses: FunnelStageLoss[]
}

export interface FunnelResults {
  warm: FunnelAnalysis
  hot: FunnelAnalysis
}

const STAGE_ORDER: FunnelStageId[] = [
  'initialBase',
  'startedDialogue',
  'placedOrderOrPaid',
  'fullyPaidWithin14Days',
]

function stageCount(
  stage: FunnelStageId,
  initialBase: number,
  steps: FunnelStepCounts,
): number {
  if (stage === 'initialBase') return initialBase
  return steps[stage]
}

export function conversionFromBase(
  stageCountValue: number,
  initialBase: number,
): number {
  assertNonNegative(stageCountValue, 'stageCount')
  assertNonNegative(initialBase, 'initialBase')
  return percentOf(stageCountValue, initialBase, 'conversion from base')
}

export function conversionBetweenStages(
  currentCount: number,
  previousCount: number,
): number {
  assertNonNegative(currentCount, 'currentCount')
  assertNonNegative(previousCount, 'previousCount')
  return percentOf(currentCount, previousCount, 'conversion between stages')
}

export function absoluteLoss(previousCount: number, currentCount: number): number {
  assertNonNegative(previousCount, 'previousCount')
  assertNonNegative(currentCount, 'currentCount')
  return previousCount - currentCount
}

export function analyzeFunnel(
  steps: FunnelStepCounts,
  initialBase: number,
): FunnelAnalysis {
  assertNonNegative(initialBase, 'initialBase')
  assertNonNegative(steps.startedDialogue, 'startedDialogue')
  assertNonNegative(steps.placedOrderOrPaid, 'placedOrderOrPaid')
  assertNonNegative(steps.fullyPaidWithin14Days, 'fullyPaidWithin14Days')

  const stages: FunnelStageConversion[] = STAGE_ORDER.map((stage, index) => {
    const count = stageCount(stage, initialBase, steps)
    const previousStage = index === 0 ? null : STAGE_ORDER[index - 1]
    const previousCount =
      previousStage === null ? null : stageCount(previousStage, initialBase, steps)

    return {
      stage,
      count,
      conversionFromBasePercent: conversionFromBase(count, initialBase),
      conversionFromPreviousPercent:
        previousCount === null
          ? null
          : conversionBetweenStages(count, previousCount),
    }
  })

  const losses: FunnelStageLoss[] = []

  for (let index = 1; index < STAGE_ORDER.length; index += 1) {
    const fromStage = STAGE_ORDER[index - 1]
    const toStage = STAGE_ORDER[index]
    const previousCount = stageCount(fromStage, initialBase, steps)
    const currentCount = stageCount(toStage, initialBase, steps)

    losses.push({
      fromStage,
      toStage,
      absoluteLoss: absoluteLoss(previousCount, currentCount),
      lossPercentOfPrevious: conversionBetweenStages(
        previousCount - currentCount,
        previousCount,
      ),
    })
  }

  return {
    initialBase,
    stages,
    losses,
  }
}

export function calculateFunnel(funnel: Funnel, initialBase = 100): FunnelResults {
  return {
    warm: analyzeFunnel(funnel.perHundredWarmContacts, initialBase),
    hot: analyzeFunnel(funnel.perHundredHotRequests, initialBase),
  }
}
