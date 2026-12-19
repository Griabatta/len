import type { ChartPoint } from '../../selectors/pageModel'

interface FlowChartProps {
  points: ChartPoint[]
  selectedLabel?: string
}

export function FlowChart({ points, selectedLabel }: FlowChartProps) {
  const width = 640
  const height = 280
  const padding = { top: 16, right: 12, bottom: 36, left: 36 }
  const plotWidth = width - padding.left - padding.right
  const plotHeight = height - padding.top - padding.bottom
  const maxValue = Math.max(...points.flatMap((point) => [point.warm, point.hot]), 1)
  const groupWidth = plotWidth / points.length
  const barWidth = Math.min(28, groupWidth / 4)

  return (
    <div className="flow-chart">
      <svg
        className="flow-chart__svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Тёплые контакты и горячие заявки по месяцам"
      >
        {points.map((point, index) => {
          const groupX = padding.left + index * groupWidth
          const warmHeight = (point.warm / maxValue) * plotHeight
          const hotHeight = (point.hot / maxValue) * plotHeight
          const warmX = groupX + groupWidth / 2 - barWidth - 4
          const hotX = groupX + groupWidth / 2 + 4
          const baseline = padding.top + plotHeight

          const selected = selectedLabel === point.label

          return (
            <g key={point.label} opacity={selected || !selectedLabel ? 1 : 0.35}>
              <rect
                className="flow-chart__bar flow-chart__bar--warm"
                x={warmX}
                y={baseline - warmHeight}
                width={barWidth}
                height={warmHeight}
              />
              <rect
                className="flow-chart__bar flow-chart__bar--hot"
                x={hotX}
                y={baseline - hotHeight}
                width={barWidth}
                height={hotHeight}
              />
              <text
                className="flow-chart__value"
                x={warmX + barWidth / 2}
                y={baseline - warmHeight - 6}
                textAnchor="middle"
              >
                {point.warm}
              </text>
              <text
                className="flow-chart__value"
                x={hotX + barWidth / 2}
                y={baseline - hotHeight - 6}
                textAnchor="middle"
              >
                {point.hot}
              </text>
              <text
                className="flow-chart__label"
                x={groupX + groupWidth / 2}
                y={height - 12}
                textAnchor="middle"
              >
                {point.label}
              </text>
            </g>
          )
        })}
      </svg>
      <ul className="flow-chart__legend">
        <li>
          <span className="flow-chart__swatch flow-chart__swatch--warm" />
          Тёплые контакты в день
        </li>
        <li>
          <span className="flow-chart__swatch flow-chart__swatch--hot" />
          Горячие заявки в день
        </li>
      </ul>
    </div>
  )
}
