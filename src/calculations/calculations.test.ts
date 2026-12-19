import { describe, expect, it } from 'vitest'
import { sourceData } from '../data'
import {
  absoluteChange,
  analyzeFunnel,
  calculateAnnualHeadcount,
  calculateCurrentTeamMetrics,
  calculateFlowDynamics,
  calculateFunnel,
  calculateLaunchWorkload,
  calculateRequiredHeadcount,
  calculateStaffingPlan,
  conversionBetweenStages,
  conversionFromBase,
  hotRequestsAsShareOfWarmContacts,
  relativePercentChange,
  requiredHeadcount,
} from './index'

describe('flow percents', () => {
  it('computes relative percent change without rounding', () => {
    expect(relativePercentChange(127, 92)).toBe(((127 - 92) / 92) * 100)
    expect(absoluteChange(127, 92)).toBe(35)
  })

  it('computes hot requests as a share of warm contacts', () => {
    expect(hotRequestsAsShareOfWarmContacts(9, 92)).toBe((9 / 92) * 100)
  })

  it('builds warm and hot dynamics from source months', () => {
    const dynamics = calculateFlowDynamics(sourceData.appealFlow)

    expect(dynamics.warmContactDynamics).toHaveLength(2)
    expect(dynamics.warmContactDynamics[0]?.relativePercentChange).toBe(
      ((127 - 92) / 92) * 100,
    )
    expect(dynamics.hotRequestDynamics[1]?.absoluteChange).toBe(4)
    expect(dynamics.hotRequestShares[2]?.hotShareOfWarmPercent).toBe((18 / 176) * 100)
  })
})

describe('funnel conversions', () => {
  it('keeps base conversion separate from stage-to-stage conversion', () => {
    const warm = analyzeFunnel(sourceData.funnel.perHundredWarmContacts, 100)
    const order = warm.stages.find((stage) => stage.stage === 'placedOrderOrPaid')
    const paid = warm.stages.find((stage) => stage.stage === 'fullyPaidWithin14Days')

    expect(conversionFromBase(18, 100)).toBe((18 / 100) * 100)
    expect(conversionBetweenStages(18, 64)).toBe((18 / 64) * 100)
    expect(order?.conversionFromBasePercent).toBe((18 / 100) * 100)
    expect(order?.conversionFromPreviousPercent).toBe((18 / 64) * 100)
    expect(paid?.conversionFromBasePercent).toBe((7 / 100) * 100)
    expect(paid?.conversionFromPreviousPercent).toBe((7 / 18) * 100)
    expect(order?.conversionFromBasePercent).not.toBe(
      order?.conversionFromPreviousPercent,
    )
  })

  it('computes losses between adjacent stages for warm and hot funnels', () => {
    const funnel = calculateFunnel(sourceData.funnel)
    const warmLoss = funnel.warm.losses[1]
    const hotPaid = funnel.hot.stages.find(
      (stage) => stage.stage === 'fullyPaidWithin14Days',
    )

    expect(warmLoss?.absoluteLoss).toBe(64 - 18)
    expect(warmLoss?.lossPercentOfPrevious).toBe(((64 - 18) / 64) * 100)
    expect(hotPaid?.conversionFromBasePercent).toBe((43 / 100) * 100)
    expect(hotPaid?.conversionFromPreviousPercent).toBe((43 / 61) * 100)
  })
})

describe('zeros and division by zero', () => {
  it('allows a zero current value when the previous value is positive', () => {
    expect(relativePercentChange(0, 10)).toBe(-100)
    expect(hotRequestsAsShareOfWarmContacts(0, 92)).toBe(0)
  })

  it('rejects division by zero for percents and funnel stages', () => {
    expect(() => relativePercentChange(10, 0)).toThrow(/division by zero/)
    expect(() => hotRequestsAsShareOfWarmContacts(9, 0)).toThrow(/division by zero/)
    expect(() => conversionFromBase(10, 0)).toThrow(/division by zero/)
    expect(() => conversionBetweenStages(5, 0)).toThrow(/division by zero/)
    expect(() =>
      analyzeFunnel(
        {
          startedDialogue: 0,
          placedOrderOrPaid: 0,
          fullyPaidWithin14Days: 0,
        },
        0,
      ),
    ).toThrow(/division by zero/)
  })

  it('rejects a zero staff size and a zero peak window', () => {
    expect(() =>
      calculateCurrentTeamMetrics({
        ...sourceData.currentTeam,
        managersOnContractorStaff: 0,
      }),
    ).toThrow(/greater than zero/)
    expect(() => requiredHeadcount(49, 0)).toThrow(/greater than zero/)
  })
})

describe('invalid negatives', () => {
  it('rejects negative flow, funnel, workload, and staffing inputs', () => {
    expect(() => absoluteChange(-1, 10)).toThrow(/must not be negative/)
    expect(() => relativePercentChange(10, -2)).toThrow(/must not be negative/)
    expect(() => conversionFromBase(-4, 100)).toThrow(/must not be negative/)
    expect(() =>
      calculateLaunchWorkload(
        { ...sourceData.launchMetrics, averageNewContactsPerDay: -420 },
        sourceData.flowDistribution,
      ),
    ).toThrow(/must not be negative/)
    expect(() => calculateAnnualHeadcount(6, -1)).toThrow(/must not be negative/)
    expect(() => requiredHeadcount(-49, 6)).toThrow(/must not be negative/)
    expect(() => calculateRequiredHeadcount('5/2', -48)).toThrow(/must not be negative/)
    expect(() => calculateAnnualHeadcount(0, 7)).toThrow(/greater than zero/)
    expect(() => calculateAnnualHeadcount(8, 7)).toThrow(/must not exceed 7/)
  })
})

describe('headcount rounding', () => {
  it('covers daily shifts before weekly headcount', () => {
    const fiveTwo = calculateRequiredHeadcount('5/2')
    const sixOne = calculateRequiredHeadcount('6/1')

    expect(fiveTwo.employeesNeededPerDay).toBe(Math.ceil(48 / 7))
    expect(fiveTwo.shiftsNeededPerWeek).toBe(7 * 7)
    expect(requiredHeadcount(49, 5)).toBe(10)
    expect(requiredHeadcount(49, 6)).toBe(9)
    expect(fiveTwo.requiredHeadcount).toBe(10)
    expect(sixOne.requiredHeadcount).toBe(9)
  })

  it('uses staffing assumptions from source data', () => {
    const plan = calculateStaffingPlan(sourceData.staffingAssumptions)
    expect(plan.employeesNeededPerDay).toBe(7)
    expect(plan.shiftsNeededPerWeek).toBe(49)
    expect(plan.fiveTwo.shiftsPerEmployeePerWeek).toBe(5)
    expect(plan.sixOne.shiftsPerEmployeePerWeek).toBe(6)
  })
})

describe('annual headcount and sick days', () => {
  it('matches the control results for sick-day counts', () => {
    expect(calculateAnnualHeadcount(5, 7).requiredHeadcount).toBe(11)
    expect(calculateAnnualHeadcount(6, 7).requiredHeadcount).toBe(10)
    expect(calculateAnnualHeadcount(5, 10).requiredHeadcount).toBe(11)
    expect(calculateAnnualHeadcount(6, 10).requiredHeadcount).toBe(10)
    expect(calculateAnnualHeadcount(5, 14).requiredHeadcount).toBe(12)
    expect(calculateAnnualHeadcount(6, 14).requiredHeadcount).toBe(10)
  })

  it('uses the annual formula without rounding intermediate values', () => {
    const annual = (days: number, sick: number) =>
      Math.ceil((7 * 365) / ((days * (365 - 28 - sick)) / 7))

    expect(calculateAnnualHeadcount(5, 0).requiredHeadcount).toBe(annual(5, 0))
    expect(calculateAnnualHeadcount(6, 0).requiredHeadcount).toBe(annual(6, 0))
    expect(calculateAnnualHeadcount(6, 40).requiredHeadcount).toBe(annual(6, 40))
    expect(calculateAnnualHeadcount(6, 40).requiredHeadcount).toBeGreaterThan(
      calculateAnnualHeadcount(6, 0).requiredHeadcount,
    )
  })

  it('accepts the last valid sick-day boundary and rejects the next value', () => {
    expect(calculateAnnualHeadcount(6, 336).requiredHeadcount).toBe(
      Math.ceil((7 * 365) / ((6 * (365 - 28 - 336)) / 7)),
    )
    expect(() => calculateAnnualHeadcount(6, 337)).toThrow(/greater than zero/)
  })
})

describe('workload and current team', () => {
  it('computes peak-window contacts and hourly averages as an even-distribution approximation', () => {
    const workload = calculateLaunchWorkload(
      sourceData.launchMetrics,
      sourceData.flowDistribution,
    )

    expect(workload.peakWindowHours).toBe(4)
    expect(workload.averageDay.contactsInPeakWindow).toBe((420 * 64) / 100)
    expect(workload.averageDay.averageContactsPerHour).toBe(((420 * 64) / 100) / 4)
    expect(workload.maximumDay.contactsInPeakWindow).toBe((690 * 64) / 100)
    expect(workload.maximumDay.averageContactsPerHour).toBe(((690 * 64) / 100) / 4)
    expect(workload.averageDay.evenDistributionApproximation).toBe(true)
    expect(workload.maximumDay.evenDistributionApproximation).toBe(true)
  })

  it('reports only reliably supported current-team metrics', () => {
    const metrics = calculateCurrentTeamMetrics(sourceData.currentTeam)

    expect(metrics.shareOfStaffOnShiftPercent).toBe((9.2 / 12) * 100)
    expect(metrics.phoneActivityHoursPerDay).toBe(128 / 60)
    expect(metrics).not.toHaveProperty('actualLoad')
    expect(metrics).not.toHaveProperty('teamEfficiency')
    expect(metrics).not.toHaveProperty('productivity')
  })
})
