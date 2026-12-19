import { getSection } from '../../data/sections'
import { pageModel } from '../../selectors'
import { Section } from '../layout/Section'
import { InfoCard } from '../ui/InfoCard'
import { KpiCard } from '../ui/KpiCard'

const section = getSection('overview')

export function Overview() {
  const { overview } = pageModel

  return (
    <Section
      section={section}
      info={
        <InfoCard title="О разделе">
          Сводка собрана из исходных данных запуска и скорости обработки. Средний
          поток, пик и медиана первого звонка показаны без дополнительных
          допущений.
        </InfoCard>
      }
    >
      <div className="kpi-grid">
        <KpiCard
          label="Средний поток"
          value={overview.averageFlow}
          note="контактов в день"
        />
        <KpiCard
          label="Максимальный пик"
          value={overview.maximumFlow}
          note="контактов в день"
        />
        <KpiCard
          label="Пик горячих заявок"
          value={overview.peakHotRequests}
          note="заявок в день"
        />
        <KpiCard
          label="Медиана первого звонка"
          value={overview.medianFirstCall}
          note="по исходным данным"
        />
      </div>
    </Section>
  )
}
