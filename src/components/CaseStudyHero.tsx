import type { CaseStudy } from '../data/caseStudyTypes'

// The top of a case study: a three-line TL;DR and the impact numbers, in one panel, so the whole
// story is on screen before the long read starts. It only shows for studies that have a `tldr`.

const LABEL = 'font-mono text-xs font-medium tracking-[0.06em] text-label uppercase'

type CaseStudyHeroProps = Pick<CaseStudy, 'tldr' | 'metrics' | 'facts'>

export default function CaseStudyHero({ tldr, metrics, facts }: CaseStudyHeroProps) {
  if (!tldr) return null

  const rows = [
    { label: 'The problem', text: tldr.problem },
    { label: 'What I did', text: tldr.approach },
    { label: 'The result', text: tldr.result },
  ]

  return (
    <section
      aria-label="Summary and impact"
      className="overflow-hidden rounded-2xl border border-hairline bg-[#171615]"
    >
      <div className="grid grid-cols-1 gap-8 p-6 sm:p-10 lg:grid-cols-3 lg:gap-12">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col gap-3">
            <p className={LABEL}>{row.label}</p>
            <p className="text-base leading-[1.6] text-heading sm:text-[17px]">{row.text}</p>
          </div>
        ))}
      </div>

      {metrics && metrics.length > 0 && (
        <div className="border-t border-hairline">
          <div className="flex items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8">
            <p className={LABEL}>Impact</p>
            {facts && facts.length > 0 && (
              <p className={`${LABEL} hidden sm:block`}>
                {facts.map((fact) => `${fact.label}: ${fact.value}`).join('  ·  ')}
              </p>
            )}
          </div>
          <dl
            style={{ '--cols': Math.min(metrics.length, 5) } as React.CSSProperties}
            className="grid grid-cols-2 gap-px p-px pt-6 sm:grid-cols-3 md:grid-cols-[repeat(var(--cols),minmax(0,1fr))] [&>div:last-child:nth-child(odd)]:col-span-2 sm:[&>div:last-child:nth-child(odd)]:col-span-1"
          >
            {metrics.map((metric) => (
              <div key={metric.label} className="flex flex-col gap-2 px-6 pt-2 pb-8 sm:px-10 md:px-6 md:first:pl-10">
                <dt className="order-2 text-sm text-muted">{metric.label}</dt>
                <dd className="order-1 bg-[linear-gradient(93deg,var(--color-g1)_0%,var(--color-g2)_58%,var(--color-g3)_100%)] bg-clip-text font-display text-[44px] leading-[1.05] font-bold tracking-[-0.045em] text-transparent sm:text-5xl">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  )
}
