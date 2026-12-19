import { getSection } from '../../data/sections'
import { pageModel } from '../../selectors'
import { Section } from '../layout/Section'
import { InfoCard } from '../ui/InfoCard'
import { KpiCard } from '../ui/KpiCard'
import { Panel } from '../ui/Panel'

const section = getSection('current-team')

export function CurrentTeam() {
  const { currentTeam } = pageModel

  return (
    <Section
      section={section}
      info={
        <InfoCard title="Как читать показатели">
          Ниже приведены исходные показатели текущей аутсорсинговой команды.
          Число попыток дозвона и сообщений не является оценкой
          производительности или эффективности.
        </InfoCard>
      }
    >
      <div className="kpi-grid">
        <KpiCard label="Менеджеры в штате подрядчика" value={currentTeam.managers} />
        <KpiCard label="В среднем на смене" value={currentTeam.managersPerShift} />
        <KpiCard
          label="Попытки дозвона"
          value={currentTeam.callAttempts}
          note="на менеджера в день"
        />
        <KpiCard
          label="Сообщения"
          value={currentTeam.messages}
          note="на менеджера в день"
        />
      </div>
      <Panel title="Учёт активности">
        <div className="stack">
          <div className="field-row">
            <p className="field-row__label">Телефонная активность</p>
            <p className="field-row__value">{currentTeam.phoneMinutes} мин в день</p>
          </div>
          <div className="field-row">
            <p className="field-row__label">Зафиксированная активность</p>
            <p className="field-row__value">
              {currentTeam.recordedHours} ч на менеджера в день
            </p>
          </div>
        </div>
      </Panel>
    </Section>
  )
}
