import { getSection } from '../../data/sections'
import type { FinanceInputs } from '../../data/financeDefaults'
import type { FinanceModelView } from '../../selectors/financeView'
import { useStaffingCalculator } from '../../state/staffingCalculatorStore'
import { Section } from '../layout/Section'
import { Card } from '../ui/Card'
import { InfoCard } from '../ui/InfoCard'
import { Panel } from '../ui/Panel'

const section = getSection('finance')

const inputFields: { field: keyof FinanceInputs; label: string }[] = [
  { field: 'netSalary', label: 'Желаемая зарплата на руки, ₽ в месяц' },
  { field: 'personalTaxRate', label: 'НДФЛ, %' },
  { field: 'insuranceRate', label: 'Страховые взносы работодателя, %' },
  { field: 'dmsPerEmployee', label: 'ДМС на сотрудника, ₽ в месяц' },
  { field: 'otherEmployeeCosts', label: 'Прочие расходы на сотрудника, ₽ в месяц' },
  { field: 'fixedTeamCosts', label: 'Постоянные расходы команды, ₽ в месяц' },
  { field: 'outsourcingCost', label: 'Стоимость аутсорсинга, ₽ в месяц' },
  { field: 'monthlyBudget', label: 'Доступный месячный бюджет, ₽' },
]

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="field-row">
      <p className="field-row__label">{label}</p>
      <p className="field-row__value">{value}</p>
    </div>
  )
}

function ModelCard({ model }: { model: FinanceModelView }) {
  return (
    <Card title={model.title}>
      <div className="stack">
        <ResultRow label="Численность" value={model.headcount} />
        <ResultRow label="Стоимость в месяц" value={model.monthlyCost} />
        <ResultRow label="Стоимость в год" value={model.annualCost} />
        {model.monthlyDifference ? (
          <ResultRow label="Разница в месяц" value={model.monthlyDifference} />
        ) : null}
        {model.annualDifference ? (
          <ResultRow label="Разница в год" value={model.annualDifference} />
        ) : null}
        {model.changeLabel ? <p className="calc-explain">{model.changeLabel}</p> : null}
        {model.budgetLabel ? <p className="calc-explain">{model.budgetLabel}</p> : null}
      </div>
    </Card>
  )
}

export function Finance() {
  const { financeInputs, financeEvaluation, setFinanceInput } =
    useStaffingCalculator()
  const view = financeEvaluation.ok ? financeEvaluation.view : null

  return (
    <Section
      section={section}
      info={
        <InfoCard title="Как считается стоимость">
          НДФЛ удерживается из начисленной зарплаты. Страховые взносы — дополнительный
          расход работодателя. Отпускные отдельно к 12 месячным окладам не
          добавляются. Ставки IT-аккредитации автоматически не применяются.
        </InfoCard>
      }
    >
      <Panel title="Параметры" meta="пустые поля не считаются нулём">
        <div className="finance-inputs">
          {inputFields.map(({ field, label }) => (
            <label className="calc-field" key={field}>
              <span className="calc-field__label">{label}</span>
              <input
                className="calc-field__input"
                inputMode="decimal"
                value={financeInputs[field]}
                onChange={(event) => setFinanceInput(field, event.target.value)}
              />
            </label>
          ))}
        </div>
      </Panel>
      {financeEvaluation.ok ? null : (
        <p className="calc-error">{financeEvaluation.error}</p>
      )}
      <Panel title="Стоимость одного сотрудника">
        {view?.employee ? (
          <div className="stack">
            <ResultRow label="Зарплата на руки" value={view.employee.netSalary} />
            <ResultRow label="Начисленная зарплата" value={view.employee.grossSalary} />
            <ResultRow label="НДФЛ" value={view.employee.ndfl} />
            <ResultRow label="Страховые взносы" value={view.employee.insurance} />
            <ResultRow label="ДМС" value={view.employee.dmsPerEmployee} />
            <ResultRow
              label="Прочие расходы на сотрудника"
              value={view.employee.otherEmployeeCosts}
            />
            <ResultRow
              label="Полная стоимость сотрудника"
              value={view.employee.fullEmployeeCost}
            />
          </div>
        ) : (
          <p className="placeholder">
            {view?.employeePending ?? 'Нет расчёта'}
          </p>
        )}
      </Panel>
      <Panel title="Сравнение моделей" meta="годовая численность из раздела 04">
        {view?.fiveTwo && view.sixOne ? (
          <div className="model-grid">
            <ModelCard model={view.fiveTwo} />
            <ModelCard model={view.sixOne} />
            {view.outsourcing ? (
              <ModelCard model={view.outsourcing} />
            ) : (
              <Card title="Текущий аутсорсинг">
                <p className="placeholder">
                  {view.comparisonNote ?? 'Стоимость аутсорсинга не указана.'}
                </p>
              </Card>
            )}
          </div>
        ) : (
          <p className="placeholder">{view?.modelsPending ?? 'Нет расчёта'}</p>
        )}
      </Panel>
      <Panel title="Итоги">
        {view?.fiveTwo && view.sixOne ? (
          <div className="stack">
            <ResultRow
              label="5/2, стоимость в месяц"
              value={view.fiveTwo.monthlyCost}
            />
            <ResultRow
              label="5/2, стоимость в год"
              value={view.fiveTwo.annualCost}
            />
            <ResultRow
              label="6/1, стоимость в месяц"
              value={view.sixOne.monthlyCost}
            />
            <ResultRow
              label="6/1, стоимость в год"
              value={view.sixOne.annualCost}
            />
            {view.outsourcing ? (
              <>
                <ResultRow
                  label="Аутсорсинг, стоимость в месяц"
                  value={view.outsourcing.monthlyCost}
                />
                <ResultRow
                  label="Аутсорсинг, стоимость в год"
                  value={view.outsourcing.annualCost}
                />
              </>
            ) : (
              <p className="calc-explain">{view.comparisonNote}</p>
            )}
            {view.budgetNote ? (
              <p className="calc-explain">{view.budgetNote}</p>
            ) : null}
          </div>
        ) : (
          <p className="placeholder">{view?.modelsPending ?? 'Нет расчёта'}</p>
        )}
      </Panel>
    </Section>
  )
}
