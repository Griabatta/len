import type { ReactNode } from 'react'
import type { AppSection } from '../../types/section'
import { SectionHeader } from './SectionHeader'

interface SectionProps {
  section: AppSection
  children: ReactNode
  info?: ReactNode
}

export function Section({ section, children, info }: SectionProps) {
  return (
    <section className="section" id={section.id} aria-labelledby={`${section.id}-title`}>
      <SectionHeader
        id={`${section.id}-title`}
        number={section.number}
        theme={section.theme}
        title={section.title}
        description={section.description}
      />
      <div className="section__work">{children}</div>
      {info}
    </section>
  )
}
