import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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

function useInView<T extends HTMLElement>(margin = '0px 0px -10% 0px') {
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
      { rootMargin: margin, threshold: 0.12 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [margin])

  return { ref, visible }
}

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

function EventInviteFx({ tone }: { tone: (typeof events)[number]['tone'] }) {
  if (tone === 'haldi') {
    return (
      <div className="invite-fx invite-fx-haldi" aria-hidden="true">
        <span className="fx-sun" />
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className={`fx-petal fx-petal-${i + 1}`} />
        ))}
      </div>
    )
  }
  if (tone === 'wedding') {
    return (
      <div className="invite-fx invite-fx-wedding" aria-hidden="true">
        <span className="fx-veil" />
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} className={`fx-rose fx-rose-${i + 1}`} />
        ))}
        <span className="fx-mandap-glow" />
      </div>
    )
  }
  if (tone === 'sangeet') {
    return (
      <div className="invite-fx invite-fx-sangeet" aria-hidden="true">
        <span className="fx-curtain fx-curtain-l" />
        <span className="fx-curtain fx-curtain-r" />
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={`fx-bling fx-bling-${i + 1}`} />
        ))}
      </div>
    )
  }
  return (
    <div className="invite-fx invite-fx-reception" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} className={`fx-star fx-star-${i + 1}`} />
      ))}
      <span className="fx-moon-glow" />
    </div>
  )
}

const eventMotifs: Record<
  (typeof events)[number]['tone'],
  { src: string; place: string }[]
> = {
  haldi: [
    { src: media.flowers, place: 'motif-event motif-event-tl' },
    { src: media.flowers, place: 'motif-event motif-event-br' },
  ],
  wedding: [
    { src: media.peacock, place: 'motif-event motif-event-tr' },
    { src: media.flowers, place: 'motif-event motif-event-bl' },
  ],
  sangeet: [
    { src: media.nagada, place: 'motif-event motif-event-tl' },
    { src: media.nagada, place: 'motif-event motif-event-tr motif-flip' },
  ],
  reception: [
    { src: media.elephant, place: 'motif-event motif-event-bl' },
    { src: media.elephant, place: 'motif-event motif-event-br motif-flip' },
  ],
}

function EventInviteCard({
  event,
  index,
}: {
  event: (typeof events)[number]
  index: number
}) {
  const { ref, visible } = useInView<HTMLElement>()
  const motifs = eventMotifs[event.tone] ?? []

  return (
    <article
      ref={ref}
      className={`event-invite event-invite-${event.tone} ${visible ? 'is-inview' : ''}`}
      style={{ '--invite-i': index } as CSSProperties}
    >
      <div className="event-invite-stage">
        {motifs.map((motif, i) => (
          <MotifGif
            key={`${event.id}-${i}`}
            src={motif.src}
            className={motif.place}
            imgClassName="motif-gif"
          />
        ))}
        <div className="event-invite-frame">
          <img
            className="event-invite-art"
            src={event.art}
            alt={`${event.title} — ${event.date}`}
            loading="lazy"
          />
          <EventInviteFx tone={event.tone} />
          <span className="event-invite-shine" aria-hidden="true" />
        </div>
      </div>
      <div className="event-invite-meta">
        <p className="event-kicker">
          {event.number} · {event.label}
        </p>
        <h3>{event.title}</h3>
        <p className="event-description">{event.description}</p>
        <p className="event-date">{event.date}</p>
        <p className="event-time">{event.time}</p>
        <p className="event-venue">{event.venueLabel}</p>
        <a
          className="text-link"
          href={event.map}
          target="_blank"
          rel="noreferrer"
        >
          Get directions →
        </a>
      </div>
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
      <div className="invite-caption">
        <p className="invite-caption-eyebrow">Harshil & Megha</p>
        <p className="invite-caption-title">May I have this dance?</p>
      </div>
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
  const revealed = useRef(false)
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
    onRevealChange?.(won)
  }, [won, onRevealChange])

  const spin = () => {
    if (spinning || revealed.current) return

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
      // Snappy casino timing — quick spin, staggered lock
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
          revealed.current = true
          setSpinning(false)
          setWon(true)
          playCasinoTone('win', audioRef.current)
        }
      }
      raf.current = requestAnimationFrame(tick)
    }, 90)
    timers.current.push(kick)
  }

  const busy = won || spinning

  return (
    <div
      className={`date-slot ${spinning ? 'is-spinning' : ''} ${won ? 'is-won' : ''} ${active ? 'is-active' : 'is-idle'} ${leverPulled ? 'lever-pulled' : ''}`}
    >
      <div className="date-slot-frame" ref={frameRef}>
        <div className="date-slot-stage">
          <img
            src={media.slot}
            alt=""
            className="date-slot-art"
            draggable={false}
          />

          <button
            type="button"
            className="date-slot-hitbox"
            onClick={spin}
            disabled={busy}
            aria-label={
              won
                ? 'Wedding date revealed: 27 January 2027'
                : 'Pull to reveal our wedding date'
            }
          />

          {/* Cover painted lever; animated lever sits on top */}
          <span className="date-slot-lever-cover" aria-hidden="true" />
          <button
            type="button"
            className="date-slot-lever"
            onClick={spin}
            disabled={busy}
            aria-label="Pull the lever"
            tabIndex={-1}
          >
            <span className="lever-mount" aria-hidden="true" />
            <span className="lever-arm" aria-hidden="true">
              <span className="lever-rod" />
              <span className="lever-ball" />
            </span>
          </button>

          {active ? (
            <div className="date-slot-window" aria-live="polite">
              <span className="date-slot-glass" aria-hidden="true" />
              {strips.map((strip, index) => (
                <div
                  key={index}
                  ref={(el) => {
                    reelRefs.current[index] = el
                  }}
                  className={`date-slot-reel reel-${index + 1} ${spinning && !landed[index] ? 'spinning' : ''} ${landed[index] ? 'landed' : ''}`}
                >
                  {landed[index] ? (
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
          ) : null}

          {!won ? (
            <span className="date-slot-pulse" aria-hidden="true" />
          ) : (
            <span className="date-slot-jackpot" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => (
                <i key={i} className={`jackpot-spark jackpot-spark-${i + 1}`} />
              ))}
            </span>
          )}
        </div>
      </div>
      {!active && !won ? (
        <p className="date-slot-hint">Pull the lever · tap to play</p>
      ) : null}
      {won ? (
        <p className="sr-only" role="status">
          Wedding date revealed: 27 January 2027
        </p>
      ) : null}
    </div>
  )
}

function MotifGif({
  src,
  className,
  imgClassName,
}: {
  src: string
  className: string
  imgClassName: string
}) {
  return (
    <span className={`motif ${className}`} aria-hidden="true">
      <img src={src} alt="" className={imgClassName} draggable={false} />
    </span>
  )
}

function CeremonyMotifs({
  openAmount,
  phase,
}: {
  openAmount: number
  phase: ShowPhase
}) {
  // Keep entrance light — peacock only on the first (doors) screen
  if (phase !== 'doors') return null
  return (
    <div
      className="ceremony-motifs"
      aria-hidden="true"
      style={{ opacity: 0.85 + openAmount * 0.15 }}
    >
      <MotifGif
        src={media.peacock}
        className="motif-peacock motif-peacock-main"
        imgClassName="motif-gif"
      />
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

    </div>
    <CeremonyMotifs openAmount={openAmount} phase={phase} />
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
    // Sequence: doors → wedding → dancing couple → slot (gentler pacing)
    setPhase('wedding')
    sequenceTimers.current.push(
      window.setTimeout(() => setPhase('couple'), 3400),
      window.setTimeout(() => setPhase('slot'), 3400 + 8200),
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
            ? celebration.beginLabel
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
  index = 0,
}: {
  title: string
  subtitle: string
  address: string
  map: string
  photos: string[]
  index?: number
}) {
  const [shots] = useState(() => shuffle(photos).slice(0, 4))
  const { ref, visible } = useInView<HTMLElement>()

  return (
    <article
      ref={ref}
      className={`venue-card reveal reveal-up ${visible ? 'is-inview' : ''}`}
      style={{ '--reveal-delay': `${index * 120}ms` } as CSSProperties}
    >
      <div className="venue-card-copy">
        <p className="eyebrow">{subtitle}</p>
        <h3>{title}</h3>
        <p className="venue-address">{address}</p>
        <a className="button" href={map} target="_blank" rel="noreferrer">
          Open in Google Maps
        </a>
      </div>
      <div className="venue-mosaic" aria-label={`${title} photos`}>
        {shots.map((src, shotIndex) => (
          <figure key={src} className={`venue-shot venue-shot-${shotIndex + 1}`}>
            <img src={src} alt={`${title} glimpse ${shotIndex + 1}`} loading="lazy" />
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

        <section className="story-section" aria-label="Our story">
          <Reveal className="section-head">
            <p className="eyebrow">Every love has a story</p>
            <h2>Our Story.</h2>
          </Reveal>
          <div className="story-timeline">
            {story.map((moment, index) => (
              <Reveal
                key={moment.title}
                delay={index * 100}
                variant={index % 2 === 0 ? 'left' : 'right'}
              >
                <article
                  className={`story-moment ${index % 2 === 0 ? 'is-photo-left' : 'is-photo-right'}`}
                >
                  <figure className="story-photo">
                    <img
                      src={moment.image}
                      alt={moment.imageAlt}
                      loading="lazy"
                    />
                  </figure>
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
              </Reveal>
            ))}
          </div>
        </section>

        <section
          id="celebrations"
          className="section celebrations-section"
          aria-label="Celebrations"
        >
          <Reveal className="section-head">
            <p className="eyebrow">A celebration of love</p>
            <h2>Three days. A lifetime of memories.</h2>
            <p className="section-intro">
              Scroll through each invite — every celebration has its own night to remember.
            </p>
          </Reveal>
          <div className="event-invite-list">
            {events.map((event, index) => (
              <EventInviteCard key={event.id} event={event} index={index} />
            ))}
          </div>
        </section>

        <section id="venue" className="venue-galleries" aria-label="Venue">
          <Reveal className="section-head">
            <p className="eyebrow">Meet us here</p>
            <h2>Where love gathers.</h2>
            <p className="section-intro">
              Two beautiful places in {celebration.city}. A little preview of where
              we’ll celebrate together.
            </p>
          </Reveal>
          <div className="venue-stack">
            <VenueGallery
              title={venues.wedding.name}
              subtitle={venues.wedding.role}
              address={venues.wedding.address}
              map={venues.wedding.map}
              photos={venues.wedding.photos}
              index={0}
            />
            <VenueGallery
              title={venues.celebrations.name}
              subtitle={venues.celebrations.role}
              address={venues.celebrations.address}
              map={venues.celebrations.map}
              photos={venues.celebrations.photos}
              index={1}
            />
          </div>
          <Reveal className="venue-map-actions" delay={160} variant="fade">
            <a className="button" href={maps.wedding} target="_blank" rel="noreferrer">
              Wedding map
            </a>
            <a
              className="button button-ghost"
              href={maps.otherEvents}
              target="_blank"
              rel="noreferrer"
            >
              Celebrations map
            </a>
          </Reveal>
        </section>

        <section id="rsvp" className="rsvp-section" aria-label="RSVP">
          <Reveal variant="left" className="rsvp-photo">
            <img
              src="/event-wedding.png"
              alt="An illustrated celebration portrait"
              loading="lazy"
            />
            <span>our forever, with you.</span>
          </Reveal>
          <Reveal variant="right" delay={140} className="rsvp-content">
            <p className="eyebrow">We saved you a seat</p>
            <h2>Celebrate with us.</h2>
            <p>Your presence will make our celebration complete.</p>
            <RsvpForm />
          </Reveal>
        </section>
      </main>

      <Reveal variant="fade" className="footer-reveal">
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
      </Reveal>
    </>
  )
}
