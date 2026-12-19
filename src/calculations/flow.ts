import type { AppealFlow, AppealFlowMonth } from '../types/appealFlow'
import { assertNonNegative, divide, percentOf } from './guards'

export interface FlowChange {
  fromMonth: number
  fromYear: number
  toMonth: number
  toYear: number
  previous: number
  current: number
  absoluteChange: number
  relativePercentChange: number
}

export interface HotRequestShare {
  month: number
  year: number
  warmContactsPerDay: number
  hotRequestsPerDay: number
  hotShareOfWarmPercent: number
}

export interface FlowDynamics {
  warmContactDynamics: FlowChange[]
  hotRequestDynamics: FlowChange[]
  hotRequestShares: HotRequestShare[]
}

function assertFlowValue(value: number, name: string): void {
  assertNonNegative(value, name)
}

export function absoluteChange(current: number, previous: number): number {
  assertFlowValue(current, 'current')
  assertFlowValue(previous, 'previous')
  return current - previous
}

export function relativePercentChange(current: number, previous: number): number {
  assertFlowValue(current, 'current')
  assertFlowValue(previous, 'previous')
  return percentOf(current - previous, previous, 'relative percent change')
}

export function hotRequestsAsShareOfWarmContacts(
  hotRequests: number,
  warmContacts: number,
): number {
  assertFlowValue(hotRequests, 'hotRequests')
  assertFlowValue(warmContacts, 'warmContacts')
  return percentOf(hotRequests, warmContacts, 'hot requests share of warm contacts')
}

export function warmContactsPerHotRequest(
  warmContacts: number,
  hotRequests: number,
): number {
  assertFlowValue(warmContacts, 'warmContacts')
  assertFlowValue(hotRequests, 'hotRequests')
  return divide(warmContacts, hotRequests, 'warm contacts per hot request')
}

function monthChanges(
  flow: AppealFlow,
  readValue: (month: AppealFlowMonth) => number,
  label: string,
): FlowChange[] {
  if (flow.length < 2) {
    throw new RangeError(`${label} needs at least two months`)
  }

  const changes: FlowChange[] = []

  for (let index = 1; index < flow.length; index += 1) {
    const previousMonth = flow[index - 1]
    const currentMonth = flow[index]
    const previous = readValue(previousMonth)
    const current = readValue(currentMonth)

    changes.push({
      fromMonth: previousMonth.month,
      fromYear: previousMonth.year,
      toMonth: currentMonth.month,
      toYear: currentMonth.year,
      previous,
      current,
      absoluteChange: absoluteChange(current, previous),
      relativePercentChange: relativePercentChange(current, previous),
    })
  }

  return changes
}

export function warmContactDynamics(flow: AppealFlow): FlowChange[] {
  return monthChanges(flow, (month) => month.warmContactsPerDay, 'warm contact dynamics')
}

export function hotRequestDynamics(flow: AppealFlow): FlowChange[] {
  return monthChanges(flow, (month) => month.hotRequestsPerDay, 'hot request dynamics')
}

export function hotRequestShares(flow: AppealFlow): HotRequestShare[] {
  return flow.map((month) => ({
    month: month.month,
    year: month.year,
    warmContactsPerDay: month.warmContactsPerDay,
    hotRequestsPerDay: month.hotRequestsPerDay,
    hotShareOfWarmPercent: hotRequestsAsShareOfWarmContacts(
      month.hotRequestsPerDay,
      month.warmContactsPerDay,
    ),
  }))
}

export function calculateFlowDynamics(flow: AppealFlow): FlowDynamics {
  return {
    warmContactDynamics: warmContactDynamics(flow),
    hotRequestDynamics: hotRequestDynamics(flow),
    hotRequestShares: hotRequestShares(flow),
  }
}
