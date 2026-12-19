import {
  calculateAnnualHeadcount,
  calculateFlowDynamics,
  calculateLaunchWorkload,
  calculateStaffingPlan,
  scheduleWorkingDays,
} from '../calculations'
import { sourceData } from '../data'
import {
  formatDurationMinutes,
  formatNumber,
  formatPercent,
  formatPeriodLabel,
  formatSignedNumber,
  formatSignedPercent,
  monthName,
} from './format'

export const SICK_DAY_SCENARIOS = [7, 10, 14] as const
export const COST_UNAVAILABLE =
  'Не рассчитана — нет исходных финансовых данных'
export const NO_DATA = 'Нет данных'

export interface ChartPoint {
  label: string
  warm: number
  hot: number
}

export interface ChangeRow {
  period: string
  previous: string
  current: string
  absoluteChange: string
  relativeChange: string
}

export interface AnnualHeadcountRow {
  sickDays: string
  fiveTwo: string
  sixOne: string
}

export interface PageModel {
  periodLabel: string
  overview: {
    averageFlow: string
    maximumFlow: string
    peakHotRequests: string
    peakHotRequestsNote: string
    observationNote: string
    medianFirstCall: string
  }
  traffic: {
    chart: ChartPoint[]
    warmChanges: ChangeRow[]
    hotChanges: ChangeRow[]
    eveningShare: string
    eveningWindow: string
    observationNote: string
    peakLoadDuration: string
    departmentDays: string
    averageDayPeakContacts: string
    averageDayPeakPerHour: string
    maximumDayPeakContacts: string
    maximumDayPeakPerHour: string
    evenDistributionNote: string
  }
  currentTeam: {
    managers: string
    managersPerShift: string
    callAttempts: string
    messages: string
    phoneMinutes: string
    recordedHours: string
  }
  staffing: {
    usefulHoursPerDay: string
    usefulHoursPerEmployee: string
    employeesPerDay: string
    shiftsPerWeek: string
    fiveTwoHeadcount: string
    sixOneHeadcount: string
    annualRows: AnnualHeadcountRow[]
  }
  scenarios: {
    outsourcingHeadcount: string
    fiveTwoHeadcount: string
    sixOneHeadcount: string
    employeesPerDay: string
    comparisonNote: string
    outsourcingSpeed: {
      medianFirstCall: string
      replyWithin15Minutes: string
      replyWithin3BusinessHours: string
      automationFirstReply: string
    }
    ownModelSpeed: string
    cost: string
  }
  recommendation: {
    baseNeed: string
    scenarioNeed: string
    limitation: string
    nextStep: string
  }
}

function changeRows(
  changes: ReturnType<typeof calculateFlowDynamics>['warmContactDynamics'],
): ChangeRow[] {
  return changes.map((change) => ({
    period: `${monthName(change.fromMonth)} → ${monthName(change.toMonth)}`,
    previous: formatNumber(change.previous),
    current: formatNumber(change.current),
    absoluteChange: formatSignedNumber(change.absoluteChange),
    relativeChange: formatSignedPercent(change.relativePercentChange),
  }))
}

function annualRange(values: number[]): string {
  const min = Math.min(...values)
  const max = Math.max(...values)
  return min === max ? formatNumber(min) : `${formatNumber(min)}–${formatNumber(max)}`
}

export function buildPageModel(): PageModel {
  const flow = calculateFlowDynamics(sourceData.appealFlow)
  const workload = calculateLaunchWorkload(
    sourceData.launchMetrics,
    sourceData.flowDistribution,
  )
  const staffing = calculateStaffingPlan(sourceData.staffingAssumptions)
  const annualRows = SICK_DAY_SCENARIOS.map((sickDays) => ({
    sickDays: formatNumber(sickDays),
    fiveTwo: formatNumber(
      calculateAnnualHeadcount(scheduleWorkingDays('5/2'), sickDays)
        .requiredHeadcount,
    ),
    sixOne: formatNumber(
      calculateAnnualHeadcount(scheduleWorkingDays('6/1'), sickDays)
        .requiredHeadcount,
    ),
  }))
  const fiveTwoAnnual = SICK_DAY_SCENARIOS.map(
    (sickDays) =>
      calculateAnnualHeadcount(scheduleWorkingDays('5/2'), sickDays)
        .requiredHeadcount,
  )
  const sixOneAnnual = SICK_DAY_SCENARIOS.map(
    (sickDays) =>
      calculateAnnualHeadcount(scheduleWorkingDays('6/1'), sickDays)
        .requiredHeadcount,
  )

  return {
    periodLabel: formatPeriodLabel(
      sourceData.period.startMonth,
      sourceData.period.endMonth,
      sourceData.period.year,
    ),
    overview: {
      averageFlow: formatNumber(sourceData.launchMetrics.averageNewContactsPerDay),
      maximumFlow: formatNumber(sourceData.launchMetrics.maximumPeakContactsPerDay),
      peakHotRequests: formatNumber(sourceData.launchMetrics.peakHotRequestsPerDay),
      peakHotRequestsNote: 'максимум в день в период запуска',
      observationNote: `${formatNumber(sourceData.launchMetrics.peakHotRequestsPerDay)} горячих заявок — максимум в день во время запуска. Это другое условие наблюдения, чем ${sourceData.appealFlow.map((month) => formatNumber(month.hotRequestsPerDay)).join(', ')} горячих заявок в день за ${sourceData.appealFlow.map((month) => monthName(month.month).toLowerCase()).join(', ')}.`,
      medianFirstCall: formatDurationMinutes(
        sourceData.processingSpeed.medianFirstCallMinutes,
      ),
    },
    traffic: {
      chart: sourceData.appealFlow.map((month) => ({
        label: monthName(month.month),
        warm: month.warmContactsPerDay,
        hot: month.hotRequestsPerDay,
      })),
      warmChanges: changeRows(flow.warmContactDynamics),
      hotChanges: changeRows(flow.hotRequestDynamics),
      eveningShare: formatPercent(sourceData.flowDistribution.eveningSharePercent),
      eveningWindow: `${sourceData.flowDistribution.eveningWindowStart}–${sourceData.flowDistribution.eveningWindowEnd}`,
      observationNote: `Горячие заявки ${sourceData.appealFlow.map((month) => `${formatNumber(month.hotRequestsPerDay)} за ${monthName(month.month).toLowerCase()}`).join(', ')} относятся к периоду июнь–август. Показатель ${formatNumber(sourceData.launchMetrics.peakHotRequestsPerDay)} — максимум горячих заявок в день во время запуска. Эти ряды описывают разные условия наблюдения.`,
      peakLoadDuration: formatNumber(sourceData.flowDistribution.peakLoadDurationDays),
      departmentDays: formatNumber(sourceData.flowDistribution.departmentDaysPerWeek),
      averageDayPeakContacts: formatNumber(workload.averageDay.contactsInPeakWindow),
      averageDayPeakPerHour: formatNumber(workload.averageDay.averageContactsPerHour),
      maximumDayPeakContacts: formatNumber(workload.maximumDay.contactsInPeakWindow),
      maximumDayPeakPerHour: formatNumber(workload.maximumDay.averageContactsPerHour),
      evenDistributionNote:
        'Среднее число обращений в час внутри окна 18:30–22:30 рассчитано при допущении равномерного распределения потока. Это приближение, а не измеренная почасовая нагрузка.',
    },
    currentTeam: {
      managers: formatNumber(sourceData.currentTeam.managersOnContractorStaff),
      managersPerShift: formatNumber(sourceData.currentTeam.averageManagersPerShift),
      callAttempts: formatNumber(sourceData.currentTeam.callAttemptsPerManagerPerDay),
      messages: formatNumber(sourceData.currentTeam.messagesPerManagerPerDay),
      phoneMinutes: formatNumber(sourceData.currentTeam.phoneActivityMinutesPerDay),
      recordedHours: formatNumber(
        sourceData.currentTeam.recordedActivityHoursPerManagerPerDay,
      ),
    },
    staffing: {
      usefulHoursPerDay: formatNumber(
        sourceData.staffingAssumptions.usefulWorkHoursRequiredPerDay,
      ),
      usefulHoursPerEmployee: formatNumber(
        sourceData.staffingAssumptions.usefulHoursPerManagerShift,
      ),
      employeesPerDay: formatNumber(staffing.employeesNeededPerDay),
      shiftsPerWeek: formatNumber(staffing.shiftsNeededPerWeek),
      fiveTwoHeadcount: formatNumber(staffing.fiveTwo.requiredHeadcount),
      sixOneHeadcount: formatNumber(staffing.sixOne.requiredHeadcount),
      annualRows,
    },
    scenarios: {
      outsourcingHeadcount: formatNumber(
        sourceData.currentTeam.managersOnContractorStaff,
      ),
      fiveTwoHeadcount: formatNumber(staffing.fiveTwo.requiredHeadcount),
      sixOneHeadcount: formatNumber(staffing.sixOne.requiredHeadcount),
      employeesPerDay: formatNumber(staffing.employeesNeededPerDay),
      comparisonNote: `${formatNumber(sourceData.currentTeam.managersOnContractorStaff)} — фактический штат подрядчика. ${formatNumber(staffing.fiveTwo.requiredHeadcount)} и ${formatNumber(staffing.sixOne.requiredHeadcount)} — расчётная потребность своей команды на графиках 5/2 и 6/1. ${formatNumber(staffing.employeesNeededPerDay)} — число сотрудников, нужных для ежедневного покрытия. Скорость ответа и качество сервиса для собственных моделей не заданы исходными данными.`,
      outsourcingSpeed: {
        medianFirstCall: formatDurationMinutes(
          sourceData.processingSpeed.medianFirstCallMinutes,
        ),
        replyWithin15Minutes: formatPercent(
          sourceData.processingSpeed.replyWithin15MinutesPercent,
        ),
        replyWithin3BusinessHours: formatPercent(
          sourceData.processingSpeed.replyWithin3BusinessHoursPercent,
        ),
        automationFirstReply: formatPercent(
          sourceData.processingSpeed.automationFirstReplyPercent,
        ),
      },
      ownModelSpeed: NO_DATA,
      cost: COST_UNAVAILABLE,
    },
    recommendation: {
      baseNeed: `Базовая потребность: ${formatNumber(staffing.fiveTwo.requiredHeadcount)} человек на графике 5/2 или ${formatNumber(staffing.sixOne.requiredHeadcount)} человек на графике 6/1.`,
      scenarioNeed: `С учётом отпуска и больничных сценариев: ${annualRange(fiveTwoAnnual)} человек на 5/2 и ${annualRange(sixOneAnnual)} человек на 6/1.`,
      limitation:
        'Итоговое решение невозможно без финансовых данных и прогноза качества сервиса.',
      nextStep:
        'Следующий шаг: финансовое сравнение моделей и оценка качества сервиса.',
    },
  }
}

export const pageModel = buildPageModel()
