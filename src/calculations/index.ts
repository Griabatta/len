export {
  absoluteChange,
  calculateFlowDynamics,
  hotRequestDynamics,
  hotRequestShares,
  hotRequestsAsShareOfWarmContacts,
  relativePercentChange,
  warmContactDynamics,
  warmContactsPerHotRequest,
} from './flow'
export type { FlowChange, FlowDynamics, HotRequestShare } from './flow'

export {
  absoluteLoss,
  analyzeFunnel,
  calculateFunnel,
  conversionBetweenStages,
  conversionFromBase,
} from './funnel'
export type {
  FunnelAnalysis,
  FunnelResults,
  FunnelStageConversion,
  FunnelStageId,
  FunnelStageLoss,
} from './funnel'

export {
  averageContactsPerHour,
  calculateLaunchWorkload,
  calculatePeakWindowWorkload,
  contactsInPeakWindow,
  peakWindowHours,
} from './workload'
export type { LaunchWorkload, PeakWindowWorkload } from './workload'

export {
  ANNUAL_CALENDAR_DEDUCTION_DAYS,
  DAYS_PER_YEAR,
  DEPARTMENT_DAYS_PER_WEEK,
  FIVE_TWO_USEFUL_HOURS_PER_WEEK,
  SIX_ONE_USEFUL_HOURS_PER_WEEK,
  USEFUL_HOURS_PER_DAY,
  USEFUL_HOURS_PER_SHIFT,
  annualAvailableDays,
  calculateAnnualHeadcount,
  calculateCurrentTeamMetrics,
  calculateRequiredHeadcount,
  calculateStaffingPlan,
  employeeUsefulHoursPerWeek,
  requiredHeadcount,
  scheduleHoursPerWeek,
  scheduleWorkingDays,
  weeklyHoursNeeded,
} from './staffing'
export type {
  AnnualHeadcount,
  CurrentTeamMetrics,
  RequiredHeadcount,
  StaffingPlan,
  WorkSchedule,
} from './staffing'

export { evaluateStaffingCalculator } from './staffingCalculator'
export type {
  ScheduleStaffingResult,
  StaffingCalculatorInput,
  StaffingCalculatorResult,
} from './staffingCalculator'

export {
  COVERAGE_MINIMUM_MANAGERS,
  MAX_MANAGERS_ON_SHIFT,
  MIN_MANAGERS_ON_SHIFT,
  calculateShiftCoverage,
} from './shiftCoverage'
export type { ShiftCoverage, ShiftCoverageStatus } from './shiftCoverage'

export {
  calculateEmployeeCost,
  calculateModelCost,
  compareWithOutsourcing,
  fitsMonthlyBudget,
} from './finance'
export type {
  EmployeeCostBreakdown,
  EmployeeCostInput,
  ModelCost,
  OutsourcingComparison,
} from './finance'
