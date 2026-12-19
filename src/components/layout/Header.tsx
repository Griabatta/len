import { sourceData } from '../../data'
import { SECTIONS } from '../../data/sections'
import { buildPeriodView } from '../../selectors/controlsView'
import { monthName } from '../../selectors/format'
import { useStaffingCalculator } from '../../state/staffingCalculatorStore'
import { SegmentedControl } from '../ui/SegmentedControl'

const PERIOD_OPTIONS = sourceData.appealFlow.map((item) => ({
  value: item.month,
  label: `${monthName(item.month)} ${item.year}`,
}))

export function Header() {
  const { periodMonth, setPeriodMonth } = useStaffingCalculator()
  const period = buildPeriodView(periodMonth)

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <div className="site-header__brand-row">
          <div className="site-header__brand">
            <p className="site-header__title">SupportPlan</p>
            <p className="site-header__subtitle">
              Аналитика для управленческих решений
            </p>
          </div>
          <p className="site-header__period">
            Период анализа:{' '}
            <strong className="tabular">{period.label}</strong>
          </p>
        </div>
        <SegmentedControl
          label="Период анализа"
          value={periodMonth}
          options={PERIOD_OPTIONS}
          onChange={setPeriodMonth}
        />
        <nav className="section-nav" aria-label="Разделы">
          {SECTIONS.map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.number} {section.navLabel}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
