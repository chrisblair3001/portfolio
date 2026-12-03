import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import dispatchPickSegments from '../assets/covers/dispatch-pick-segments.webp'
import glxConceptHub from '../assets/covers/glx-concept-hub.webp'
import omniPresentations from '../assets/covers/omni-presentations-inline-edit-alt.webp'
import smartscanReports from '../assets/covers/smartscan-reports-columns.webp'
import dispatchExtension from '../assets/dispatch-d-extension.webp'
import dispatchPhoneToday from '../assets/dispatch-d-phone-today.webp'
import dispatchPodcastPhone from '../assets/dispatch-d-podcast-phone.webp'
import dispatchSavePhone from '../assets/dispatch-d-save-phone.webp'
import dispatchStorybook from '../assets/dispatch-d-storybook.webp'
import dispatchToday from '../assets/dispatch-d-today.webp'
import glxAssistant from '../assets/glx-c-assistant.webp'
import glxExplore2 from '../assets/glx-explore-2.webp'
import glxHubFeed from '../assets/glx-hub-feed.webp'
import glxKidChores from '../assets/glx-shipped-kid-chores.webp'
import glxKidLevelup from '../assets/glx-shipped-kid-levelup.webp'
import glxParentHome from '../assets/glx-shipped-parent-home.webp'
import glxParentSafety from '../assets/glx-shipped-parent-safety.webp'
import omniFilesHome from '../assets/omni-files-home.webp'
import omniImageGen from '../assets/omni-files-image-gen.webp'
import omniMobileChat from '../assets/omni-mobile-chat.webp'
import omniMobileMeetings from '../assets/omni-mobile-meetings.webp'
import smartscanCompleted from '../assets/smartscan-scan-completed.webp'
import smartscanGettingStarted from '../assets/smartscan-getting-started.webp'
import smartscanPrompts from '../assets/smartscan-scan-prompts.webp'
import smartscanProblem2 from '../assets/smartscan-problem-2.webp'

// A tilted wall of screenshots from the case studies, drifting behind the hero headline. Each column
// scrolls up or down forever. Every screenshot appears in one column only, so the same screen never
// passes next to itself, and each column is its set of shots three times over, moved by exactly one
// set per loop, so the restart is seamless and the column is always taller than the wall.

type Shot = [src: string, width: number, height: number]

const COLUMNS: Shot[][] = [
  [[dispatchPickSegments, 1600, 1124], [glxParentHome, 399, 836], [smartscanCompleted, 1881, 1280], [omniMobileChat, 1770, 1280], [glxExplore2, 401, 920]],
  [[omniFilesHome, 1760, 1280], [dispatchPhoneToday, 446, 941], [smartscanReports, 1512, 930], [glxHubFeed, 851, 1328], [dispatchExtension, 1729, 1000]],
  [[glxConceptHub, 1600, 900], [smartscanProblem2, 1653, 1280], [dispatchPodcastPhone, 530, 1120], [omniPresentations, 1280, 954], [glxKidLevelup, 399, 836]],
  [[smartscanGettingStarted, 1877, 1280], [glxAssistant, 399, 778], [dispatchToday, 1503, 1091], [omniMobileMeetings, 1770, 1280], [glxKidChores, 399, 836]],
  [[omniImageGen, 1760, 1280], [glxParentSafety, 399, 836], [dispatchStorybook, 1680, 1283], [smartscanPrompts, 1881, 1280], [dispatchSavePhone, 532, 1120]],
]

const COPIES = 3
const GAP = 20 // px between shots and between columns
const SPEED = [24, 19, 27, 21, 25] // px per second, a little different per column so they never move in step
const NOMINAL_WIDTH = 360 // a column's rough width on a desktop screen, used only to even out speeds

const columnHeight = (shots: Shot[]) => shots.reduce((h, [, w, hh]) => h + (NOMINAL_WIDTH * hh) / w + GAP, 0)

export default function WorkWall() {
  const reduceMotion = useReducedMotion()
  const tiltRef = useRef<HTMLDivElement>(null)

  // The wall leans a few pixels away from the mouse.
  useEffect(() => {
    const el = tiltRef.current
    if (!el || reduceMotion) return
    let frame = 0
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--nx', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3))
        el.style.setProperty('--ny', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3))
      })
    }
    window.addEventListener('pointermove', onMove)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
    }
  }, [reduceMotion])

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden [perspective:1400px]">
      <div
        ref={tiltRef}
        className="absolute top-[-30%] left-[-15%] h-[160%] w-[130%] transition-transform duration-200 ease-linear"
        style={{ transform: 'translate(calc(var(--nx, 0) * -24px), calc(var(--ny, 0) * -18px)) rotateX(22deg) rotateZ(-12deg)' }}
      >
        <div className="grid h-full grid-cols-3 overflow-hidden opacity-55 sm:grid-cols-5" style={{ columnGap: GAP }}>
          {COLUMNS.map((shots, n) => {
            const seconds = Math.round(columnHeight(shots) / SPEED[n])
            return (
              <div
                key={n}
                className={`flex-col self-start ${n > 2 ? 'hidden sm:flex' : 'flex'}`}
                style={
                  reduceMotion
                    ? undefined
                    : {
                        animation: `${n % 2 ? 'wall-down' : 'wall-up'} ${seconds}s linear infinite`,
                        animationDelay: `-${(seconds * (0.15 + 0.17 * n)).toFixed(1)}s`,
                      }
                }
              >
                {Array.from({ length: COPIES }, (_, copy) =>
                  shots.map(([src, w, h]) => (
                    <img
                      key={`${copy}-${src}`}
                      src={src}
                      alt=""
                      width={w}
                      height={h}
                      decoding="async"
                      className="block h-auto w-full rounded-md border border-hairline bg-[#1c1b1a]"
                      style={{ aspectRatio: `${w} / ${h}`, marginBottom: GAP }}
                    />
                  )),
                )}
              </div>
            )
          })}
        </div>
      </div>
      {/* Darken the middle so the headline stays readable, and fade the wall out at the bottom. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,rgba(18,18,18,0.94)_0%,rgba(18,18,18,0.78)_55%,rgba(18,18,18,0.35)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[200px] bg-gradient-to-b from-[rgba(18,18,18,0)] to-bg" />
    </div>
  )
}
