import { PLACEHOLDER } from '../../data/placeholders'
import { getSection } from '../../data/sections'
import { Section } from '../layout/Section'
import { Divider } from '../ui/Divider'
import { InfoCard } from '../ui/InfoCard'
import { Panel } from '../ui/Panel'

const section = getSection('staffing')

const parameterLabels = [
  'Входящий поток',
  'Среднее время обработки',
  'Целевое время ответа',
  'Доступность сотрудников',
]

const resultLabels = [
  'Требуемая численность',
  'Запас мощности',
  'Отклонение от текущей команды',
]

export function Staffing() {
  return (
    <Section
      section={section}
      info={
        <InfoCard title="Калькулятор">
          Поля параметров и результатов подготовлены. Расчёт численности на этом
          этапе не выполняется.
        </InfoCard>
      }
    >
      <div className="split">
        <Panel title="Параметры">
          <div className="stack">
            {parameterLabels.map((label) => (
              <div className="field-row" key={label}>
                <p className="field-row__label">{label}</p>
                <p className="field-row__value">{PLACEHOLDER.dash}</p>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Результаты" meta={PLACEHOLDER.pending}>
          <div className="stack">
            {resultLabels.map((label) => (
              <div className="field-row" key={label}>
                <p className="field-row__label">{label}</p>
                <p className="field-row__value">{PLACEHOLDER.pending}</p>
              </div>
            ))}
            <Divider />
            <p className="placeholder">{PLACEHOLDER.empty}</p>
          </div>
        </Panel>
      </div>
    </Section>
  )
}
