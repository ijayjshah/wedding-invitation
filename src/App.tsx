import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  celebration,
  couple,
  events,
  maps,
  media,
  shuffle,
  slotSymbols,
  slotWin,
  story,
  venues,
} from './content'

const clamp = (value: number, min = 0, max = 1) =>
  Math.max(min, Math.min(max, value))

function useCountdown(targetIso: string) {
  const target = useMemo(() => new Date(targetIso).getTime(), [targetIso])
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const diff = Math.max(0, target - now)
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
  }
}

function WeddingEmblem() {
  return (
    <span className="brand-logo" aria-hidden="true">
      <img src={media.logo} alt="" className="brand-logo-img" />
    </span>
  )
}

function MusicPlayer({
  shouldPlay,
  unlocked,
}: {
  shouldPlay: boolean
  unlocked: boolean
}) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !unlocked || !shouldPlay || !audio.paused) return
    void audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => setFailed(true))
  }, [shouldPlay, unlocked])

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      void audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setFailed(true))
    } else {
      audio.pause()
      setPlaying(false)
    }
  }

  return (
    <aside className="music-player" aria-label="Wedding music">
      <audio
        ref={audioRef}
        src={media.music}
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      <button
        type="button"
        className="music-toggle"
        onClick={toggle}
        disabled={failed}
        aria-label={
          playing ? `Pause ${media.musicTitle}` : `Play ${media.musicTitle}`
        }
        title={`${media.musicTitle} · ${media.musicArtist} (Pixabay)`}
      >
        {failed
          ? 'Music unavailable'
          : playing
            ? 'Pause music'
            : media.musicTitle}
      </button>
    </aside>
  )
}

function PeacockFeatherMark({
  className = '',
  id,
}: {
  className?: string
  id: string
}) {
  const bodyId = `feather-body-${id}`
  const eyeId = `feather-eye-${id}`

  return (
    <svg
      className={className}
      viewBox="0 0 64 140"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bodyId} x1="18" y1="20" x2="48" y2="78">
          <stop offset="0%" stopColor="#5ec4a8" />
          <stop offset="45%" stopColor="#2f7f9e" />
          <stop offset="100%" stopColor="#24557a" />
        </linearGradient>
        <radialGradient id={eyeId} cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#f6e08a" />
          <stop offset="35%" stopColor="#3ec7a0" />
          <stop offset="70%" stopColor="#2b6fbf" />
          <stop offset="100%" stopColor="#173a6b" />
        </radialGradient>
      </defs>
      <path
        d="M32 136 C30 96 28 72 32 18"
        stroke="#2f6b5a"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M32 18 C18 34 12 52 18 68 C24 84 40 84 46 68 C52 52 46 34 32 18Z"
        fill={`url(#${bodyId})`}
        stroke="#1f4d5c"
        strokeWidth="1.2"
      />
      <ellipse cx="32" cy="48" rx="9" ry="12" fill={`url(#${eyeId})`} />
      <ellipse cx="32" cy="48" rx="4.2" ry="5.5" fill="#1a2740" />
      <circle cx="32" cy="46.5" r="1.6" fill="#f4e7a8" />
      <path
        d="M22 70 C26 78 38 78 42 70"
        stroke="#c9a24a"
        strokeWidth="1"
        opacity="0.7"
      />
    </svg>
  )
}

function FloatingPetals() {
  return (
    <div className="petal-field" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <span key={i} className={`petal petal-${i + 1}`} />
      ))}
    </div>
  )
}

function PeacockFeathers({ openAmount }: { openAmount: number }) {
  return (
    <div
      className="feather-field"
      aria-hidden="true"
      style={{ opacity: 0.35 + openAmount * 0.65 }}
    >
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} className={`feather-wrap feather-wrap-${i + 1}`}>
          <PeacockFeatherMark id={`f${i}`} className="feather-svg" />
        </span>
      ))}
    </div>
  )
}

type ShowPhase = 'doors' | 'wedding' | 'couple' | 'slot'

function SceneFx({ tone = 'wedding' }: { tone?: 'wedding' | 'couple' }) {
  return (
    <div className={`scene-fx scene-fx-${tone}`} aria-hidden="true">
      <span className="scene-shimmer" />
      <span className="scene-spark scene-spark-1" />
      <span className="scene-spark scene-spark-2" />
      <span className="scene-spark scene-spark-3" />
      <span className="scene-spark scene-spark-4" />
      <span className="scene-spark scene-spark-5" />
      <span className="scene-dust scene-dust-1" />
      <span className="scene-dust scene-dust-2" />
      <span className="scene-dust scene-dust-3" />
      <span className="scene-dust scene-dust-4" />
    </div>
  )
}

function PeacockTailMotion() {
  return (
    <div className="peacock-tail" aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <span key={i} className={`peacock-plume peacock-plume-${i + 1}`}>
          <PeacockFeatherMark id={`tail${i}`} className="peacock-plume-svg" />
        </span>
      ))}
    </div>
  )
}

function WeddingCard() {
  return (
    <div className="wedding-card" aria-label="Wedding invitation">
      <img
        src={media.reveal}
        alt="Harshil and Megha wedding invitation"
        className="wedding-card-img"
      />
      <PeacockTailMotion />
      <SceneFx tone="wedding" />
      <p className="wedding-card-caption">Our forever begins</p>
    </div>
  )
}

function DanceCouple() {
  return (
    <div className="dance-couple" aria-label="Harshil and Megha">
      <img
        src={media.couple}
        alt="Harshil and Megha"
        className="dance-couple-img"
      />
      <SceneFx tone="couple" />
      <p className="dance-couple-caption">May I have this dance?</p>
    </div>
  )
}

function shuffleSymbols(count: number, final: string) {
  const out: string[] = []
  for (let i = 0; i < count; i += 1) {
    out.push(slotSymbols[Math.floor(Math.random() * slotSymbols.length)])
  }
  out.push(final)
  return out
}

function DateSlotMachine({
  onRevealChange,
}: {
  onRevealChange?: (revealed: boolean) => void
}) {
  const [spinning, setSpinning] = useState(false)
  const [won, setWon] = useState(false)
  const [active, setActive] = useState(false)
  const [landed, setLanded] = useState([false, false, false])
  const [strips, setStrips] = useState<string[][]>([[], [], []])
  const [offsets, setOffsets] = useState([0, 0, 0])
  const [cellH, setCellH] = useState(0)
  const frameRef = useRef<HTMLDivElement>(null)
  const reelRefs = useRef<(HTMLDivElement | null)[]>([])
  const timers = useRef<number[]>([])
  const raf = useRef(0)
  const revealed = useRef(false)

  const measure = () => {
    const h = reelRefs.current[0]?.clientHeight ?? 0
    if (h > 0) setCellH(h)
  }

  useEffect(() => {
    const onResize = () => measure()
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      timers.current.forEach((id) => window.clearTimeout(id))
      cancelAnimationFrame(raf.current)
    }
  }, [])

  useEffect(() => {
    if (!active) return
    const id = window.requestAnimationFrame(() => measure())
    return () => window.cancelAnimationFrame(id)
  }, [active, strips])

  useEffect(() => {
    onRevealChange?.(won)
  }, [won, onRevealChange])

  const spin = () => {
    // Date stays hidden until the first tap; after reveal, stay on the date
    if (spinning || revealed.current) return

    const nextStrips = slotWin.map((final) =>
      shuffleSymbols(40 + Math.floor(Math.random() * 8), final),
    )

    setLanded([false, false, false])
    setWon(false)
    setStrips(nextStrips)
    setOffsets([0, 0, 0])
    setSpinning(true)
    setActive(true)

    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
    cancelAnimationFrame(raf.current)

    const kick = window.setTimeout(() => {
      measure()
      const targets = nextStrips.map((s) => s.length - 1)
      const durations = [2500, 3400, 4300]
      const begun = performance.now()
      const done = [false, false, false]
      const spinProgress = (t: number) => {
        if (t < 0.62) return (t / 0.62) * 0.78
        const u = (t - 0.62) / 0.38
        return 0.78 + 0.22 * (1 - (1 - u) ** 3)
      }

      const tick = (now: number) => {
        const next = [0, 0, 0]
        let allDone = true
        for (let i = 0; i < 3; i += 1) {
          const t = Math.min(1, (now - begun) / durations[i])
          next[i] = targets[i] * spinProgress(t)
          if (t < 1) {
            allDone = false
          } else if (!done[i]) {
            done[i] = true
            next[i] = targets[i]
            setLanded((prev) => {
              const copy = [...prev]
              copy[i] = true
              return copy
            })
          } else {
            next[i] = targets[i]
          }
        }
        setOffsets(next)
        if (!allDone) {
          raf.current = requestAnimationFrame(tick)
        } else {
          revealed.current = true
          setSpinning(false)
          setWon(true)
        }
      }
      raf.current = requestAnimationFrame(tick)
    }, 60)
    timers.current.push(kick)
  }

  return (
    <div
      className={`date-slot ${spinning ? 'is-spinning' : ''} ${won ? 'is-won' : ''} ${active ? 'is-active' : 'is-idle'}`}
    >
      <button
        type="button"
        className="date-slot-hitbox"
        onClick={spin}
        disabled={won || spinning}
        aria-label={
          won
            ? 'Wedding date revealed: 27 January 2027'
            : 'Tap to reveal our wedding date'
        }
      >
        <div className="date-slot-frame" ref={frameRef}>
          <img
            src={media.slot}
            alt="Save the date slot machine"
            className="date-slot-art"
            draggable={false}
          />
          {/* Reels only mount once the guest taps — art flowers stay until then */}
          {active ? (
            <div className="date-slot-window" aria-live="polite">
              {strips.map((strip, index) => (
                <div
                  key={index}
                  ref={(el) => {
                    reelRefs.current[index] = el
                  }}
                  className={`date-slot-reel reel-${index + 1} ${spinning && !landed[index] ? 'spinning' : ''} ${landed[index] ? 'landed' : ''}`}
                >
                  <div
                    className="date-slot-strip"
                    style={{
                      transform:
                        cellH > 0
                          ? `translate3d(0, ${-offsets[index] * cellH}px, 0)`
                          : undefined,
                    }}
                  >
                    {strip.map((symbol, i) => (
                      <span
                        key={`${index}-${i}`}
                        className="date-slot-cell"
                        style={cellH > 0 ? { height: cellH } : undefined}
                      >
                        {symbol}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
          {!won ? <span className="date-slot-pulse" aria-hidden="true" /> : null}
        </div>
      </button>
      {won ? (
        <p className="date-slot-win" role="status">
          <strong>27</strong> · <strong>JAN</strong> · <strong>2027</strong>
        </p>
      ) : null}
    </div>
  )
}

function BrandStage({
  openAmount,
  phase,
  onSlotReveal,
}: {
  openAmount: number
  phase: ShowPhase
  onSlotReveal?: (revealed: boolean) => void
}) {
  const swing = openAmount * 88
  const slide = openAmount * 8
  const doorsGone = phase !== 'doors'

  return (
    <div className={`brand-stage phase-${phase}`}>
      <div
        className="brand-reveal"
        style={{
          opacity: phase === 'doors' ? 0.2 + openAmount * 0.35 : 0,
          transform: `scale(${1.04 - openAmount * 0.04})`,
        }}
      >
        <img src={media.reveal} alt="" className="brand-reveal-img" />
        <div className="brand-reveal-glow" />
      </div>

      <div
        className={`brand-show wedding-show ${phase === 'wedding' ? 'active' : ''}`}
        aria-hidden={phase !== 'wedding'}
      >
        <WeddingCard />
      </div>

      <div
        className={`brand-show couple-show ${phase === 'couple' ? 'active' : ''}`}
        aria-hidden={phase !== 'couple'}
      >
        <DanceCouple />
      </div>

      <div
        className={`brand-show slot-show ${phase === 'slot' ? 'active' : ''}`}
        aria-hidden={phase !== 'slot'}
      >
        <DateSlotMachine onRevealChange={onSlotReveal} />
      </div>

      <div
        className="brand-doors"
        style={{
          perspective: '1400px',
          opacity: doorsGone ? 0 : 1,
          pointerEvents: doorsGone ? 'none' : 'auto',
        }}
      >
        <div
          className="brand-door brand-door-left"
          style={{
            transform: `translateX(${-slide}%) rotateY(${-swing}deg)`,
          }}
        >
          <img src={media.doors} alt="" />
        </div>
        <div
          className="brand-door brand-door-right"
          style={{
            transform: `translateX(${slide}%) rotateY(${swing}deg)`,
          }}
        >
          <img src={media.doors} alt="" />
        </div>
      </div>

      <FloatingPetals />
      <PeacockFeathers openAmount={openAmount} />
    </div>
  )
}

function Entrance({ onProgress }: { onProgress: (progress: number) => void }) {
  const sectionRef = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)
  const [reduced, setReduced] = useState(false)
  const [phase, setPhase] = useState<ShowPhase>('doors')
  const [dateRevealed, setDateRevealed] = useState(false)
  const onSlotReveal = useCallback((revealed: boolean) => {
    setDateRevealed(revealed)
  }, [])
  const showStarted = useRef(false)
  const sequenceTimers = useRef<number[]>([])

  const clearSequence = () => {
    sequenceTimers.current.forEach((id) => window.clearTimeout(id))
    sequenceTimers.current = []
  }

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mediaQuery.matches)
    sync()
    mediaQuery.addEventListener('change', sync)

    let frame = 0
    const update = () => {
      frame = 0
      const section = sectionRef.current
      const sticky = section?.querySelector('.entrance-sticky') as HTMLElement | null
      if (!section || !sticky) return
      const max = Math.max(1, section.offsetHeight - sticky.offsetHeight)
      const next = clamp(-section.getBoundingClientRect().top / max)
      setProgress(next)
      onProgress(next)
    }

    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      mediaQuery.removeEventListener('change', sync)
      if (frame) window.cancelAnimationFrame(frame)
      clearSequence()
    }
  }, [onProgress])

  const doorOpen = clamp((progress - 0.02) / 0.28)
  const headingOpacity = 1 - clamp((progress - 0.015) / 0.14)
  // Keep wedding + dance fully visible even if user keeps scrolling
  const stageOpacity =
    phase === 'wedding' || phase === 'couple'
      ? 1
      : phase === 'slot'
        ? Math.max(0.35, 1 - clamp((progress - 0.88) / 0.1))
        : 1 - clamp((progress - 0.96) / 0.04)
  // Keep the slot visible until the guest has a chance to tap it
  const inside = progress >= 0.98 && phase === 'slot' && dateRevealed
  const doorsWide = doorOpen > 0.75

  // Reset only when user returns to the top
  useEffect(() => {
    if (progress >= 0.08) return
    showStarted.current = false
    clearSequence()
    setPhase('doors')
    setDateRevealed(false)
  }, [progress])

  // Start the show once doors are open — do NOT clear timers on scroll
  useEffect(() => {
    if (reduced) {
      setPhase('slot')
      return
    }
    if (!doorsWide || showStarted.current) return

    showStarted.current = true
    // Sequence: doors → wedding → dancing couple → slot
    setPhase('wedding')
    sequenceTimers.current.push(
      window.setTimeout(() => setPhase('couple'), 3000),
      window.setTimeout(() => setPhase('slot'), 3000 + 7500),
    )
  }, [doorsWide, reduced])

  const cueText =
    phase === 'doors'
      ? 'Scroll gently — the doors will open'
      : phase === 'wedding'
        ? 'A little invitation to our biggest days'
        : phase === 'couple'
          ? 'Our first dance…'
          : dateRevealed
            ? 'Celebrations begin 27th January 2027'
            : 'Tap the machine to reveal the date'

  return (
    <section
      ref={sectionRef}
      className={`entrance entrance-direct entrance-show ${reduced ? 'reduced' : ''} ${doorsWide ? 'doors-open' : ''} phase-${phase}`}
      aria-label="Your invitation opens as you scroll"
    >
      <div className="entrance-sticky">
        <div
          className="inside-invitation"
          inert={inside ? undefined : true}
          style={{ opacity: inside ? 1 : 0 }}
        >
          <img src={media.logo} alt="" className="inside-logo anim-logo" />
          <p className="eyebrow">With love, from us to you</p>
          <h2>
            A new chapter,
            <br />
            <i>together.</i>
          </h2>
          <p>
            With love in our hearts and our favourite people beside us,
            <br className="desktop-break" /> we’re beginning our forever.
          </p>
          <p className="italic">We would love for you to be there.</p>
          <a href="#celebrations" className="text-link">
            Discover the celebrations →
          </a>
        </div>

        <div
          className="entrance-visual brand-entrance-visual"
          style={{ opacity: inside ? 0 : stageOpacity }}
        >
          <BrandStage
            openAmount={reduced ? 1 : doorOpen}
            phase={reduced ? 'slot' : phase}
            onSlotReveal={onSlotReveal}
          />
        </div>

        <div
          className="entrance-heading"
          style={{ opacity: phase === 'doors' ? headingOpacity : 0 }}
        >
          <img src={media.logo} alt="" className="hero-logo anim-logo" />
          <p className="eyebrow">Together with our families</p>
          <h1>
            {couple.partnerOne} <em>&</em> {couple.partnerTwo}
          </h1>
          <p className="date">{celebration.dateRange}</p>
          <p className="hero-note">A little invitation to our biggest days.</p>
        </div>

        {!inside ? (
          <p className="opening-cue">
            {cueText}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 9l6 6 6-6"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </p>
        ) : null}

        {progress < 0.08 ? (
          <a className="skip-intro" href="#invitation">
            Skip to invitation
          </a>
        ) : null}
      </div>
    </section>
  )
}

function VenueGallery({
  title,
  subtitle,
  address,
  map,
  photos,
}: {
  title: string
  subtitle: string
  address: string
  map: string
  photos: string[]
}) {
  const [shots] = useState(() => shuffle(photos).slice(0, 4))

  return (
    <article className="venue-card">
      <div className="venue-card-copy">
        <p className="eyebrow">{subtitle}</p>
        <h3>{title}</h3>
        <p className="venue-address">{address}</p>
        <a className="button" href={map} target="_blank" rel="noreferrer">
          Open in Google Maps
        </a>
      </div>
      <div className="venue-mosaic" aria-label={`${title} photos`}>
        {shots.map((src, index) => (
          <figure key={src} className={`venue-shot venue-shot-${index + 1}`}>
            <img src={src} alt={`${title} glimpse ${index + 1}`} loading="lazy" />
          </figure>
        ))}
      </div>
    </article>
  )
}

function RsvpForm() {
  const [name, setName] = useState('')
  const [attendance, setAttendance] = useState<'yes' | 'no' | ''>('')
  const [wishes, setWishes] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !attendance) {
      setError('Please enter your name and choose whether you will attend.')
      return
    }
    setError('')
    setDone(true)
  }

  if (done) {
    return (
      <div className="rsvp-success" role="status">
        Thank you{name.trim() ? `, ${name.trim()}` : ''}. We’ve saved your note
        with love.
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor="guest-name">Name of attendee</label>
      <input
        id="guest-name"
        name="name"
        placeholder="Your full name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        maxLength={100}
      />

      <fieldset>
        <legend>Will you join us?</legend>
        <div className="attendance-options">
          <label>
            <input
              type="radio"
              name="attendance"
              value="yes"
              checked={attendance === 'yes'}
              onChange={() => setAttendance('yes')}
            />
            Yes, I’ll be there
          </label>
          <label>
            <input
              type="radio"
              name="attendance"
              value="no"
              checked={attendance === 'no'}
              onChange={() => setAttendance('no')}
            />
            Sorry, I can’t attend
          </label>
        </div>
      </fieldset>

      <label htmlFor="guest-wishes">A wish for the couple (optional)</label>
      <textarea
        id="guest-wishes"
        name="wishes"
        placeholder="Share a note or wish with us…"
        value={wishes}
        onChange={(e) => setWishes(e.target.value)}
        maxLength={1000}
      />
      <p className="rsvp-wishes-count">{wishes.length} /1000</p>

      {error ? <p className="form-error">{error}</p> : null}
      <button type="submit" className="button submit">
        Submit RSVP
      </button>
    </form>
  )
}

export default function App() {
  const countdown = useCountdown(celebration.startDate)
  const [progress, setProgress] = useState(0)
  const [unlocked, setUnlocked] = useState(false)
  const onProgress = useCallback((value: number) => setProgress(value), [])

  useEffect(() => {
    const unlock = () => setUnlocked(true)
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    window.addEventListener('scroll', unlock, { once: true, passive: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
      window.removeEventListener('scroll', unlock)
    }
  }, [])

  return (
    <>
      <nav aria-label="Main navigation">
        <a
          className="monogram"
          href="#top"
          aria-label={`${couple.partnerOne} and ${couple.partnerTwo} home`}
        >
          <WeddingEmblem />
          <span className="nav-hashtag">{couple.hashtag}</span>
        </a>
        <a href="#celebrations">The celebrations</a>
        <a href="#venue">The venue</a>
        <a className="nav-rsvp" href="#rsvp">
          RSVP
        </a>
      </nav>

      <MusicPlayer shouldPlay={progress > 0.04} unlocked={unlocked} />

      <main id="top">
        <Entrance onProgress={onProgress} />

        <section
          id="invitation"
          className="section countdown"
          aria-label="Countdown to our celebration"
        >
          <p className="eyebrow">Counting every moment</p>
          <h2>Until our forever begins.</h2>
          <div className="countdown-grid">
            <div>
              <strong>{String(countdown.days).padStart(2, '0')}</strong>
              <span>Days</span>
            </div>
            <div>
              <strong>{String(countdown.hours).padStart(2, '0')}</strong>
              <span>Hours</span>
            </div>
            <div>
              <strong>{String(countdown.minutes).padStart(2, '0')}</strong>
              <span>Minutes</span>
            </div>
            <div>
              <strong>{String(countdown.seconds).padStart(2, '0')}</strong>
              <span>Seconds</span>
            </div>
          </div>
          <p>{celebration.beginLabel}</p>
        </section>

        <section className="story-section" aria-label="Our story">
          <p className="eyebrow">Every love has a story</p>
          <h2>Our Story.</h2>
          <div className="story-timeline">
            {story.map((moment) => (
              <article className="story-moment" key={moment.title}>
                <div className="story-spacer" />
                <div className="story-marker" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 21s-7-4.6-7-10a4.5 4.5 0 0 1 8.3-2.4A4.5 4.5 0 0 1 19 11c0 5.4-7 10-7 10z" />
                  </svg>
                </div>
                <div className="story-copy">
                  <p className="story-date">{moment.date}</p>
                  <h3>{moment.title}</h3>
                  <p>{moment.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          id="celebrations"
          className="section"
          aria-label="Celebrations"
        >
          <p className="eyebrow">A celebration of love</p>
          <h2>Four days. A lifetime of memories.</h2>
          <p className="section-intro">
            A little laughter, a little dancing, and all of our favourite people.
          </p>
          <div className="events">
            {events.map((event) => (
              <article className={`event ${event.tone}`} key={event.id}>
                <img
                  className="event-art"
                  src={event.art}
                  alt=""
                  loading="lazy"
                />
                <div className="event-scrim" />
                <div className="event-emblem" aria-hidden="true">
                  {event.number}
                </div>
                <p className="event-kicker">
                  {event.number} · {event.label}
                </p>
                <h3>{event.title}</h3>
                <p className="event-description">{event.description}</p>
                <div className="event-details">
                  <p className="event-date">{event.date}</p>
                  <p className="event-time">Time: {event.time}</p>
                  <p className="event-venue">{event.venueLabel}</p>
                  <a
                    className="event-venue"
                    href={event.map}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'inline-block', marginTop: 8 }}
                  >
                    Get directions →
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="venue" className="venue-galleries" aria-label="Venue">
          <p className="eyebrow">Meet us here</p>
          <h2>Where love gathers.</h2>
          <p className="section-intro">
            Two beautiful places in {celebration.city}. A little preview of where
            we’ll celebrate together.
          </p>
          <div className="venue-stack">
            <VenueGallery
              title={venues.wedding.name}
              subtitle={venues.wedding.role}
              address={venues.wedding.address}
              map={venues.wedding.map}
              photos={venues.wedding.photos}
            />
            <VenueGallery
              title={venues.celebrations.name}
              subtitle={venues.celebrations.role}
              address={venues.celebrations.address}
              map={venues.celebrations.map}
              photos={venues.celebrations.photos}
            />
          </div>
          <p style={{ marginTop: 28 }}>
            <a
              className="button"
              href={maps.wedding}
              target="_blank"
              rel="noreferrer"
              style={{ marginRight: 12 }}
            >
              Wedding map
            </a>
            <a
              className="button"
              href={maps.otherEvents}
              target="_blank"
              rel="noreferrer"
              style={{ background: 'transparent', color: 'var(--rose-ink)' }}
            >
              Celebrations map
            </a>
          </p>
        </section>

        <section id="rsvp" className="rsvp-section" aria-label="RSVP">
          <div className="rsvp-photo">
            <img
              src="/event-wedding.png"
              alt="An illustrated celebration portrait"
              loading="lazy"
            />
            <span>our forever, with you.</span>
          </div>
          <div className="rsvp-content">
            <p className="eyebrow">We saved you a seat</p>
            <h2>Celebrate with us.</h2>
            <p>Your presence will make our celebration complete.</p>
            <RsvpForm />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p className="eyebrow">Come for the wedding. Stay for the memories.</p>
        <h2>
          {couple.partnerOne} & {couple.partnerTwo}
        </h2>
        <p>
          {celebration.dateRange} · {celebration.city}
        </p>
        <p className="tag">{couple.hashtag}</p>
      </footer>
    </>
  )
}
