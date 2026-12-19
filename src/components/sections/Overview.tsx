import { getSection } from '../../data/sections'
import { pageModel } from '../../selectors'
import { buildPeriodView } from '../../selectors/controlsView'
import { useStaffingCalculator } from '../../state/staffingCalculatorStore'
import { Section } from '../layout/Section'
import { InfoCard } from '../ui/InfoCard'
import { KpiCard } from '../ui/KpiCard'

const section = getSection('overview')

export function Overview() {
  const { overview } = pageModel
  const { periodMonth } = useStaffingCalculator()
  const period = buildPeriodView(periodMonth)

  return (
    <Section
      section={section}
      info={
        <InfoCard title="О разделе">
          Сводка собрана из исходных данных запуска и скорости обработки.{' '}
          {overview.observationNote}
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
          note={overview.peakHotRequestsNote}
        />
        <KpiCard
          label="Медиана первого звонка"
          value={overview.medianFirstCall}
          note="по исходным данным"
        />
      </div>
      <div className="kpi-grid">
        <KpiCard
          label="Тёплые контакты"
          value={period.warmContacts}
          note={`${period.label}, в день`}
        />
        <KpiCard
          label="Горячие заявки"
          value={period.hotRequests}
          note={`${period.label}, в день`}
        />
        <KpiCard
          label="Доля горячих заявок"
          value={period.hotShare}
          note={`от тёплых контактов, ${period.label}`}
        />
      </div>
    </Section>
  )
}
