interface SectionHeaderProps {
  id: string
  number: string
  theme: string
  title: string
  description: string
}

export function SectionHeader({
  id,
  number,
  theme,
  title,
  description,
}: SectionHeaderProps) {
  return (
    <header className="section__header">
      <p className="section__kicker">
        <span className="section__number tabular">{number}</span>
        <span className="section__theme">{theme}</span>
      </p>
      <h2 className="section__title" id={id}>
        {title}
      </h2>
      <p className="section__description">{description}</p>
    </header>
  )
}
