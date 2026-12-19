export interface AppealFlowMonth {
  month: number
  year: number
  warmContactsPerDay: number
  hotRequestsPerDay: number
}

export type AppealFlow = AppealFlowMonth[]
