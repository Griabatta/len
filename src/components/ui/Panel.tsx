import type { ReactNode } from 'react'

interface PanelProps {
  title: string
  meta?: string
  children: ReactNode
  className?: string
}

export function Panel({ title, meta, children, className }: PanelProps) {
  const classes = className ? `panel ${className}` : 'panel'

  return (
    <section className={classes}>
      <div className="panel__head">
        <h3 className="panel__title">{title}</h3>
        {meta ? <p className="panel__meta">{meta}</p> : null}
      </div>
      <div className="panel__body">{children}</div>
    </section>
  )
}
