import { Card } from './Card'

interface KpiCardProps {
  label: string
  value: string
  note?: string
}

export function KpiCard({ label, value, note }: KpiCardProps) {
  return (
    <Card className="kpi-card">
      <p className="kpi-card__label">{label}</p>
      <p className="kpi-card__value tabular">{value}</p>
      {note ? <p className="kpi-card__note">{note}</p> : null}
    </Card>
  )
}
