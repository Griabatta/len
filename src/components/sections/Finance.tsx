import { PLACEHOLDER } from '../../data/placeholders'
import { getSection } from '../../data/sections'
import { COST_UNAVAILABLE } from '../../selectors/pageModel'
import { Section } from '../layout/Section'
import { InfoCard } from '../ui/InfoCard'
import { Panel } from '../ui/Panel'

const section = getSection('finance')

const costItems = [
  'Зарплаты',
  'Налоги',
  'ДМС',
  'Отпускные',
  'Прочие расходы',
  'Стоимость аутсорсинга',
]

export function Finance() {
  return (
    <Section
      section={section}
      info={
        <InfoCard title="Почему расчёт недоступен">
          В исходных данных нет зарплат, налогов, стоимости ДМС, отпускных,
          прочих расходов и цены аутсорсинга. Без этих параметров финансовый
          калькулятор не запускается.
        </InfoCard>
      }
    >
      <div className="split">
        <Panel title="Параметры">
          <div className="stack">
            {costItems.map((label) => (
              <div className="field-row" key={label}>
                <p className="field-row__label">{label}</p>
                <p className="field-row__value">{PLACEHOLDER.empty}</p>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Результаты">
          <div className="stack">
            <p className="placeholder">{COST_UNAVAILABLE}</p>
          </div>
        </Panel>
      </div>
    </Section>
  )
}
