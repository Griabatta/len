import { getSection } from '../../data/sections'
import { pageModel } from '../../selectors'
import { Section } from '../layout/Section'
import { Card } from '../ui/Card'
import { InfoCard } from '../ui/InfoCard'

const section = getSection('scenarios')

export function Scenarios() {
  const { scenarios } = pageModel

  return (
    <Section
      section={section}
      info={
        <InfoCard title="Сравнение">
          Для своей команды показана рассчитанная численность. Скорость ответа и
          качество сервиса для собственных моделей не заданы исходными данными.
        </InfoCard>
      }
    >
      <div className="model-grid">
        <Card title="Текущий аутсорсинг">
          <div className="stack">
            <div className="field-row">
              <p className="field-row__label">Численность</p>
              <p className="field-row__value">{scenarios.outsourcingHeadcount}</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Медиана первого звонка</p>
              <p className="field-row__value">
                {scenarios.outsourcingSpeed.medianFirstCall}
              </p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Ответ за 15 минут</p>
              <p className="field-row__value">
                {scenarios.outsourcingSpeed.replyWithin15Minutes}
              </p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Ответ за 3 рабочих часа</p>
              <p className="field-row__value">
                {scenarios.outsourcingSpeed.replyWithin3BusinessHours}
              </p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Сначала отвечает только автоматизация</p>
              <p className="field-row__value">
                {scenarios.outsourcingSpeed.automationFirstReply}
              </p>
            </div>
            <div className="stack">
              <p className="field-row__label">Стоимость</p>
              <p>{scenarios.cost}</p>
            </div>
          </div>
        </Card>
        <Card title="Своя команда 5/2">
          <div className="stack">
            <div className="field-row">
              <p className="field-row__label">Численность</p>
              <p className="field-row__value">{scenarios.fiveTwoHeadcount}</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Скорость ответа</p>
              <p className="field-row__value">{scenarios.ownModelSpeed}</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Качество сервиса</p>
              <p className="field-row__value">{scenarios.ownModelSpeed}</p>
            </div>
            <div className="stack">
              <p className="field-row__label">Стоимость</p>
              <p>{scenarios.cost}</p>
            </div>
          </div>
        </Card>
        <Card title="Своя команда 6/1">
          <div className="stack">
            <div className="field-row">
              <p className="field-row__label">Численность</p>
              <p className="field-row__value">{scenarios.sixOneHeadcount}</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Скорость ответа</p>
              <p className="field-row__value">{scenarios.ownModelSpeed}</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Качество сервиса</p>
              <p className="field-row__value">{scenarios.ownModelSpeed}</p>
            </div>
            <div className="stack">
              <p className="field-row__label">Стоимость</p>
              <p>{scenarios.cost}</p>
            </div>
          </div>
        </Card>
      </div>
    </Section>
  )
}
