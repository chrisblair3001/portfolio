// A row of short labels (tools, test counts, tech names) set as one mono line with slashes between
// them, so they read as a list of names rather than as buttons. Each slash stays with the label
// before it, so a wrapped line never starts with one.
export default function MonoTags({
  items,
  size = 'md',
  className = '',
}: {
  items: string[]
  size?: 'sm' | 'md'
  className?: string
}) {
  return (
    <span
      className={`flex flex-wrap items-baseline font-mono leading-[1.6] font-medium tracking-[0.06em] text-muted uppercase ${
        size === 'sm' ? 'text-[11px]' : 'text-[13px]'
      } ${className}`}
    >
      {items.map((item, i) => (
        <span key={item} className="whitespace-nowrap">
          {item}
          {i < items.length - 1 && (
            <span aria-hidden className={`text-[#4a4643] ${size === 'sm' ? 'px-2' : 'px-2.5'}`}>
              /
            </span>
          )}
        </span>
      ))}
    </span>
  )
}
