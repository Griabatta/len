import type { ReactNode } from 'react'

interface InfoCardProps {
  title: string
  children: ReactNode
}

export function InfoCard({ title, children }: InfoCardProps) {
  return (
    <aside className="info-card">
      <p className="info-card__title">{title}</p>
      <div className="info-card__body">{children}</div>
    </aside>
  )
}
