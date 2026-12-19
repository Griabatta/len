import { useState } from 'react'
import { getSection } from '../../data/sections'
import { buildRecommendationView } from '../../selectors/recommendationView'
import { useStaffingCalculator } from '../../state/staffingCalculatorStore'
import { Section } from '../layout/Section'
import { Card } from '../ui/Card'
import { InfoCard } from '../ui/InfoCard'
import { Panel } from '../ui/Panel'

const section = getSection('recommendation')

function TextList({ items }: { items: string[] }) {
  return (
    <div className="stack">
      {items.map((item) => (
        <p key={item}>{item}</p>
      ))}
    </div>
  )
}

export function Recommendation() {
  const { evaluation, financeEvaluation } = useStaffingCalculator()
  const conclusion = buildRecommendationView(evaluation, financeEvaluation)
  const [expanded, setExpanded] = useState(false)

  return (
    <Section
      section={section}
      info={
        <InfoCard title="Ограничение решения">
          {conclusion.limits}
        </InfoCard>
      }
    >
      <button
        type="button"
        className="recommendation-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded((current) => !current)}
      >
        Показать рекомендацию
      </button>
      {expanded ? (
        <div className="stack-lg recommendation-full">
          <Card title="Решение" className="recommendation-decision">
            <p>{conclusion.decision}</p>
          </Card>
          <div className="split">
            <Card title="Основания" className="recommendation-grounds">
              <p>{conclusion.grounds}</p>
            </Card>
            <Card title="Ограничения" className="recommendation-limits">
              <p>{conclusion.limits}</p>
            </Card>
          </div>
          <Panel title="А. Текущая ситуация">
            <TextList items={conclusion.currentSituation} />
          </Panel>
          <Panel title="Б. Потребность в ресурсах">
            <TextList items={conclusion.resourceNeed} />
          </Panel>
          <Panel title="В. Сравнение моделей">
            <TextList items={conclusion.comparison} />
          </Panel>
          <Panel title="Г. Рекомендация">
            <TextList items={conclusion.recommendation} />
          </Panel>
        </div>
      ) : (
        <p className="placeholder">
          Полный вывод для коммерческого директора скрыт. Нажмите кнопку, чтобы
          показать рекомендацию по текущим параметрам калькулятора.
        </p>
      )}
    </Section>
  )
}
