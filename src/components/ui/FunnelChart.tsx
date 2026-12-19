import type { FunnelStageView } from '../../selectors/controlsView'

export function FunnelChart({ stages }: { stages: FunnelStageView[] }) {
  return (
    <div className="funnel-chart" role="img" aria-label="Воронка обращений">
      {stages.map((stage) => (
        <div className="funnel-chart__row" key={stage.id}>
          <p className="funnel-chart__label">{stage.label}</p>
          <div className="funnel-chart__track">
            <div
              className="funnel-chart__bar"
              style={{ width: `${stage.widthPercent}%` }}
            />
          </div>
          <p className="funnel-chart__value">{stage.count}</p>
        </div>
      ))}
    </div>
  )
}
