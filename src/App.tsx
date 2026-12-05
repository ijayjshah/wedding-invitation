import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type {
  CSSProperties,
  FormEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from 'react'
import {
  celebration,
  couple,
  events,
  gallery,
  maps,
  media,
  rsvpWhatsApp,
  slotSymbols,
  slotWin,
  story,
  storyIntro,
} from './content'

const clamp = (value: number, min = 0, max = 1) =>
  Math.max(min, Math.min(max, value))

function useInView<T extends HTMLElement>(
  margin = '0px 0px -10% 0px',
  threshold = 0.12,
) {
  const ref = useRef<T | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: margin, threshold },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [margin, threshold])

  return { ref, visible }
}

const LINE_SELECTOR = [
  'p',
  'h1',
  'h2',
  'h3',
  'figcaption',
  'legend',
  'a',
  '.line-block',
  '.venue-meet-pin',
  '.countdown-grid > div',
  'form > *',
].join(',')

function Reveal({
  children,
  className = '',
  delay = 0,
  variant = 'up',
}: {
  children: ReactNode
  className?: string
  delay?: number
  variant?: 'up' | 'fade' | 'scale' | 'left' | 'right'
}) {
  const { ref, visible } = useInView<HTMLDivElement>()

  // Tag every text line inside so CSS can bring them in one after another
  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    let index = 0
    node.querySelectorAll<HTMLElement>(LINE_SELECTOR).forEach((el) => {
      if (el.parentElement?.closest('[data-line]')) return
      if (el.querySelector('.line-block')) return
      el.setAttribute('data-line', '')
      el.style.setProperty('--line-d', `${Math.min(index, 14) * 0.16}s`)
      index += 1
    })
  }, [ref])

  return (
    <div
      ref={ref}
      className={`reveal reveal-${variant} ${visible ? 'is-inview' : ''} ${className}`}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  )
}

function CelebrationsSection() {
  const { ref, visible } = useInView<HTMLElement>('0px 0px -30% 0px', 0)
  const [introDone, setIntroDone] = useState(false)

  // A short petal-and-light intro plays before the cards arrive
  useEffect(() => {
    if (!visible || introDone) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIntroDone(true)
      return
    }
    const id = window.setTimeout(() => setIntroDone(true), 1300)
    return () => window.clearTimeout(id)
  }, [visible, introDone])

  return (
    <section
      ref={ref}
      id="celebrations"
      className="section celebrations-section"
      aria-label="Celebrations"
    >
      {!introDone && visible ? (
        <div className="celebrations-intro" aria-hidden="true">
          <span className="cards-intro-line" />
          <PetalShower on />
        </div>
      ) : null}
      <Reveal className="section-head">
        <p className="eyebrow">A celebration of love</p>
        <h2>The Wedding Celebration</h2>
        <p className="section-intro">
          Where love, laughter and beautiful traditions come together to create
          memories that last forever
        </p>
      </Reveal>
      <div className="event-invite-list">
        {events.map((event, index) => (
          <EventInviteCard
            key={event.id}
            event={event}
            index={index}
            ready={introDone}
          />
        ))}
      </div>
    </section>
  )
}

function EventInviteCard({
  event,
  index,
  ready = true,
}: {
  event: (typeof events)[number]
  index: number
  ready?: boolean
}) {
  const { ref, visible } = useInView<HTMLElement>('0px 0px 25% 0px')
  const stageRef = useRef<HTMLDivElement>(null)

  // Gentle 3D tilt that follows the pointer over the card
  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (!window.matchMedia('(hover: hover)').matches) return
    const stage = stageRef.current
    const rect = e.currentTarget.getBoundingClientRect()
    if (!stage || rect.width === 0) return
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    stage.style.setProperty('--tilt-x', `${(x * 8).toFixed(2)}deg`)
    stage.style.setProperty('--tilt-y', `${(-y * 8).toFixed(2)}deg`)
  }
  const onPointerLeave = () => {
    const stage = stageRef.current
    if (!stage) return
    stage.style.setProperty('--tilt-x', '0deg')
    stage.style.setProperty('--tilt-y', '0deg')
  }

  return (
    <article
      ref={ref}
      className={`event-invite event-invite-${event.tone} ${visible && ready ? 'is-inview' : ''}`}
      style={{ '--invite-i': index } as CSSProperties}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <div className="event-invite-stage" ref={stageRef}>
        <div className="event-invite-frame">
          <img
            className="event-invite-art"
            src={event.art}
            alt={`${event.title} — ${event.date}`}
            width={576}
            height={1024}
            decoding="async"
          />
          <span className="event-invite-shine" aria-hidden="true" />
        </div>
      </div>
      <h3 className="sr-only">
        {event.title} — {event.date}, {event.time}, {event.venueLabel}
      </h3>
    </article>
  )
}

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

declare global {
  interface Window {
    __weddingMusicFullUrl?: string
  }
}

function MusicPlayer() {
  const starterRef = useRef<HTMLAudioElement | null>(null)
  const fullRef = useRef<HTMLAudioElement | null>(null)
  const activeRef = useRef<HTMLAudioElement | null>(null)
  const handedOffRef = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let starter = document.getElementById(
      'wedding-music',
    ) as HTMLAudioElement | null
    if (!starter) {
      starter = new Audio(media.musicStart)
      starter.id = 'wedding-music'
      starter.loop = true
      starter.preload = 'auto'
      document.body.appendChild(starter)
    }
    starterRef.current = starter
    activeRef.current = starter
    let cancelled = false

    const syncPlaying = () => {
      const active = activeRef.current
      if (!cancelled && active) setPlaying(!active.paused)
    }
    syncPlaying()

    const tryPlay = () => {
      const active = activeRef.current
      if (cancelled || !active || !active.paused) {
        syncPlaying()
        return
      }
      void active.play().then(syncPlaying, () => {})
    }

    tryPlay()
    starter.addEventListener('play', syncPlaying)
    starter.addEventListener('pause', syncPlaying)

    const retry = () => tryPlay()
    window.addEventListener('pointerdown', retry, { capture: true })
    window.addEventListener('touchstart', retry, {
      capture: true,
      passive: true,
    })
    window.addEventListener('keydown', retry, { capture: true })
    document.addEventListener('visibilitychange', retry)
    window.addEventListener('pageshow', retry)
    window.addEventListener('focus', retry)

    const crossfadeToFull = (url: string) => {
      if (cancelled || handedOffRef.current || !starter) return
      handedOffRef.current = true

      const full = new Audio(url)
      full.loop = true
      full.preload = 'auto'
      full.volume = 0
      fullRef.current = full

      const startFade = () => {
        if (cancelled) return
        const t = starter.currentTime
        try {
          full.currentTime = Math.min(t, Math.max(0, (full.duration || t) - 0.05))
        } catch {
          /* ignore */
        }
        const wasPlaying = !starter.paused
        const begin = () => {
          activeRef.current = full
          full.addEventListener('play', syncPlaying)
          full.addEventListener('pause', syncPlaying)

          const steps = 8
          let i = 0
          const tick = () => {
            i += 1
            const p = i / steps
            full.volume = p
            starter.volume = Math.max(0, 1 - p)
            if (i < steps) {
              window.setTimeout(tick, 40)
            } else {
              starter.pause()
              starter.volume = 1
            }
          }
          tick()
          syncPlaying()
        }

        if (wasPlaying) {
          void full.play().then(begin, () => {
            handedOffRef.current = false
          })
        } else {
          activeRef.current = full
          syncPlaying()
        }
      }

      if (full.readyState >= 2) startFade()
      else full.addEventListener('loadeddata', startFade, { once: true })
      full.load()
    }

    const onFullReady = () => {
      const url = window.__weddingMusicFullUrl
      if (url) crossfadeToFull(url)
    }

    if (window.__weddingMusicFullUrl) onFullReady()
    window.addEventListener('wedding-music-full-ready', onFullReady)

    // Fallback fetch if boot script did not warm the full track
    if (!window.__weddingMusicFullUrl) {
      void fetch(media.music)
        .then((res) => res.blob())
        .then((blob) => {
          if (cancelled || handedOffRef.current) return
          window.__weddingMusicFullUrl = URL.createObjectURL(blob)
          onFullReady()
        })
        .catch(() => {})
    }

    return () => {
      cancelled = true
      starter.removeEventListener('play', syncPlaying)
      starter.removeEventListener('pause', syncPlaying)
      window.removeEventListener('pointerdown', retry, true)
      window.removeEventListener('touchstart', retry, true)
      window.removeEventListener('keydown', retry, true)
      document.removeEventListener('visibilitychange', retry)
      window.removeEventListener('pageshow', retry)
      window.removeEventListener('focus', retry)
      window.removeEventListener('wedding-music-full-ready', onFullReady)
    }
  }, [])

  const toggle = () => {
    const audio = activeRef.current
    if (!audio || failed) return
    if (audio.paused) {
      void audio.play().then(
        () => setPlaying(true),
        () => setFailed(true),
      )
    } else {
      audio.pause()
      setPlaying(false)
    }
  }

  return (
    <aside className="music-player" aria-label="Wedding music">
      <button
        type="button"
        className="music-toggle"
        onClick={toggle}
        disabled={failed}
        aria-label={
          playing ? `Pause ${media.musicTitle}` : `Play ${media.musicTitle}`
        }
        title={`${media.musicTitle} · ${media.musicArtist}`}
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

type ShowPhase = 'doors' | 'wedding' | 'couple' | 'slot'

/** Motion-graphic style life over still art (Pinterest invite feel) */
function InviteLife({ tone = 'wedding' }: { tone?: 'wedding' | 'couple' }) {
  return (
    <div className={`invite-life invite-life-${tone}`} aria-hidden="true">
      <span className="life-bloom" />
      <span className="life-shimmer" />
      <span className="life-drape life-drape-l" />
      <span className="life-drape life-drape-r" />
      {Array.from({ length: 10 }, (_, i) => (
        <span key={`p${i}`} className={`life-petal life-petal-${i + 1}`} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <span key={`s${i}`} className={`life-spark life-spark-${i + 1}`} />
      ))}
      {tone === 'wedding' ? (
        <>
          <span className="life-bird life-bird-1" />
          <span className="life-bird life-bird-2" />
          <span className="life-bird life-bird-3" />
        </>
      ) : (
        <>
          <span className="life-orb life-orb-1" />
          <span className="life-orb life-orb-2" />
          <span className="life-orb life-orb-3" />
        </>
      )}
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
      <InviteLife tone="wedding" />
      <div className="invite-caption">
        <p className="invite-caption-eyebrow">With love</p>
        <p className="invite-caption-title">Our forever begins</p>
      </div>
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
      <InviteLife tone="couple" />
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

/** Tiny casino clicks / win chime — no external audio files */
function playCasinoTone(
  kind: 'pull' | 'tick' | 'stop' | 'win',
  audioCtx?: AudioContext | null,
) {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = audioCtx ?? new Ctx()
    if (ctx.state === 'suspended') void ctx.resume()
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)

    if (kind === 'pull') {
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(180, now)
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.18)
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)
      osc.start(now)
      osc.stop(now + 0.24)
    } else if (kind === 'tick') {
      osc.type = 'square'
      osc.frequency.value = 420 + Math.random() * 80
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.04, now + 0.005)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04)
      osc.start(now)
      osc.stop(now + 0.05)
    } else if (kind === 'stop') {
      osc.type = 'sine'
      osc.frequency.setValueAtTime(520, now)
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.12)
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.1, now + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16)
      osc.start(now)
      osc.stop(now + 0.18)
    } else {
      ;[523.25, 659.25, 783.99].forEach((freq, i) => {
        const o = ctx.createOscillator()
        const g = ctx.createGain()
        o.type = 'sine'
        o.frequency.value = freq
        o.connect(g)
        g.connect(ctx.destination)
        const t = now + i * 0.12
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(0.11, t + 0.02)
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
        o.start(t)
        o.stop(t + 0.4)
      })
    }
    return ctx
  } catch {
    return null
  }
}

function DateSlotMachine({
  onRevealChange,
}: {
  onRevealChange?: (revealed: boolean) => void
}) {
  const [spinning, setSpinning] = useState(false)
  const [won, setWon] = useState(false)
  const [active, setActive] = useState(false)
  const [leverPulled, setLeverPulled] = useState(false)
  const [landed, setLanded] = useState([false, false, false])
  const [strips, setStrips] = useState<string[][]>([[], [], []])
  const [offsets, setOffsets] = useState([0, 0, 0])
  const [cellH, setCellH] = useState(0)
  const frameRef = useRef<HTMLDivElement>(null)
  const reelRefs = useRef<(HTMLDivElement | null)[]>([])
  const timers = useRef<number[]>([])
  const raf = useRef(0)
  const audioRef = useRef<AudioContext | null>(null)
  const lastTick = useRef(0)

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
      void audioRef.current?.close()
    }
  }, [])

  useEffect(() => {
    if (!active) return
    const id = window.requestAnimationFrame(() => measure())
    return () => window.cancelAnimationFrame(id)
  }, [active, strips])

  useEffect(() => {
    if (won) onRevealChange?.(true)
  }, [won, onRevealChange])

  const spin = () => {
    if (spinning) return

    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
    cancelAnimationFrame(raf.current)

    audioRef.current = playCasinoTone('pull', audioRef.current) ?? audioRef.current
    setLeverPulled(true)
    timers.current.push(window.setTimeout(() => setLeverPulled(false), 420))

    const nextStrips = slotWin.map((final) =>
      shuffleSymbols(22 + Math.floor(Math.random() * 6), final),
    )

    setLanded([false, false, false])
    setWon(false)
    setStrips(nextStrips)
    setOffsets([0, 0, 0])
    setSpinning(true)
    setActive(true)

    const kick = window.setTimeout(() => {
      measure()
      const targets = nextStrips.map((s) => s.length - 1)
      const durations = [780, 1100, 1450]
      const begun = performance.now()
      const done = [false, false, false]
      lastTick.current = 0

      const spinProgress = (t: number) => {
        if (t < 0.65) return (t / 0.65) * 0.88
        const u = (t - 0.65) / 0.35
        const ease = 1 - (1 - u) ** 3
        return Math.min(1, 0.88 + 0.12 * ease)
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
            playCasinoTone('stop', audioRef.current)
            setLanded((prev) => {
              const copy = [...prev]
              copy[i] = true
              return copy
            })
          } else {
            next[i] = targets[i]
          }
        }

        if (!allDone && now - lastTick.current > 40) {
          lastTick.current = now
          if (!done.every(Boolean)) playCasinoTone('tick', audioRef.current)
        }

        setOffsets(next)
        if (!allDone) {
          raf.current = requestAnimationFrame(tick)
        } else {
          setSpinning(false)
          setWon(true)
          playCasinoTone('win', audioRef.current)
        }
      }
      raf.current = requestAnimationFrame(tick)
    }, 90)
    timers.current.push(kick)
  }

  return (
    <div
      className={`date-slot ${spinning ? 'is-spinning' : ''} ${won ? 'is-won' : ''} ${active ? 'is-active' : 'is-idle'} ${leverPulled ? 'lever-pulled' : ''}`}
    >
      <div className="date-slot-frame" ref={frameRef}>
        <div className="date-slot-stage">
          <img
            src={media.slotIdle}
            alt=""
            className="date-slot-art"
            draggable={false}
          />
          <img
            src={media.slot}
            alt=""
            className={`date-slot-art date-slot-art-clean ${active ? 'is-shown' : ''}`}
            draggable={false}
          />

          <button
            type="button"
            className="date-slot-hitbox"
            onClick={spin}
            disabled={spinning}
            aria-label={
              won
                ? 'Pull again to replay the wedding date'
                : 'Pull to reveal our wedding date'
            }
          />

          <span className="date-slot-lever-cover" aria-hidden="true" />
          <button
            type="button"
            className="date-slot-lever"
            onClick={spin}
            disabled={spinning}
            aria-label="Pull the lever"
            tabIndex={-1}
          >
            <span className="lever-mount" aria-hidden="true" />
            <span className="lever-arm" aria-hidden="true">
              <span className="lever-rod" />
              <span className="lever-ball" />
            </span>
          </button>

          <div className="date-slot-window" aria-live="polite">
              {strips.map((strip, index) => (
                <div
                  key={index}
                  ref={(el) => {
                    reelRefs.current[index] = el
                  }}
                  className={`date-slot-reel reel-${index + 1} ${spinning && !landed[index] ? 'spinning' : ''} ${landed[index] ? 'landed' : ''}`}
                >
                  {!active ? null : landed[index] ? (
                    <span className="date-slot-cell date-slot-final">
                      {strip[strip.length - 1] ?? slotWin[index]}
                    </span>
                  ) : (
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
                  )}
                </div>
              ))}
          </div>

          {!active ? (
            <span className="date-slot-pulse" aria-hidden="true" />
          ) : won ? (
            <span className="date-slot-jackpot" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => (
                <i key={i} className={`jackpot-spark jackpot-spark-${i + 1}`} />
              ))}
            </span>
          ) : null}
        </div>
      </div>
      {!spinning ? (
        <p className="date-slot-hint">
          {won ? 'Pull again · tap to replay' : 'Pull the lever · tap to play'}
        </p>
      ) : null}
      {won ? (
        <p className="sr-only" role="status">
          Wedding date revealed: {slotWin.join(' ')}
        </p>
      ) : null}
    </div>
  )
}

const INTRO_PETALS = [
  { x: 8, delay: 0, dur: 5.2, size: 1, sway: 18 },
  { x: 22, delay: 1.1, dur: 6.0, size: 0.8, sway: -14 },
  { x: 35, delay: 0.4, dur: 5.6, size: 1.15, sway: 22 },
  { x: 48, delay: 1.8, dur: 6.4, size: 0.9, sway: -20 },
  { x: 60, delay: 0.7, dur: 5.0, size: 1.05, sway: 16 },
  { x: 72, delay: 1.4, dur: 5.8, size: 0.85, sway: -18 },
  { x: 84, delay: 0.2, dur: 6.2, size: 1.1, sway: 20 },
  { x: 94, delay: 2.1, dur: 5.4, size: 0.8, sway: -12 },
  { x: 15, delay: 2.6, dur: 6.6, size: 0.95, sway: 14 },
  { x: 66, delay: 3.0, dur: 6.0, size: 1, sway: -16 },
  { x: 41, delay: 3.4, dur: 5.6, size: 0.75, sway: 18 },
  { x: 88, delay: 3.8, dur: 6.2, size: 0.9, sway: -22 },
]

function PetalShower({ on }: { on: boolean }) {
  return (
    <div className={`intro-petals ${on ? 'is-on' : ''}`} aria-hidden="true">
      {INTRO_PETALS.map((p, i) => (
        <span
          key={i}
          style={
            {
              '--x': `${p.x}%`,
              '--d': `${p.delay}s`,
              '--t': `${p.dur}s`,
              '--s': p.size,
              '--sway': `${p.sway}px`,
            } as CSSProperties
          }
        />
      ))}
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
  const stageRef = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2
    setTilt({ x, y })
  }

  return (
    <div className="brand-stage-wrap">
    <div
      ref={stageRef}
      className={`brand-stage phase-${phase}`}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      style={
        {
          '--tilt-x': tilt.x.toFixed(3),
          '--tilt-y': tilt.y.toFixed(3),
        } as CSSProperties
      }
    >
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
        aria-hidden="true"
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
        <PetalShower on={openAmount > 0.75} />
      </div>
    </div>
    </div>
  )
}

const SCROLL_KEYS = new Set([
  ' ',
  'ArrowDown',
  'ArrowUp',
  'PageDown',
  'PageUp',
  'Home',
  'End',
])

function Entrance() {
  const sectionRef = useRef<HTMLElement>(null)
  const [scrolledIn, setScrolledIn] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [phase, setPhase] = useState<ShowPhase>('doors')
  const [dateRevealed, setDateRevealed] = useState(false)
  const onSlotReveal = useCallback((revealed: boolean) => {
    if (revealed) setDateRevealed(true)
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
      // Written straight to CSS so scrolling never re-renders React
      section.style.setProperty('--entrance-p', next.toFixed(4))
      setScrolledIn(next > 0.26)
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
  }, [])

  // Couple screen: guests can pause / play the motion, and scroll for the next one
  const [coupleStill, setCoupleStill] = useState(false)
  const phaseRef = useRef<ShowPhase>(phase)
  phaseRef.current = phase
  const goNext = useCallback(() => {
    if (phaseRef.current === 'couple') setPhase('slot')
  }, [])

  // The page stays put until the guest reveals the date on the machine
  const scrollLocked = !reduced && !dateRevealed
  useEffect(() => {
    if (!scrollLocked) return
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    const root = document.documentElement
    root.classList.add('scroll-locked')
    let touchY = 0
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      if (event.deltaY > 4) goNext()
    }
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? 0
    }
    const onTouchMove = (event: TouchEvent) => {
      event.preventDefault()
      const y = event.touches[0]?.clientY ?? touchY
      if (touchY - y > 36) goNext()
    }
    const onKey = (event: KeyboardEvent) => {
      if (!SCROLL_KEYS.has(event.key)) return
      const target = event.target as HTMLElement | null
      if (target?.closest('button, a, input, textarea')) {
        if (event.key === ' ') return
      }
      event.preventDefault()
      if (['ArrowDown', 'PageDown', ' ', 'End'].includes(event.key)) goNext()
    }
    const pin = () => {
      if (window.scrollY !== 0) window.scrollTo(0, 0)
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('keydown', onKey)
    window.addEventListener('scroll', pin)
    return () => {
      root.classList.remove('scroll-locked')
      window.removeEventListener('scroll', pin)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('keydown', onKey)
    }
  }, [scrollLocked, goNext])

  // Doors open by themselves shortly after the guest lands on the site
  const [doorOpen, setDoorOpen] = useState(0)
  useEffect(() => {
    let raf = 0
    const delay = 1200
    const duration = 6000
    const startAt = performance.now() + delay
    const step = (now: number) => {
      const t = clamp((now - startAt) / duration)
      // Gentle ease-in and ease-out so the doors glide instead of snapping
      setDoorOpen(0.5 - Math.cos(Math.PI * t) / 2)
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [])
  const doorsWide = doorOpen > 0.98
  // Hold on the opened doors for a moment before the show begins
  const [introDone, setIntroDone] = useState(false)
  useEffect(() => {
    if (!doorsWide) return
    const id = window.setTimeout(() => setIntroDone(true), 3000)
    return () => window.clearTimeout(id)
  }, [doorsWide])
  // Once the date is out, scrolling crossfades the machine into the story card
  const revealed = phase === 'slot' && dateRevealed
  const inside = revealed && scrolledIn

  // Start the show once the intro video ends — do NOT clear timers on scroll
  useEffect(() => {
    if (reduced) {
      setPhase('slot')
      return
    }
    if (!introDone || showStarted.current) return

    showStarted.current = true
    // Sequence: doors → wedding → couple (stays until the guest scrolls) → slot
    setPhase('wedding')
    sequenceTimers.current.push(
      window.setTimeout(() => setPhase('couple'), 2600),
    )
  }, [introDone, reduced])


  const cueText =
    phase === 'wedding'
        ? 'A little invitation to our biggest days'
        : phase === 'couple'
          ? 'Our first dance…'
          : dateRevealed
            ? celebration.beginLabel
            : 'Tap the machine to reveal the date'

  return (
    <section
      ref={sectionRef}
      className={`entrance entrance-direct entrance-show ${reduced ? 'reduced' : ''} ${doorsWide ? 'doors-open' : ''} ${revealed ? 'is-revealed' : ''} ${coupleStill ? 'couple-still' : ''} phase-${phase}`}
      aria-label="Your invitation"
    >
      <div className="entrance-sticky">
        <div
          className="inside-invitation"
          inert={inside ? undefined : true}
        >
          <img
            src={media.storyCard}
            alt="#TheHMstory29 — A story worth celebrating. And so, the celebrations begin! Let’s make memories that last a lifetime."
            className="inside-story-card"
            width={576}
            height={1024}
            decoding="async"
          />
        </div>

        <div
          className="entrance-visual brand-entrance-visual"
        >
          <BrandStage
            openAmount={reduced ? 1 : doorOpen}
            phase={reduced ? 'slot' : phase}
            onSlotReveal={onSlotReveal}
          />
        </div>

        <h1 className="sr-only">
          {couple.partnerOne} & {couple.partnerTwo} · {celebration.dateRange}
        </h1>

        {phase === 'couple' && !reduced ? (
          <div className="couple-controls">
            <button
              type="button"
              className="couple-btn"
              onClick={() => setCoupleStill((v) => !v)}
              aria-pressed={coupleStill}
            >
              {coupleStill ? (
                <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 4.5v15l12-7.5z" fill="currentColor" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor" />
                </svg>
              )}
              {coupleStill ? 'Play' : 'Pause'}
            </button>
            <button type="button" className="couple-btn couple-next" onClick={goNext}>
              Scroll for next
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        ) : null}

        {!inside && phase !== 'doors' ? (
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
      </div>
    </section>
  )
}

function RsvpForm() {
  const [name, setName] = useState('')
  const [attendance, setAttendance] = useState<'yes' | 'no' | ''>('')
  const [wishes, setWishes] = useState('')
  const [side, setSide] = useState<'groom' | 'bride' | ''>('')
  const [error, setError] = useState('')
  const [whatsAppUrl, setWhatsAppUrl] = useState('')

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !attendance || !side) {
      setError('Please enter your name, choose whether you will attend, and pick the groom’s or bride’s side.')
      return
    }
    setError('')
    const lines = [
      `RSVP — ${couple.partnerOne} & ${couple.partnerTwo}'s wedding`,
      `Name: ${name.trim()}`,
      `Attending: ${attendance === 'yes' ? 'Yes, I’ll be there' : 'Sorry, I can’t attend'}`,
      `Guest of: ${side === 'groom' ? `Groom (${couple.partnerOne})` : `Bride (${couple.partnerTwo})`}`,
    ]
    if (wishes.trim()) lines.push(`Wish: ${wishes.trim()}`)
    const url = `https://wa.me/${rsvpWhatsApp[side]}?text=${encodeURIComponent(lines.join('\n'))}`
    setWhatsAppUrl(url)
    window.location.href = url
  }

  if (whatsAppUrl) {
    return (
      <div className="rsvp-success" role="status">
        Thank you, {name.trim()}! WhatsApp is opening with your RSVP — just
        press send.{' '}
        <a className="text-link" href={whatsAppUrl}>
          Open WhatsApp again
        </a>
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

      <fieldset className="attendance-field">
        <legend>Will you join us?</legend>
        <div className="attendance-options">
          <label className={`attendance-choice ${attendance === 'yes' ? 'is-selected' : ''}`}>
            <input
              type="radio"
              name="attendance"
              value="yes"
              checked={attendance === 'yes'}
              onChange={() => setAttendance('yes')}
            />
            <span className="attendance-mark" aria-hidden="true" />
            <span className="attendance-text">Yes, I’ll be there</span>
          </label>
          <label className={`attendance-choice ${attendance === 'no' ? 'is-selected' : ''}`}>
            <input
              type="radio"
              name="attendance"
              value="no"
              checked={attendance === 'no'}
              onChange={() => setAttendance('no')}
            />
            <span className="attendance-mark" aria-hidden="true" />
            <span className="attendance-text">Sorry, I can’t attend</span>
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

      <fieldset className="attendance-field">
        <legend>Whose guest are you?</legend>
        <div className="attendance-options">
          <label className={`attendance-choice ${side === 'groom' ? 'is-selected' : ''}`}>
            <input
              type="radio"
              name="side"
              value="groom"
              checked={side === 'groom'}
              onChange={() => setSide('groom')}
            />
            <span className="attendance-mark" aria-hidden="true" />
            <span className="attendance-text">Groom’s side · {couple.partnerOne}</span>
          </label>
          <label className={`attendance-choice ${side === 'bride' ? 'is-selected' : ''}`}>
            <input
              type="radio"
              name="side"
              value="bride"
              checked={side === 'bride'}
              onChange={() => setSide('bride')}
            />
            <span className="attendance-mark" aria-hidden="true" />
            <span className="attendance-text">Bride’s side · {couple.partnerTwo}</span>
          </label>
        </div>
      </fieldset>

      {error ? <p className="form-error">{error}</p> : null}
      <button type="submit" className="button submit">
        Send RSVP on WhatsApp
      </button>
    </form>
  )
}

export default function App() {
  const countdown = useCountdown(celebration.startDate)

  return (
    <>
      <MusicPlayer />

      <main id="top">
        <Entrance />

        <section
          id="invitation"
          className="section countdown"
          aria-label="Countdown to our celebration"
        >
          <Reveal className="section-head">
            <p className="eyebrow">Counting every moment</p>
            <h2>Until our forever begins.</h2>
          </Reveal>
          <Reveal className="countdown-grid" delay={120} variant="scale">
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
          </Reveal>
          <Reveal delay={220} variant="fade">
            <p>{celebration.beginLabel}</p>
          </Reveal>
        </section>

        <CelebrationsSection />

        <section className="story-section" aria-label="Our story">
          <div className="story-frame">
            <Reveal className="story-head">
              <p className="story-mono" aria-hidden="true">
                {storyIntro.monogram}
              </p>
              <h2 className="story-title">{storyIntro.title}</h2>
              <p className="story-subtitle">{storyIntro.subtitle}</p>
            </Reveal>

            <div className="story-timeline">
              <span className="story-spine" aria-hidden="true" />
              <span className="story-bow" aria-hidden="true" />
              {story.map((moment, index) => (
                <Reveal
                  key={moment.chapter}
                  delay={index * 90}
                  variant={index % 2 === 0 ? 'left' : 'right'}
                >
                  <article
                    className={`story-moment ${index % 2 === 0 ? 'is-photo-left' : 'is-photo-right'}`}
                    style={{ '--card-i': index } as CSSProperties}
                  >
                    <figure className="story-polaroid">
                      <img
                        src={moment.image}
                        alt={moment.imageAlt}
                        loading="lazy"
                      />
                      <figcaption>{moment.caption}</figcaption>
                    </figure>
                    <div className="story-marker" aria-hidden="true">
                      <span className="story-heart" />
                    </div>
                    <div className="story-copy">
                      <p className="story-chapter">{moment.chapter}</p>
                      <h3>{moment.title}</h3>
                      <p>{moment.text}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal className="story-forever" delay={120}>
              <p className="story-forever-date">{storyIntro.foreverDate}</p>
              <p className="story-forever-label">{storyIntro.foreverLabel}</p>
            </Reveal>

          </div>
        </section>

        <section id="venue" className="venue-meet" aria-label="Venue">
          <Reveal className="venue-meet-copy">
            <svg className="venue-meet-pin" width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="9.8" r="2.3" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <p className="eyebrow">Meet us here</p>
            <h2>Our venues</h2>
            <p className="venue-meet-city">Vadodara</p>
            <p className="venue-meet-note">
              <span className="line-block">Two beautiful places.</span>
              <span className="line-block">
                One celebration to make memories together.
              </span>
            </p>
          </Reveal>

          <div className="venue-meet-block">
            <h3 className="venue-meet-name">Shivaay</h3>
            <p className="venue-meet-address">
              Sama – Savli Rd, near Narmada Canal, New Sama, Vadodara
            </p>
            <a className="venue-meet-button" href={maps.shivaay} target="_blank" rel="noreferrer">
              Get Directions
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M7 17L17 7M9 7h8v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            <div className="venue-meet-map">
              <iframe
                title="Map to Shivaay, Vadodara"
                src={maps.shivaayEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <a className="venue-meet-route" href={maps.shivaayRoute} target="_blank" rel="noreferrer">
              Open route to Shivaay
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M7 17L17 7M9 7h8v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>

          <div className="venue-meet-block">
            <h3 className="venue-meet-name">Banyan Paradise Resort</h3>
            <p className="venue-meet-address">
              Nr. Dumad Rd, Vemali, Vadodara
            </p>
            <a className="venue-meet-button" href={maps.otherEvents} target="_blank" rel="noreferrer">
              Get Directions
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M7 17L17 7M9 7h8v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            <div className="venue-meet-map">
              <iframe
                title="Map to Banyan Paradise Resort, Vadodara"
                src={maps.banyanEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <a className="venue-meet-route" href={maps.banyanRoute} target="_blank" rel="noreferrer">
              Open route to Banyan Paradise Resort
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M7 17L17 7M9 7h8v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </section>

        <section id="gallery" className="gallery-section" aria-label="Our gallery">
          <Reveal className="section-head">
            <p className="eyebrow">Moments to treasure</p>
            <h2>Glimpses of Us</h2>
            <p className="section-intro">
              Every picture holds a little piece of our forever.
            </p>
          </Reveal>
          <div className="gallery-grid">
            {gallery.map((photo, index) => (
              <Reveal
                key={index}
                variant="scale"
                delay={index * 140}
                className="gallery-frame-wrap"
              >
                <figure className="gallery-frame">
                  {photo.src ? (
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className="gallery-placeholder" aria-hidden="true">
                      Photo {String(index + 1).padStart(2, '0')}
                    </span>
                  )}
                </figure>
              </Reveal>
            ))}
          </div>
        </section>

        <Reveal variant="fade" className="footer-reveal">
          <section className="site-footer thank-you" aria-label="Thank you">
            <img
              src={media.thankYou}
              alt="Thank you for being a part of our journey — Megha & Harshil"
              className="thank-you-card"
              width={472}
              height={1024}
              loading="lazy"
              decoding="async"
            />
          </section>
        </Reveal>

        <section id="rsvp" className="rsvp-section" aria-label="RSVP">
          <Reveal variant="up" className="rsvp-content">
            <p className="eyebrow">We saved you a seat</p>
            <h2>Celebrate with us.</h2>
            <p>Your presence will make our celebration complete.</p>
            <RsvpForm />
          </Reveal>
        </section>
      </main>
    </>
  )
}
