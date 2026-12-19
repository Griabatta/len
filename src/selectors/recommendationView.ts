import { sourceData } from '../data'
import type { FinanceEvaluation } from './financeView'
import { formatDurationMinutes, formatNumber, formatPercent } from './format'
import { pageModel } from './pageModel'
import type { StaffingEvaluation } from './staffingView'

export interface RecommendationView {
  decision: string
  grounds: string
  limits: string
  currentSituation: string[]
  resourceNeed: string[]
  comparison: string[]
  recommendation: string[]
}

function financeComparison(finance: FinanceEvaluation): string[] {
  if (!finance.ok) {
    return [
      `Финансовые параметры заданы некорректно: ${finance.error} Экономия не рассчитывается.`,
    ]
  }

  const { view } = finance
  if (!view.fiveTwo || !view.sixOne) {
    return [
      'Финансовые поля не заполнены полностью, поэтому стоимость моделей не рассчитана и экономия не делается.',
    ]
  }

  const lines = [
    `Как дополнительный критерий: своя команда 5/2 стоит ${view.fiveTwo.monthlyCost} в месяц, 6/1 — ${view.sixOne.monthlyCost} в месяц.`,
  ]

  if (!view.outsourcing) {
    lines.push(
      'Стоимость аутсорсинга не указана, поэтому экономия относительно текущей модели не рассчитывается.',
    )
    return lines
  }

  lines.push(
    `Текущий аутсорсинг указан как ${view.outsourcing.monthlyCost} в месяц.`,
  )
  if (view.fiveTwo.changeLabel) {
    lines.push(`5/2 относительно аутсорсинга: ${view.fiveTwo.changeLabel}.`)
  }
  if (view.sixOne.changeLabel) {
    lines.push(`6/1 относительно аутсорсинга: ${view.sixOne.changeLabel}.`)
  }
  if (view.fiveTwo.budgetLabel) {
    lines.push(`5/2: ${view.fiveTwo.budgetLabel.toLowerCase()}.`)
  }
  if (view.sixOne.budgetLabel) {
    lines.push(`6/1: ${view.sixOne.budgetLabel.toLowerCase()}.`)
  }
  if (view.outsourcing.budgetLabel) {
    lines.push(`Аутсорсинг: ${view.outsourcing.budgetLabel.toLowerCase()}.`)
  }
  if (view.budgetNote) {
    lines.push(view.budgetNote)
  }

  return lines
}

export function buildRecommendationView(
  staffing: StaffingEvaluation,
  finance: FinanceEvaluation,
): RecommendationView {
  const warm = sourceData.funnel.perHundredWarmContacts
  const hot = sourceData.funnel.perHundredHotRequests
  const june = sourceData.appealFlow[0]
  const august = sourceData.appealFlow[2]
  const speed = sourceData.processingSpeed

  const currentSituation = [
    `За июнь–август тёплые контакты выросли с ${formatNumber(june?.warmContactsPerDay ?? 0)} до ${formatNumber(august?.warmContactsPerDay ?? 0)} в день, горячие заявки — с ${formatNumber(june?.hotRequestsPerDay ?? 0)} до ${formatNumber(august?.hotRequestsPerDay ?? 0)}. Это месячные значения, а не показатели запуска.`,
    `Во время запуска средний поток — ${pageModel.overview.averageFlow} контактов в день, максимум — ${pageModel.overview.maximumFlow}. Пик горячих заявок ${pageModel.overview.peakHotRequests} в день относится к запуску и не равен июньским, июльским и августовским значениям.`,
    `${pageModel.traffic.eveningShare} контактов приходится на окно ${pageModel.traffic.eveningWindow}. Отдел работает ${pageModel.traffic.departmentDays} дней в неделю, пик длится ${pageModel.traffic.peakLoadDuration} дн.`,
    `Текущая скорость ответа аутсорсинга: медиана первого звонка ${formatDurationMinutes(speed.medianFirstCallMinutes)}, ответ за 15 минут ${formatPercent(speed.replyWithin15MinutesPercent)}, за 3 рабочих часа ${formatPercent(speed.replyWithin3BusinessHoursPercent)}, сначала отвечает только автоматизация в ${formatPercent(speed.automationFirstReplyPercent)} случаев.`,
    `Воронка на 100 тёплых контактов: диалог ${formatNumber(warm.startedDialogue)}, заказ или оплата ${formatNumber(warm.placedOrderOrPaid)}, полная оплата за 14 дней ${formatNumber(warm.fullyPaidWithin14Days)}. На 100 горячих заявок: диалог ${formatNumber(hot.startedDialogue)}, заказ или оплата ${formatNumber(hot.placedOrderOrPaid)}, полная оплата за 14 дней ${formatNumber(hot.fullyPaidWithin14Days)}. Горячие заявки проходят воронку плотнее тёплых контактов.`,
  ]

  const resourceNeed = staffing.ok
    ? [
        `При текущих параметрах калькулятора ежедневное покрытие — ${staffing.view.dailyCoverage} сотрудника.`,
        `Базовая численность: ${staffing.view.fiveTwo.baseHeadcount} человек на графике 5/2 и ${staffing.view.sixOne.baseHeadcount} человек на графике 6/1.`,
        `Годовая численность с отпуском ${staffing.view.vacationCalendarDays} дней и ${staffing.view.sickCalendarDays} больничными днями: ${staffing.view.fiveTwo.annualHeadcount} человек на 5/2 и ${staffing.view.sixOne.annualHeadcount} человек на 6/1.`,
        'Эти цифры описывают расчётную потребность в людях. Они не доказывают более высокую эффективность своей команды.',
      ]
    : [
        `Ресурсная потребность сейчас не рассчитана: ${staffing.error}`,
      ]

  const comparison = [
    `Аутсорсинг: фактический штат подрядчика ${pageModel.currentTeam.managers} человек, в среднем на смене ${pageModel.currentTeam.managersPerShift}. Скорость ответа известна только для текущей модели.`,
    staffing.ok
      ? `Своя команда 5/2: базовая численность ${staffing.view.fiveTwo.baseHeadcount}, годовая ${staffing.view.fiveTwo.annualHeadcount}. Своя команда 6/1: базовая ${staffing.view.sixOne.baseHeadcount}, годовая ${staffing.view.sixOne.annualHeadcount}.`
      : 'Своя команда 5/2 и 6/1: численность недоступна, пока параметры калькулятора некорректны.',
    'Скорость ответа и качество сервиса своей команды в исходных данных отсутствуют. Сравнивать модели по этим критериям нельзя.',
    ...financeComparison(finance),
  ]

  const recommendation = [
    'Имеющихся данных недостаточно для окончательного решения о переходе с аутсорсинга на свою команду.',
    'Направление для рассмотрения — пилот своей команды на ограниченном потоке, без немедленной замены подрядчика.',
    'Почему это направление стоит рассмотреть: поток растёт, большая доля обращений приходится на вечернее окно, а текущая скорость первого ответа низкая. Это описание текущей ситуации, а не доказательство, что своя команда ответит быстрее.',
    'Ожидаемые эффекты пилота — проверить, можно ли закрыть рассчитанную численность и измерить скорость и качество своей команды. Эти эффекты пока не подтверждены.',
    'Риски: неизвестны производительность и качество своей команды; расчётная численность может не совпасть с фактической нагрузкой; переход без пилота может ухудшить обработку горячих заявок.',
    'Как переходить: сохранить аутсорсинг на время пилота, набрать команду под рассчитанную годовую численность выбранного графика, заранее задать те же метрики скорости и воронки, заполнить финансовые параметры и сравнить пилот с текущей моделью. Только после этого принимать окончательное решение.',
  ]

  return {
    decision:
      'Окончательный переход с аутсорсинга на свою команду сейчас не обоснован. Имеет смысл рассматривать пилот, а не полную замену модели.',
    grounds:
      'Основания: рост обращений, вечерняя концентрация потока, известная скорость текущего аутсорсинга и расчётная численность из калькулятора. Финансы используются только если поля заполнены.',
    limits:
      'Ограничения: нет данных о скорости и качестве своей команды, расчётная численность не равна эффективности, пустые финансовые поля не позволяют говорить об экономии.',
    currentSituation,
    resourceNeed,
    comparison,
    recommendation,
  }
}
