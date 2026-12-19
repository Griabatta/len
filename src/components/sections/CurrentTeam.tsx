import { PLACEHOLDER } from '../../data/placeholders'
import { getSection } from '../../data/sections'
import { Section } from '../layout/Section'
import { InfoCard } from '../ui/InfoCard'
import { KpiCard } from '../ui/KpiCard'
import { Panel } from '../ui/Panel'

const section = getSection('current-team')

export function CurrentTeam() {
  return (
    <Section
      section={section}
      info={
        <InfoCard title="Данные команды">
          Состав и нагрузка отобразятся, когда будут доступны исходные данные.
        </InfoCard>
      }
    >
      <div className="kpi-grid">
        <KpiCard label="Сотрудники" value={PLACEHOLDER.dash} note={PLACEHOLDER.pending} />
        <KpiCard label="Роли" value={PLACEHOLDER.dash} note={PLACEHOLDER.pending} />
        <KpiCard label="Доступность" value={PLACEHOLDER.dash} note={PLACEHOLDER.pending} />
        <KpiCard label="Загрузка" value={PLACEHOLDER.dash} note={PLACEHOLDER.pending} />
      </div>
      <Panel title="Состав команды" meta={PLACEHOLDER.empty}>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Роль</th>
                <th>Численность</th>
                <th>Нагрузка</th>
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
