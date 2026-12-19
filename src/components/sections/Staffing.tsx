import { getSection } from '../../data/sections'
import { staffingCalculatorDefaults } from '../../data/staffingCalculatorDefaults'
import { formatNumber } from '../../selectors/format'
import { useStaffingCalculator } from '../../state/staffingCalculatorStore'
import { Section } from '../layout/Section'
import { Card } from '../ui/Card'
import { InfoCard } from '../ui/InfoCard'
import { Panel } from '../ui/Panel'

const section = getSection('staffing')

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="field-row">
      <p className="field-row__label">{label}</p>
      <p className="field-row__value">{value}</p>
    </div>
  )
}

export function Staffing() {
  const { inputs, evaluation, setInput } = useStaffingCalculator()
  const view = evaluation.ok ? evaluation.view : null

  return (
    <Section
      section={section}
      info={
        <InfoCard title="Оценка, не график">
          Годовая численность учитывает {formatNumber(staffingCalculatorDefaults.vacationCalendarDays)} дней
          отпуска и больничные. Это оценка, а не готовое расписание смен.
        </InfoCard>
      }
    >
      <div className="split staffing-calculator">
        <Panel title="Параметры" meta="пересчёт сразу">
          <div className="stack">
            <label className="calc-field">
              <span className="calc-field__label">Полезная дневная нагрузка, часы</span>
              <input
                className="calc-field__input"
                inputMode="decimal"
                value={inputs.usefulHoursPerDay}
                onChange={(event) => setInput('usefulHoursPerDay', event.target.value)}
              />
              <span className="calc-field__hint">
                Исходное значение — {formatNumber(staffingCalculatorDefaults.usefulHoursPerDay)} часов в день.
              </span>
            </label>
            <label className="calc-field">
              <span className="calc-field__label">Полезные часы сотрудника за смену</span>
              <input
                className="calc-field__input"
                inputMode="decimal"
                value={inputs.usefulHoursPerShift}
                onChange={(event) => setInput('usefulHoursPerShift', event.target.value)}
              />
              <span className="calc-field__hint">
                Исходное значение — {formatNumber(staffingCalculatorDefaults.usefulHoursPerShift)} часов.
              </span>
            </label>
            <label className="calc-field">
              <span className="calc-field__label">Больничные дни на сотрудника в год</span>
              <input
                className="calc-field__input"
                inputMode="decimal"
                value={inputs.sickCalendarDaysPerYear}
                onChange={(event) =>
                  setInput('sickCalendarDaysPerYear', event.target.value)
                }
              />
              <span className="calc-field__hint">
                Значение по умолчанию — {formatNumber(staffingCalculatorDefaults.sickCalendarDaysPerYear)} календарных дней.
              </span>
            </label>
            <div className="calc-field calc-field--fixed">
              <p className="calc-field__label">Отпуск, календарные дни</p>
              <p className="calc-field__fixed-value">
                {formatNumber(staffingCalculatorDefaults.vacationCalendarDays)}
              </p>
              <span className="calc-field__hint">
                Отпуск зафиксирован и не меняется в калькуляторе.
              </span>
            </div>
          </div>
        </Panel>
        <Panel title="Результаты" meta="5/2 и 6/1">
          {view ? (
            <div className="stack-lg">
              <p className="calc-explain">
                Ежедневное покрытие — округление нагрузки вверх. Недельные смены
                равны покрытию, умноженному на 7 дней.
              </p>
              <div className="model-grid staffing-results">
                <Card title="График 5/2">
                  <div className="stack">
                    <ResultRow
                      label="Ежедневное покрытие"
                      value={view.fiveTwo.dailyCoverage}
                    />
                    <ResultRow
                      label="Базовая численность"
                      value={view.fiveTwo.baseHeadcount}
                    />
                    <ResultRow
                      label="Годовая численность с отпуском и больничными"
                      value={view.fiveTwo.annualHeadcount}
                    />
                    <ResultRow
                      label="Дополнительный резерв"
                      value={view.fiveTwo.extraReserve}
                    />
                  </div>
                </Card>
                <Card title="График 6/1">
                  <div className="stack">
                    <ResultRow
                      label="Ежедневное покрытие"
                      value={view.sixOne.dailyCoverage}
                    />
                    <ResultRow
                      label="Базовая численность"
                      value={view.sixOne.baseHeadcount}
                    />
                    <ResultRow
                      label="Годовая численность с отпуском и больничными"
                      value={view.sixOne.annualHeadcount}
                    />
                    <ResultRow
                      label="Дополнительный резерв"
                      value={view.sixOne.extraReserve}
                    />
                  </div>
                </Card>
              </div>
            </div>
          ) : (
            <p className="calc-error">
              {evaluation.ok ? 'Нет расчёта' : evaluation.error}
            </p>
          )}
        </Panel>
      </div>
    </Section>
  )
}
