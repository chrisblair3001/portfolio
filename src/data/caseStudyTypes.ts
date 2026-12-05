// Shapes for the case study data. Kept apart from the data itself (which imports every screenshot)
// so components can use these types without pulling the images into the component library build.

export type CaseStudyImage = {
  src: string
  alt: string
  // Some Figma exports already render their own card frame/border. For
  // those, skip the gallery's own border so it doesn't double up.
  bare?: boolean
}

// The picture a case study shows on its home page card. It should be the screen itself, without a
// browser toolbar. `frame` draws a small window around it ("window", the default, for app screens) or
// none for pictures that are already a composed slide. `position` is a CSS object-position, for
// steering the crop.
// `phones` replaces the single picture with phone cutouts rising from the bottom of the card: each is
// placed by its centre (`x`) and top (`y`) as a percentage of the card, and sized by `width`. Later
// phones sit in front. `src` and `alt` still describe the cover as a whole.
export type CoverPhone = { src: string; x: number; y: number; width: number }
export type CaseStudyCover = CaseStudyImage & { position?: string; frame?: 'window' | 'none'; phones?: CoverPhone[] }

// `tools` lists the technologies behind a step, shown as small pills under its note. In a `chips`
// section the note is not used: each item is one pill.
export type StackItem = { name: string; note?: string; tools?: string[] }

// A block of "how it was built" content for a chapter. `steps` renders as a numbered flow, with the
// tools behind each step; `items` renders as a titled list of tools and what each does; `chips`
// renders as a labelled row of tool names.
export type StackSection = {
  kind: 'steps' | 'items' | 'chips'
  title: string
  items: StackItem[]
}

// A screen with a short caption under it. Phone screenshots are cropped to the device and have
// transparent corners, so they sit directly on the page.
export type CaseStudyScreen = CaseStudyImage & {
  caption?: string
  badge?: string
  // A landscape screenshot (a desktop screen) rather than a phone.
  wide?: boolean
}

// A short silent demo clip. `poster` is the frame shown before it plays.
export type CaseStudyVideo = {
  src: string
  poster?: string
  alt: string
  caption?: string
  // Width over height. Defaults to the SmartScan clips (1512 by 980).
  aspect?: number
}

// Small abstract UI sketches that sit above a card, to hint at what it describes.
export type VisualName = 'tasks' | 'activity' | 'recs' | 'nav' | 'shapes' | 'palette'

export type IconName =
  | 'star'
  | 'key'
  | 'search'
  | 'wrench'
  | 'users'
  | 'zap'
  | 'list'
  | 'chat'
  | 'link'
  | 'lock'
  | 'headphones'
  | 'globe'
  | 'mic'
  | 'image'
  | 'bookmark'
  | 'skip'
  | 'sliders'
  | 'calendar'
  | 'telescope'
  | 'folder'
  | 'presentation'
  | 'sheet'
  | 'files'
  | 'brain'
  | 'bot'
  | 'userCheck'
  | 'pointer'
  | 'share'
  | 'puzzle'
  | 'monitor'
  | 'phone'
  | 'shield'
  | 'bell'
  | 'listChecks'
  | 'book'

// The deck-style building blocks of a chapter. Text is real HTML, and screens are cropped
// screenshots, so nothing on the page is a picture of a slide.
export type CaseStudyBlock =
  // A big sentence on its own, like a title slide.
  | { kind: 'statement'; eyebrow?: string; text: string; note?: string }
  // The old state next to what was wrong with it. The tall image is cropped and fades out.
  | { kind: 'before'; title?: string; image: CaseStudyImage; points: { title: string; body: string }[] }
  // Horizontal bars for comparing sizes; the first row is highlighted.
  | { kind: 'bars'; title?: string; rows: { label: string; value: number; display: string }[]; note?: string }
  // Rings for a network: first layer in the middle. `quote` sits beside them.
  | {
      kind: 'network'
      title?: string
      layers: { label: string; who: string }[]
      // Avatars placed on the rings. x and y are the avatar's centre, as a percentage of the rings.
      people?: { src: string; name: string; x: number; y: number }[]
      quote?: { text: string; by: string }
      note?: string
    }
  // Cards in a grid. With `icon`s they are tiles; without, they are hairline-topped notes. `list`
  // keeps the hairline notes and sets each icon small beside its title.
  | {
      kind: 'cards'
      title?: string
      columns?: 2 | 3
      list?: boolean
      items: { title: string; body?: string; icon?: IconName; visual?: VisualName; image?: CaseStudyImage }[]
    }
  // A row of screens. `scroll` makes it a horizontal slider with soft edges instead of a fitted row.
  | {
      kind: 'screens'
      title?: string
      screens: CaseStudyScreen[]
      scroll?: boolean
      height?: number
      // Landscape screenshots fill their column instead of being sized like phones.
      variant?: 'phone' | 'wide'
      // Wide rows only: crop every screen to this aspect ratio (e.g. '1120 / 682'), from the top
      // left, so paired shots share a height and their captions line up. The lightbox shows the
      // whole image.
      aspect?: string
      columns?: number
    }
  // Screens each with a title and a note beside them.
  // Screens with a title and note each. `wide` sets landscape boards side by side, text below.
  | {
      kind: 'features'
      title?: string
      variant?: 'wide'
      items: (CaseStudyScreen & { title: string; body: string })[]
    }
  // Where we expected people to look versus where they did.
  | {
      kind: 'paths'
      title: string
      rows: { label: string; steps: string[]; highlight?: boolean }[]
      takeaway: string
    }
  // Big numbers, with an optional stacked bar under them.
  | {
      kind: 'metrics'
      title?: string
      items: { value: string; label: string }[]
      split?: { label: string; pct: number }[]
    }
  | { kind: 'video'; title?: string; video: CaseStudyVideo }
  // The "how it was built" blocks: a numbered flow, a tool list or chips.
  | { kind: 'stack'; sections: StackSection[] }
  | { kind: 'quote'; text: string; by: string }

export type CaseStudyChapter = {
  index: string
  title: string
  // Deck-style chapters show `title` as a small label and this as the big statement above the body.
  headline?: string
  body: string[]
  stats?: { group: string; chips: string[] }[]
  // A short list of titled points. `pointsTitle` is its heading and defaults to "Key Validations".
  validations?: { title: string; body: string }[]
  pointsTitle?: string
  // A customer or user quote that backs up the chapter.
  quote?: { text: string; by: string }
  stack?: StackSection[]
  gallery?: CaseStudyImage[]
  // Demo clips shown above the gallery in a classic chapter.
  videos?: CaseStudyVideo[]
  // When set, the chapter renders as a deck-style section and these replace `gallery`.
  blocks?: CaseStudyBlock[]
}

export type CaseStudyRole = {
  title: string
  scope: string
  // Designers who reported into this role on the project, listed
  // individually the same way CaseStudy.team is.
  reports?: string[]
}

// The three-line version of a case study, shown in the hero before the long read.
export type CaseStudyTldr = { problem: string; approach: string; result: string }

export type CaseStudy = {
  slug: string
  title: string
  shortTitle?: string
  summary: string
  tagline?: string
  // Shown in the hero beside the impact numbers. When it is set, `metrics` move up into the hero
  // instead of sitting in a "Results" band at the bottom of the page.
  tldr?: CaseStudyTldr
  // Small facts under the title, like the platform.
  facts?: { label: string; value: string }[]
  cover?: CaseStudyCover
  tags?: string[]
  role?: CaseStudyRole
  team?: string[]
  // The screens shown on the stage at the top of the page, before any long text.
  hero?: CaseStudyScreen[]
  // Or a demo clip on the same stage.
  heroVideo?: CaseStudyVideo
  chapters?: CaseStudyChapter[]
  metrics?: { label: string; value: string }[]
}
