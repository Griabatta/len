import { getSection } from '../../data/sections'
import { pageModel } from '../../selectors'
import {
  buildFunnelView,
  buildPeriodView,
  type FunnelKind,
} from '../../selectors/controlsView'
import { monthName } from '../../selectors/format'
import { useStaffingCalculator } from '../../state/staffingCalculatorStore'
import { Section } from '../layout/Section'
import { FlowChart } from '../ui/FlowChart'
import { FunnelChart } from '../ui/FunnelChart'
import { InfoCard } from '../ui/InfoCard'
import { Panel } from '../ui/Panel'
import { SegmentedControl } from '../ui/SegmentedControl'

const section = getSection('traffic')

const FUNNEL_OPTIONS: { value: FunnelKind; label: string }[] = [
  { value: 'warm', label: 'Тёплые контакты' },
  { value: 'hot', label: 'Горячие заявки' },
]

export function Traffic() {
  const { traffic } = pageModel
  const { periodMonth, funnelKind, setFunnelKind } = useStaffingCalculator()
  const period = buildPeriodView(periodMonth)
  const funnel = buildFunnelView(funnelKind)

  return (
    <Section
      section={section}
      info={
        <InfoCard title="Пиковое окно">
          {traffic.evenDistributionNote}
        </InfoCard>
      }
    >
      <Panel title="Выбранный период" meta={period.label}>
        <div className="stack">
          <div className="field-row">
            <p className="field-row__label">Тёплые контакты в день</p>
            <p className="field-row__value">{period.warmContacts}</p>
          </div>
          <div className="field-row">
            <p className="field-row__label">Горячие заявки в день</p>
            <p className="field-row__value">{period.hotRequests}</p>
          </div>
          <div className="field-row">
            <p className="field-row__label">Доля горячих заявок</p>
            <p className="field-row__value">{period.hotShare}</p>
          </div>
        </div>
      </Panel>
      <Panel title="Динамика обращений" meta={period.label}>
        <FlowChart
          points={traffic.chart}
          selectedLabel={monthName(periodMonth)}
        />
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
      <Panel title="Воронка обращений" meta={funnel.title}>
        <div className="stack-lg">
          <SegmentedControl
            label="Тип воронки"
            value={funnelKind}
            options={FUNNEL_OPTIONS}
            onChange={setFunnelKind}
          />
          <FunnelChart stages={funnel.stages} />
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Этап</th>
                  <th>Количество</th>
                  <th>Конверсия от базы</th>
                  <th>Конверсия от предыдущего</th>
                  <th>Потери</th>
                </tr>
              </thead>
              <tbody>
                {funnel.stages.map((stage) => (
                  <tr key={stage.id}>
                    <td>{stage.label}</td>
                    <td>{stage.count}</td>
                    <td>{stage.conversionFromBase}</td>
                    <td>{stage.conversionFromPrevious}</td>
                    <td>{stage.loss}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Panel>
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
