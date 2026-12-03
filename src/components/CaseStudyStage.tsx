import type { CaseStudyScreen, CaseStudyVideo as Video } from '../data/caseStudyTypes'
import CaseStudyVideo from './CaseStudyVideo'
import ZoomImage from './ZoomImage'

// The first thing under the title: the product itself, on a dark stage, before any long text. Phones
// are shown whole, so the part that matters (like a bottom nav) is never cropped away. On a narrow
// window a row of screens becomes a slider instead of shrinking them to nothing. A study can show a
// demo clip here instead.
type CaseStudyStageProps = { screens?: CaseStudyScreen[]; video?: Video }

export default function CaseStudyStage({ screens, video }: CaseStudyStageProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-hairline bg-[#181716]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_70%_at_50%_100%,rgb(198_244_50/0.12),transparent_70%),radial-gradient(40%_55%_at_85%_0%,rgb(53_224_196/0.09),transparent_70%)]"
      />
      {video ? (
        <div className="relative p-4 sm:p-10">
          <div className="mx-auto max-w-[1000px] overflow-hidden rounded-xl shadow-[0_30px_60px_rgb(0_0_0/0.5)]">
            <CaseStudyVideo video={{ ...video, caption: undefined }} />
          </div>
        </div>
      ) : (
        <div className="no-scrollbar relative overflow-x-auto">
          <div className="flex min-w-max items-start justify-center gap-4 px-6 py-10 sm:min-w-0 sm:items-center sm:gap-6 sm:px-10 sm:py-14">
            {screens?.map((screen) => (
              <ZoomImage
                key={screen.src}
                src={screen.src}
                alt={screen.alt}
                className={
                  screen.wide
                    ? 'h-auto w-[420px] shrink-0 rounded-md border border-hairline drop-shadow-[0_30px_50px_rgb(0_0_0/0.5)] sm:w-[46%] sm:max-w-[560px]'
                    : 'h-auto w-[170px] shrink-0 drop-shadow-[0_30px_50px_rgb(0_0_0/0.5)] sm:w-[18%] sm:max-w-[210px]'
                }
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
