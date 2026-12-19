import type { AppealFlow } from './appealFlow'
import type { CurrentTeam } from './currentTeam'
import type { FlowDistribution } from './flowDistribution'
import type { Funnel } from './funnel'
import type { LaunchMetrics } from './launchMetrics'
import type { Period } from './period'
import type { ProcessingSpeed } from './processingSpeed'
import type { StaffingAssumptions } from './staffingAssumptions'

export interface SourceData {
  period: Period
  appealFlow: AppealFlow
  launchMetrics: LaunchMetrics
  flowDistribution: FlowDistribution
  currentTeam: CurrentTeam
  processingSpeed: ProcessingSpeed
  funnel: Funnel
  staffingAssumptions: StaffingAssumptions
}
