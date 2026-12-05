import {
  BookOpen,
  ListChecks,
  Bell,
  Bookmark,
  Bot,
  Brain,
  CalendarClock,
  Check,
  Files,
  FolderKanban,
  Globe,
  Headphones,
  Image,
  Key,
  Link,
  List,
  Lock,
  MessageSquare,
  Mic,
  Monitor,
  MousePointerClick,
  Presentation,
  Puzzle,
  Search,
  Share2,
  Sheet,
  ShieldCheck,
  SkipForward,
  SlidersHorizontal,
  Smartphone,
  Star,
  Telescope,
  UserCheck,
  Users,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { CaseStudyBlock, CaseStudyScreen, IconName, VisualName } from '../data/caseStudyTypes'
import { useState } from 'react'
import CaseStudyVideo from './CaseStudyVideo'
import ExpandableImage from './ExpandableImage'
import Lightbox from './Lightbox'
import ZoomImage from './ZoomImage'
import HScroll from './HScroll'
import StackBlock from './StackBlock'

// The deck-style building blocks of a case study chapter. Every piece of text here is real HTML, and
// every picture is a cropped screen, so the page reads like the slides without being pictures of them.

const SUB = 'font-mono text-xs font-medium tracking-[0.06em] text-label uppercase'
const PANEL = 'rounded-2xl border border-hairline bg-[#181716]'
const PHONE_SHADOW = 'drop-shadow-[0_24px_36px_rgb(0_0_0/0.45)]'
const GRADIENT = 'bg-[linear-gradient(93deg,var(--color-g1)_0%,var(--color-g2)_58%,var(--color-g3)_100%)]'

const ICONS: Record<IconName, LucideIcon> = {
  star: Star,
  key: Key,
  search: Search,
  wrench: Wrench,
  users: Users,
  zap: Zap,
  list: List,
  chat: MessageSquare,
  link: Link,
  lock: Lock,
  headphones: Headphones,
  globe: Globe,
  mic: Mic,
  image: Image,
  bookmark: Bookmark,
  skip: SkipForward,
  sliders: SlidersHorizontal,
  calendar: CalendarClock,
  telescope: Telescope,
  folder: FolderKanban,
  presentation: Presentation,
  sheet: Sheet,
  files: Files,
  brain: Brain,
  bot: Bot,
  userCheck: UserCheck,
  pointer: MousePointerClick,
  share: Share2,
  puzzle: Puzzle,
  monitor: Monitor,
  phone: Smartphone,
  shield: ShieldCheck,
  bell: Bell,
  listChecks: ListChecks,
  book: BookOpen,
}

// Abstract UI sketches for cards: a few shapes that suggest the idea without being a screenshot.
function Visual({ name }: { name: VisualName }) {
  const bar = 'rounded-full bg-[#4a4642]'
  return (
    <div
      aria-hidden
      className="flex h-[130px] items-center justify-center overflow-hidden rounded-2xl border border-hairline bg-[#22201e] px-4"
    >
      {name === 'tasks' && (
        <div className="flex gap-5">
          {[true, true, false].map((done, i) =>
            done ? (
              <span key={i} className="flex size-14 items-center justify-center rounded-full bg-[#f7f5f2]">
                <Check className="size-7 text-bg" strokeWidth={3.5} />
              </span>
            ) : (
              <span key={i} className="size-14 rounded-full border-[3px] border-border" />
            ),
          )}
        </div>
      )}
      {name === 'activity' && (
        <div className="flex items-center gap-5">
          <span className="size-14 rounded-full bg-[#f7f5f2]" />
          <div className="flex flex-col gap-3">
            <span className={`${bar} h-3.5 w-[150px]`} />
            <span className={`${bar} h-3.5 w-[100px]`} />
          </div>
          <span className="size-7 rounded-lg bg-[#4a4642]" />
        </div>
      )}
      {name === 'recs' && (
        <div className="flex items-center gap-3">
          <span className="h-[84px] w-8 rounded-2xl bg-[#2e2b29]" />
          <div className="flex h-[84px] w-[230px] items-center gap-4 rounded-2xl bg-[#4a4642] px-5">
            <span className="size-12 shrink-0 rounded-full bg-[#f7f5f2]" />
            <div className="flex flex-col gap-2.5">
              <span className="h-3 w-[110px] rounded-full bg-[#cfcac4]" />
              <span className="h-3 w-[70px] rounded-full bg-[#cfcac4]" />
            </div>
          </div>
          <span className="h-[84px] w-8 rounded-2xl bg-[#2e2b29]" />
        </div>
      )}
      {name === 'shapes' && (
        <div className="flex gap-6">
          <span className="size-16 bg-[#4f6a84]" />
          <span className="size-16 rounded-full bg-[#e59a93]" />
        </div>
      )}
      {name === 'palette' && (
        <div className="flex gap-4">
          {[
            ['Graphite', '#24272B'],
            ['Slate', '#4F6A84'],
            ['Rose', '#E59A93'],
          ].map(([label, hex]) => (
            <div key={hex} className="flex flex-col gap-2">
              <span className="size-14 border border-hairline" style={{ background: hex }} />
              <span className="font-mono text-[10px] leading-tight text-label">
                {label}
                <br />
                {hex}
              </span>
            </div>
          ))}
        </div>
      )}
      {name === 'nav' && (
        <div className="flex gap-4">
          {[false, true, false, false, false].map((on, i) => (
            <span key={i} className={`size-11 rounded-full ${on ? 'bg-[#f7f5f2]' : 'border-[3px] border-border'}`} />
          ))}
        </div>
      )}
    </div>
  )
}

function Block({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      {title && <p className={SUB}>{title}</p>}
      {children}
    </div>
  )
}

function Quote({ text, by }: { text: string; by: string }) {
  return (
    <figure className="flex flex-col gap-4 border-l-2 border-accent pl-6">
      <blockquote className="font-display text-xl leading-[1.35] font-medium tracking-[-0.01em] text-heading sm:text-2xl">
        “{text}”
      </blockquote>
      <figcaption className="text-sm text-muted">{by}</figcaption>
    </figure>
  )
}

function Caption({ screen }: { screen: CaseStudyScreen }) {
  if (!screen.caption && !screen.badge) return null
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {screen.caption && <p className="text-sm font-medium text-heading">{screen.caption}</p>}
      {screen.badge && (
        <span className="rounded-full border border-ink px-2.5 py-0.5 text-[11px] font-medium text-heading">
          {screen.badge}
        </span>
      )}
    </div>
  )
}

// Wide boards side by side, each with a title and a note under it. Column widths follow each
// board's shape, so the boards share one height and the text below starts on one line.
function WideFeatures({ block }: { block: Extract<CaseStudyBlock, { kind: 'features' }> }) {
  const [ratios, setRatios] = useState<(number | undefined)[]>([])
  const ready = ratios.filter(Boolean).length === block.items.length
  return (
    <Block title={block.title}>
      <div
        className="grid grid-cols-1 gap-10 md:grid-cols-[var(--cols)] md:gap-8"
        style={
          {
            '--cols': ready ? ratios.map((r) => `minmax(0, ${r}fr)`).join(' ') : 'repeat(2, minmax(0, 1fr))',
          } as React.CSSProperties
        }
      >
        {block.items.map((item, i) => (
          <div key={item.src} className="flex flex-col gap-5">
            <ZoomImage
              src={item.src}
              alt={item.alt}
              className="h-auto w-full rounded-xl"
              onLoad={(e) => {
                const { naturalWidth: w, naturalHeight: h } = e.currentTarget
                if (w && h) setRatios((r) => Object.assign([...r], { [i]: w / h }))
              }}
            />
            <div className="flex flex-col gap-2">
              <p className="font-display text-2xl font-bold tracking-[-0.03em] text-heading">{item.title}</p>
              <p className="text-base leading-[1.6] text-muted">{item.body}</p>
            </div>
          </div>
        ))}
      </div>
    </Block>
  )
}

function Screens({ block }: { block: Extract<CaseStudyBlock, { kind: 'screens' }> }) {
  const { screens, scroll, height = 380, variant = 'phone' } = block
  const wide = variant === 'wide'
  const columns = block.columns ?? screens.length
  const [open, setOpen] = useState<number | null>(null)
  // Each screen's width / height, filled in as the images load. A wide row without a crop gives its
  // columns widths in proportion to these, so every screen in the row ends up the same height and
  // the captions line up, with nothing cropped.
  const [ratios, setRatios] = useState<(number | undefined)[]>([])
  const justified = wide && !block.aspect && screens.length > 1 && ratios.filter(Boolean).length === screens.length
  const onLoad = (i: number) => (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth: w, naturalHeight: h } = e.currentTarget
    if (w && h) setRatios((r) => Object.assign([...r], { [i]: w / h }))
  }

  const lightbox = open !== null && (
    <Lightbox images={screens} index={open} onClose={() => setOpen(null)} onNavigate={setOpen} />
  )

  if (scroll) {
    return (
      <>
        <HScroll>
          {screens.map((screen, i) => (
            <figure key={screen.src} className="flex shrink-0 flex-col items-center gap-4">
              <ExpandableImage
                src={screen.src}
                alt={screen.alt}
                onClick={() => setOpen(i)}
                style={{ height }}
                className={wide ? 'w-auto rounded-md border border-hairline' : `w-auto ${PHONE_SHADOW}`}
              />
              <Caption screen={screen} />
            </figure>
          ))}
        </HScroll>
        {lightbox}
      </>
    )
  }

  // A fitted row: every screen shares the width evenly. On a narrow window it becomes a slider.
  return (
    <>
      <div
        className="no-scrollbar flex gap-6 overflow-x-auto pb-2 md:grid md:overflow-visible"
        style={{
          gridTemplateColumns: justified
            ? ratios.map((r) => `minmax(0, ${r}fr)`).join(' ')
            : `repeat(${columns}, minmax(0, 1fr))`,
        }}
      >
        {screens.map((screen, i) => (
          <figure
            key={screen.src}
            className={`flex shrink-0 flex-col items-center gap-4 md:basis-auto ${wide ? 'basis-[85%]' : 'basis-[200px]'}`}
          >
            <ExpandableImage
              src={screen.src}
              alt={screen.alt}
              onClick={() => setOpen(i)}
              onLoad={onLoad(i)}
              style={wide && block.aspect ? { aspectRatio: block.aspect } : undefined}
              className={
                wide
                  ? `h-auto w-full rounded-md border border-hairline ${block.aspect ? 'object-cover object-left-top' : ''}`
                  : `h-auto w-full max-w-[300px] ${PHONE_SHADOW}`
              }
            />
            <Caption screen={screen} />
          </figure>
        ))}
      </div>
      {lightbox}
    </>
  )
}

export function BlockView({ block }: { block: CaseStudyBlock }) {
  switch (block.kind) {
    case 'statement':
      return (
        <div className={`${PANEL} flex flex-col gap-6 p-8 sm:p-14`}>
          {block.eyebrow && <p className={SUB}>{block.eyebrow}</p>}
          <p className="max-w-[1000px] font-display text-[clamp(28px,4.2vw,52px)] leading-[1.08] font-bold tracking-[-0.035em] text-heading">
            {block.text}
          </p>
          {block.note && <p className="max-w-[640px] text-base leading-[1.6] text-body">{block.note}</p>}
        </div>
      )

    case 'before':
      return (
        <Block title={block.title}>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[340px_1fr] lg:gap-16">
            <div className="relative mx-auto h-[560px] w-[270px] overflow-hidden rounded-t-3xl border border-b-0 border-hairline lg:mx-0 lg:h-[720px] lg:w-[340px] [mask-image:linear-gradient(to_bottom,#000_82%,transparent)]">
              <ZoomImage src={block.image.src} alt={block.image.alt} className="w-full" />
            </div>
            <ol className="flex flex-col justify-center gap-8">
              {block.points.map((point, i) => (
                <li key={point.title} className="flex items-baseline gap-5 border-t border-hairline pt-6">
                  <span className="font-mono text-sm font-medium text-accent">{String(i + 1).padStart(2, '0')}</span>
                  <div className="flex flex-col gap-2">
                    <p className="font-display text-2xl font-bold tracking-[-0.03em] text-heading">{point.title}</p>
                    <p className="text-base leading-[1.6] text-body">{point.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Block>
      )

    case 'bars': {
      const max = Math.max(...block.rows.map((r) => r.value))
      return (
        <Block title={block.title}>
          <div className={`${PANEL} flex flex-col px-6 py-2 sm:px-8 [&>*:first-child]:border-t-0`}>
            {block.rows.map((row, i) => (
              <div
                key={row.label}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 border-t border-hairline py-4 sm:grid-cols-[200px_1fr_90px]"
              >
                <p className={`text-base ${i === 0 ? 'font-medium text-heading' : 'text-body'}`}>{row.label}</p>
                <p className="font-mono text-sm text-label sm:order-3 sm:text-right">{row.display}</p>
                <div className="col-span-2 h-3 sm:col-span-1">
                  <div
                    className={`h-full rounded-[2px] ${i === 0 ? GRADIENT : 'bg-border'}`}
                    style={{
                      width: `${Math.max((row.value / max) * 100, 0.4)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          {block.note && (
            <div className="flex items-stretch gap-5 self-start rounded-2xl border border-hairline bg-surface py-5 pr-8 pl-5">
              <span className={`w-1.5 rounded-full ${GRADIENT}`} />
              <p className="text-base text-heading">{block.note}</p>
            </div>
          )}
        </Block>
      )
    }

    case 'network': {
      // The first layer is the middle ring. Outer rings are drawn first so the inner ones paint on top.
      const shades = ['#35322f', '#262422', '#1c1b19']
      const sizes = [34, 66, 100]
      return (
        <Block title={block.title}>
          <div
            className={`${PANEL} grid grid-cols-1 items-center gap-10 p-6 sm:p-10 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-16`}
          >
            <div className="relative mx-auto aspect-square w-full max-w-[420px]">
              {block.layers
                .map((layer, k) => ({ layer, k }))
                .reverse()
                .map(({ layer, k }) => (
                  <div
                    key={layer.label}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-border/60"
                    style={{
                      width: `${sizes[k]}%`,
                      height: `${sizes[k]}%`,
                      background: shades[k],
                    }}
                  />
                ))}
              {block.people?.map((person) => (
                <div
                  key={person.name}
                  className="absolute w-[9.4%] -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${person.x}%`, top: `${person.y}%` }}
                >
                  <img src={person.src} alt="" className="aspect-square w-full rounded-full object-cover" />
                  <span className="absolute top-full left-1/2 mt-0.5 -translate-x-1/2 text-[9px] leading-none whitespace-nowrap text-heading sm:text-[11px]">
                    {person.name}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-8">
              <div className="flex flex-col">
                {block.layers.map((layer) => (
                  <div
                    key={layer.label}
                    className="flex flex-col gap-1 border-t border-hairline py-4 sm:flex-row sm:gap-8"
                  >
                    <p className={`${SUB} sm:w-[160px] sm:shrink-0`}>{layer.label}</p>
                    <p className="text-base text-heading">{layer.who}</p>
                  </div>
                ))}
              </div>
              {block.note && <p className="text-base leading-[1.6] text-body">{block.note}</p>}
              {block.quote && <Quote {...block.quote} />}
            </div>
          </div>
        </Block>
      )
    }

    case 'cards': {
      const hasIcons = block.items.some((item) => item.icon) && !block.list
      const cols = block.columns ?? (hasIcons ? 3 : 2)
      return (
        <Block title={block.title}>
          <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${cols === 3 ? 'lg:grid-cols-3' : ''}`}>
            {block.items.map((item) => {
              const Icon = item.icon ? ICONS[item.icon] : null
              return hasIcons ? (
                <div
                  key={item.title}
                  className="flex min-h-[170px] flex-col gap-6 rounded-2xl border border-hairline bg-surface p-6"
                >
                  {Icon && (
                    <span className="flex size-12 items-center justify-center rounded-xl bg-[#2a2826]">
                      <Icon aria-hidden className="size-6 text-heading" strokeWidth={1.75} />
                    </span>
                  )}
                  <div className="flex flex-col gap-2">
                    <p className="font-display text-xl leading-[1.15] font-bold tracking-[-0.025em] text-heading">
                      {item.title}
                    </p>
                    {item.body && <p className="text-base leading-[1.5] text-muted">{item.body}</p>}
                  </div>
                </div>
              ) : (
                <div
                  key={item.title}
                  className={`flex flex-col gap-3 ${item.visual || item.image ? '' : 'border-t border-hairline pt-5'}`}
                >
                  {item.visual && <Visual name={item.visual} />}
                  {item.image && (
                    <div className="flex h-[130px] items-center justify-center overflow-hidden rounded-2xl border border-hairline bg-[#22201e] px-4">
                      <ZoomImage
                        src={item.image.src}
                        alt={item.image.alt}
                        className="max-h-full max-w-full rounded-md"
                      />
                    </div>
                  )}
                  <p className="flex items-start gap-3 font-display text-xl leading-[1.2] font-bold tracking-[-0.025em] text-heading">
                    {Icon && <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" strokeWidth={1.75} />}
                    {item.title}
                  </p>
                  {item.body && <p className="text-base leading-[1.6] text-body">{item.body}</p>}
                </div>
              )
            })}
          </div>
        </Block>
      )
    }

    case 'screens':
      return (
        <Block title={block.title}>
          <Screens block={block} />
        </Block>
      )

    case 'features':
      if (block.variant === 'wide') return <WideFeatures block={block} />
      return (
        <Block title={block.title}>
          <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
            {block.items.map((item) => (
              <div key={item.src} className="flex items-end gap-6 sm:gap-8">
                <ZoomImage src={item.src} alt={item.alt} className={`h-auto w-[48%] ${PHONE_SHADOW}`} />
                <div className="flex flex-1 flex-col gap-3 pb-4">
                  <p className="font-display text-2xl font-bold tracking-[-0.03em] text-heading">{item.title}</p>
                  <p className="text-base leading-[1.6] text-muted">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </Block>
      )

    case 'paths':
      return (
        <div className={`${PANEL} flex flex-col gap-8 p-6 sm:p-10`}>
          <p className="font-display text-[clamp(24px,3vw,36px)] leading-[1.1] font-bold tracking-[-0.035em] text-heading">
            {block.title}
          </p>
          <div className="flex flex-col gap-6">
            {block.rows.map((row) => (
              <div key={row.label} className="flex flex-col gap-3">
                <p className={SUB}>{row.label}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  {row.steps.map((step, i) => (
                    <span key={step} className="flex items-center gap-3">
                      <span
                        className={`rounded-full border px-4 py-1.5 text-sm font-medium whitespace-nowrap sm:text-base ${
                          row.highlight ? 'border-ink border-2 text-heading' : 'border-border text-muted'
                        }`}
                      >
                        {step}
                      </span>
                      {i < row.steps.length - 1 && (
                        <span aria-hidden className={row.highlight ? 'text-heading' : 'text-muted'}>
                          →
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="max-w-[720px] font-display text-xl leading-[1.3] font-medium text-heading sm:text-2xl">
            {block.takeaway}
          </p>
        </div>
      )

    case 'metrics': {
      const tones = ['#f7f5f2', '#9a948d', '#6a6560', '#3a3734']
      return (
        <div className={`${PANEL} flex flex-col gap-8 p-6 sm:p-10`}>
          {block.title && (
            <p className="font-display text-[clamp(24px,3vw,36px)] leading-[1.1] font-bold tracking-[-0.035em] text-heading">
              {block.title}
            </p>
          )}
          <dl className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {block.items.map((item) => (
              <div key={item.label} className="flex flex-col gap-2 border-t border-hairline pt-5">
                <dd className="order-1 font-display text-[44px] leading-[1] font-bold tracking-[-0.04em] text-heading sm:text-6xl">
                  {item.value}
                </dd>
                <dt className="order-2 text-sm text-muted">{item.label}</dt>
              </div>
            ))}
          </dl>
          {block.split && (
            <div className="flex flex-col gap-3">
              <div className="flex h-3 overflow-hidden rounded-[3px]">
                {block.split.map((part, i) => (
                  <div
                    key={part.label}
                    style={{
                      width: `${part.pct}%`,
                      background: tones[i] ?? tones[3],
                    }}
                  />
                ))}
              </div>
              <p className="font-mono text-xs tracking-[0.04em] text-label">
                {block.split.map((part) => `${part.pct}% ${part.label}`).join('  ·  ')}
              </p>
            </div>
          )}
        </div>
      )
    }

    case 'stack':
      return <StackBlock sections={block.sections} />

    case 'video':
      return (
        <Block title={block.title}>
          <CaseStudyVideo video={block.video} />
        </Block>
      )

    case 'quote':
      return <Quote text={block.text} by={block.by} />
  }
}

export default function CaseStudyBlocks({ blocks }: { blocks: CaseStudyBlock[] }) {
  return (
    <div className="flex flex-col gap-14 sm:gap-20">
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
    </div>
  )
}
