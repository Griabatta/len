import { PLACEHOLDER } from '../../data/placeholders'
import { getSection } from '../../data/sections'
import { Section } from '../layout/Section'
import { InfoCard } from '../ui/InfoCard'
import { Panel } from '../ui/Panel'

const section = getSection('finance')

const paramLabels = [
  'Стоимость часа',
  'Накладные расходы',
  'Горизонт расчёта',
  'Выбранная модель',
]

const resultLabels = [
  'Прямые затраты',
  'Полная стоимость',
  'Стоимость на обращение',
]

export function Finance() {
  return (
    <Section
      section={section}
      info={
        <InfoCard title="Финансы">
          Параметры и итоги показаны как каркас. Финансовые значения появятся
          после расчёта.
        </InfoCard>
      }
    >
      <div className="split">
        <Panel title="Параметры">
          <div className="stack">
            {paramLabels.map((label) => (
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
          </div>
        </Panel>
      </div>
    </Section>
  )
}
