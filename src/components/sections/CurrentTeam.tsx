import {
  MAX_MANAGERS_ON_SHIFT,
  MIN_MANAGERS_ON_SHIFT,
} from '../../calculations'
import { getSection } from '../../data/sections'
import { pageModel } from '../../selectors'
import { buildShiftCoverageView } from '../../selectors/controlsView'
import { useStaffingCalculator } from '../../state/staffingCalculatorStore'
import { Section } from '../layout/Section'
import { InfoCard } from '../ui/InfoCard'
import { KpiCard } from '../ui/KpiCard'
import { Panel } from '../ui/Panel'

const section = getSection('current-team')

export function CurrentTeam() {
  const { currentTeam } = pageModel
  const { managersOnShift, setManagersOnShift } = useStaffingCalculator()
  const coverage = buildShiftCoverageView(managersOnShift)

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
      <Panel
        title="Покрытие смены"
        meta={`${coverage.usefulHoursPerDay} ч / ${coverage.usefulHoursPerShift} ч`}
      >
        <div className="stack-lg">
          <label className="calc-field">
            <span className="calc-field__label">Менеджеров в смене</span>
            <input
              className="shift-slider"
              type="range"
              min={MIN_MANAGERS_ON_SHIFT}
              max={MAX_MANAGERS_ON_SHIFT}
              step={1}
              value={managersOnShift}
              onChange={(event) => setManagersOnShift(Number(event.target.value))}
            />
            <span className="calc-field__hint">
              Выбрано {coverage.managersOnShift}. Исходное среднее — {currentTeam.managersPerShift}, штат подрядчика — {coverage.contractorStaff}.
            </span>
          </label>
          <div className="stack">
            <div className="field-row">
              <p className="field-row__label">Нагрузка на менеджера</p>
              <p className="field-row__value">{coverage.loadPerManager} ч</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Мощность смены</p>
              <p className="field-row__value">{coverage.shiftCapacity} ч</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Разница с требуемой нагрузкой</p>
              <p className="field-row__value">{coverage.difference} ч</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Статус</p>
              <p className="field-row__value">{coverage.status}</p>
            </div>
          </div>
        </div>
      </Panel>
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
