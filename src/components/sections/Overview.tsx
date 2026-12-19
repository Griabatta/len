import { PLACEHOLDER } from '../../data/placeholders'
import { getSection } from '../../data/sections'
import { Section } from '../layout/Section'
import { InfoCard } from '../ui/InfoCard'
import { KpiCard } from '../ui/KpiCard'

const section = getSection('overview')

export function Overview() {
  return (
    <Section
      section={section}
      info={
        <InfoCard title="О разделе">
          Показатели обзора появятся после подключения расчётов. Сейчас ячейки
          показывают нейтральные заглушки.
        </InfoCard>
      }
    >
      <div className="kpi-grid">
        <KpiCard
          label="Входящие обращения"
          value={PLACEHOLDER.dash}
          note={PLACEHOLDER.pending}
        />
        <KpiCard
          label="Текущая численность"
          value={PLACEHOLDER.dash}
          note={PLACEHOLDER.pending}
        />
        <KpiCard
          label="Нагрузка команды"
          value={PLACEHOLDER.dash}
          note={PLACEHOLDER.pending}
        />
        <KpiCard
          label="Отклонение от цели"
          value={PLACEHOLDER.dash}
          note={PLACEHOLDER.pending}
        />
      </div>
    </Section>
  )
}
