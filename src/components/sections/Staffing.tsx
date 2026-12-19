import { getSection } from '../../data/sections'
import { pageModel } from '../../selectors'
import { Section } from '../layout/Section'
import { InfoCard } from '../ui/InfoCard'
import { Panel } from '../ui/Panel'

const section = getSection('staffing')

export function Staffing() {
  const { staffing } = pageModel

  return (
    <Section
      section={section}
      info={
        <InfoCard title="Оценка, не график">
          Годовая численность — оценка с учётом отпуска и больничных. Это не
          готовое расписание смен.
        </InfoCard>
      }
    >
      <div className="split">
        <Panel title="Параметры">
          <div className="stack">
            <div className="field-row">
              <p className="field-row__label">Полезные часы в день</p>
              <p className="field-row__value">{staffing.usefulHoursPerDay}</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Полезные часы сотрудника за смену</p>
              <p className="field-row__value">{staffing.usefulHoursPerEmployee}</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Сотрудников нужно в день</p>
              <p className="field-row__value">{staffing.employeesPerDay}</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Смен нужно в неделю</p>
              <p className="field-row__value">{staffing.shiftsPerWeek}</p>
            </div>
          </div>
        </Panel>
        <Panel title="Базовая численность">
          <div className="stack">
            <div className="field-row">
              <p className="field-row__label">Своя команда 5/2</p>
              <p className="field-row__value">{staffing.fiveTwoHeadcount}</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Своя команда 6/1</p>
              <p className="field-row__value">{staffing.sixOneHeadcount}</p>
            </div>
          </div>
        </Panel>
      </div>
      <Panel title="Годовая оценка численности" meta="отпуск и больничные">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Больничные дни</th>
                <th>5/2</th>
                <th>6/1</th>
              </tr>
            </thead>
            <tbody>
              {staffing.annualRows.map((row) => (
                <tr key={row.sickDays}>
                  <td>{row.sickDays}</td>
                  <td>{row.fiveTwo}</td>
                  <td>{row.sixOne}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </Section>
  )
}
