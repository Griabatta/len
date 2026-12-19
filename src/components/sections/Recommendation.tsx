import { getSection } from '../../data/sections'
import { pageModel } from '../../selectors'
import { Section } from '../layout/Section'
import { Card } from '../ui/Card'
import { Divider } from '../ui/Divider'
import { InfoCard } from '../ui/InfoCard'
import { Panel } from '../ui/Panel'

const section = getSection('recommendation')

export function Recommendation() {
  const { recommendation } = pageModel

  return (
    <Section
      section={section}
      info={
        <InfoCard title="Ограничение решения">
          {recommendation.limitation}
        </InfoCard>
      }
    >
      <Panel title="Управленческое решение">
        <div className="stack-lg">
          <p>{recommendation.baseNeed}</p>
          <p>{recommendation.scenarioNeed}</p>
          <Divider />
          <div className="split">
            <Card title="Основание">
              <p>{recommendation.baseNeed}</p>
            </Card>
            <Card title="Следующий шаг">
              <p>{recommendation.nextStep}</p>
            </Card>
          </div>
        </div>
      </Panel>
    </Section>
  )
}
