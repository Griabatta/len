export interface FunnelStepCounts {
  startedDialogue: number
  placedOrderOrPaid: number
  fullyPaidWithin14Days: number
}

export interface Funnel {
  perHundredWarmContacts: FunnelStepCounts
  perHundredHotRequests: FunnelStepCounts
}
