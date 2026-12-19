import { getSection } from '../../data/sections'
import { pageModel } from '../../selectors'
import { Section } from '../layout/Section'
import { FlowChart } from '../ui/FlowChart'
import { InfoCard } from '../ui/InfoCard'
import { Panel } from '../ui/Panel'

const section = getSection('traffic')

export function Traffic() {
  const { traffic } = pageModel

  return (
    <Section
      section={section}
      info={
        <InfoCard title="Пиковое окно">
          {traffic.evenDistributionNote}
        </InfoCard>
      }
    >
      <Panel title="Динамика обращений" meta="июнь, июль, август">
        <FlowChart points={traffic.chart} />
      </Panel>
      <InfoCard title="Разные условия наблюдения">
        {traffic.observationNote}
      </InfoCard>
      <div className="split">
        <Panel title="Тёплые контакты">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Период</th>
                  <th>Было</th>
                  <th>Стало</th>
                  <th>Изменение</th>
                  <th>Отн. изм.</th>
                </tr>
              </thead>
              <tbody>
                {traffic.warmChanges.map((row) => (
                  <tr key={row.period}>
                    <td>{row.period}</td>
                    <td>{row.previous}</td>
                    <td>{row.current}</td>
                    <td>{row.absoluteChange}</td>
                    <td>{row.relativeChange}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Горячие заявки" meta="июнь–август">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Период</th>
                  <th>Было</th>
                  <th>Стало</th>
                  <th>Изменение</th>
                  <th>Отн. изм.</th>
                </tr>
              </thead>
              <tbody>
                {traffic.hotChanges.map((row) => (
                  <tr key={row.period}>
                    <td>{row.period}</td>
                    <td>{row.previous}</td>
                    <td>{row.current}</td>
                    <td>{row.absoluteChange}</td>
                    <td>{row.relativeChange}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
      <div className="split">
        <Panel title="Распределение потока">
          <div className="stack">
            <div className="field-row">
              <p className="field-row__label">Доля контактов в окне</p>
              <p className="field-row__value">{traffic.eveningShare}</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Окно пиковой нагрузки</p>
              <p className="field-row__value">{traffic.eveningWindow}</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Длительность пика</p>
              <p className="field-row__value">{traffic.peakLoadDuration} дн.</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Рабочие дни отдела</p>
              <p className="field-row__value">{traffic.departmentDays} дн. в неделю</p>
            </div>
          </div>
        </Panel>
        <Panel title="Нагрузка пикового окна">
          <div className="stack">
            <div className="field-row">
              <p className="field-row__label">Средний день, контакты в окне</p>
              <p className="field-row__value">{traffic.averageDayPeakContacts}</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Средний день, в час</p>
              <p className="field-row__value">{traffic.averageDayPeakPerHour}</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Максимальный день, контакты в окне</p>
              <p className="field-row__value">{traffic.maximumDayPeakContacts}</p>
            </div>
            <div className="field-row">
              <p className="field-row__label">Максимальный день, в час</p>
              <p className="field-row__value">{traffic.maximumDayPeakPerHour}</p>
            </div>
          </div>
        </Panel>
      </div>
    </Section>
  )
}
