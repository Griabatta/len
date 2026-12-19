import { PLACEHOLDER } from '../../data/placeholders'
import { getSection } from '../../data/sections'
import { Section } from '../layout/Section'
import { Card } from '../ui/Card'
import { Divider } from '../ui/Divider'
import { InfoCard } from '../ui/InfoCard'
import { Panel } from '../ui/Panel'

const section = getSection('recommendation')

export function Recommendation() {
  return (
    <Section
      section={section}
      info={
        <InfoCard title="Решение">
          Итоговая рекомендация будет сформулирована после расчёта показателей и
          сравнения моделей.
        </InfoCard>
      }
    >
      <Panel title="Управленческое решение" meta={PLACEHOLDER.pending}>
        <div className="stack-lg">
          <p className="placeholder">{PLACEHOLDER.empty}</p>
          <Divider />
          <div className="split">
            <Card title="Основание">
              <p className="placeholder">{PLACEHOLDER.pending}</p>
            </Card>
            <Card title="Ограничения">
              <p className="placeholder">{PLACEHOLDER.dash}</p>
            </Card>
          </div>
        </div>
      </Panel>
    </Section>
  )
}
