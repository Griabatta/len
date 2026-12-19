import { PLACEHOLDER } from '../../data/placeholders'
import { getSection } from '../../data/sections'
import { Section } from '../layout/Section'
import { Card } from '../ui/Card'
import { InfoCard } from '../ui/InfoCard'

const section = getSection('scenarios')

const models = ['Модель 1', 'Модель 2', 'Модель 3']

export function Scenarios() {
  return (
    <Section
      section={section}
      info={
        <InfoCard title="Сравнение">
          Карточки моделей используют одинаковую структуру, чтобы сравнение
          оставалось прямым после подключения расчётов.
        </InfoCard>
      }
    >
      <div className="model-grid">
        {models.map((model) => (
          <Card title={model} key={model}>
            <div className="stack">
              <div className="field-row">
                <p className="field-row__label">Численность</p>
                <p className="field-row__value">{PLACEHOLDER.dash}</p>
              </div>
              <div className="field-row">
                <p className="field-row__label">Стоимость</p>
                <p className="field-row__value">{PLACEHOLDER.dash}</p>
              </div>
              <div className="field-row">
                <p className="field-row__label">Качество сервиса</p>
                <p className="field-row__value">{PLACEHOLDER.pending}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </Section>
  )
}
