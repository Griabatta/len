import { PLACEHOLDER } from '../../data/placeholders'
import { getSection } from '../../data/sections'
import { Section } from '../layout/Section'
import { InfoCard } from '../ui/InfoCard'
import { Panel } from '../ui/Panel'

const section = getSection('traffic')

export function Traffic() {
  return (
    <Section
      section={section}
      info={
        <InfoCard title="Диаграмма">
          Область графика зарезервирована. Значения и ряды данных будут показаны
          после расчёта.
        </InfoCard>
      }
    >
      <Panel title="Динамика обращений" meta={PLACEHOLDER.pending}>
        <div className="chart-area">
          <p className="placeholder">{PLACEHOLDER.empty}</p>
        </div>
      </Panel>
      <Panel title="Структура потока">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Категория</th>
                <th>Доля</th>
                <th>Объём</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={3}>{PLACEHOLDER.empty}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Panel>
    </Section>
  )
}
