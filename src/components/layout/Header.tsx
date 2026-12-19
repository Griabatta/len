import { SECTIONS } from '../../data/sections'
import { pageModel } from '../../selectors'

export function Header() {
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
            <strong className="tabular">{pageModel.periodLabel}</strong>
          </p>
        </div>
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
