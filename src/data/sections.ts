export interface AppSection {
  id: string
  number: string
  navLabel: string
  theme: string
  title: string
  description: string
}

export const SECTIONS: AppSection[] = [
  {
    id: 'overview',
    number: '01',
    navLabel: 'Обзор',
    theme: 'Обзор',
    title: 'Сводка анализа',
    description:
      'Ключевые показатели поддержки, текущее состояние команды и исходные условия расчёта.',
  },
  {
    id: 'traffic',
    number: '02',
    navLabel: 'Поток обращений',
    theme: 'Поток обращений',
    title: 'Входящий поток',
    description:
      'Структура и динамика обращений за выбранный период анализа.',
  },
  {
    id: 'current-team',
    number: '03',
    navLabel: 'Текущая команда',
    theme: 'Текущая команда',
    title: 'Состав и нагрузка',
    description:
      'Текущая численность, распределение ролей и фактическая нагрузка команды.',
  },
  {
    id: 'staffing',
    number: '04',
    navLabel: 'Калькулятор численности',
    theme: 'Калькулятор численности',
    title: 'Оценка численности',
    description:
      'Параметры потока и целевые ограничения для расчёта необходимой численности.',
  },
  {
    id: 'scenarios',
    number: '05',
    navLabel: 'Сравнение моделей',
    theme: 'Сравнение моделей',
    title: 'Модели организации',
    description:
      'Сопоставление организационных моделей по единому набору критериев.',
  },
  {
    id: 'finance',
    number: '06',
    navLabel: 'Финансовый калькулятор',
    theme: 'Финансовый калькулятор',
    title: 'Затраты и итоги',
    description:
      'Параметры затрат и итоговые финансовые показатели выбранной модели.',
  },
  {
    id: 'recommendation',
    number: '07',
    navLabel: 'Управленческое решение',
    theme: 'Управленческое решение',
    title: 'Рекомендация',
    description:
      'Итоговая формулировка решения на основе рассчитанных показателей.',
  },
]

export function getSection(id: string): AppSection {
  const section = SECTIONS.find((item) => item.id === id)
  if (!section) {
    throw new Error(`Unknown section: ${id}`)
  }
  return section
}
