import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  celebration,
  couple,
  events,
  media,
  shuffle,
  story,
  venues,
} from './content'
import './App.css'

type Attendance = 'yes' | 'no' | ''

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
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
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="12"
        fill="#fff7f9"
        stroke="#d48a9c"
        strokeWidth="1.5"
      />
      <path
        d="M32 44c-6.8-5-11.2-9.9-11.2-14.5 0-4.1 2.9-6.7 6.4-6.7 2.1 0 3.9 1 4.8 2.5 0.9-1.5 2.7-2.5 4.8-2.5 3.5 0 6.4 2.6 6.4 6.7C43.2 34.1 38.8 39 32 44z"
        fill="#d48a9c"
      />
    </svg>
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
      void audio.play().then(() => setPlaying(true)).catch(() => setFailed(true))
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
        aria-label={
          playing
            ? `Pause ${media.musicTitle}`
            : `Play ${media.musicTitle}`
        }
        title={`${media.musicTitle} · ${media.musicArtist} (Pixabay)`}
      >
        <span className="music-dot" aria-hidden="true" />
        {failed
          ? 'Music unavailable'
          : playing
            ? `Pause · ${media.musicTitle}`
            : `Play · ${media.musicTitle}`}
      </button>
    </aside>
  )
}

function DoorEntrance({
  onProgress,
}: {
  onProgress: (progress: number) => void
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    const video = videoRef.current
    if (!section || !video) return

    let frame = 0

    const update = () => {
      frame = 0
      const max = Math.max(1, section.offsetHeight - window.innerHeight)
      const scrolled = clamp(-section.getBoundingClientRect().top, 0, max)
      const next = scrolled / max
      setProgress(next)
      onProgress(next)

      if (ready && Number.isFinite(video.duration) && video.duration > 0) {
        const time = next * Math.max(0, video.duration - 0.05)
        if (Math.abs(video.currentTime - time) > 0.04) {
          video.currentTime = time
        }
      }
    }

    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        update()
      })
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [onProgress, ready])

  return (
    <section
      ref={sectionRef}
      className="door-entrance"
      aria-label="Open the invitation"
    >
      <div className="door-sticky">
        <div className="door-heading">
          <p className="eyebrow">Scroll to open the doors</p>
          <h1 className="door-title">
            {couple.partnerOne} & {couple.partnerTwo}
          </h1>
        </div>

        <div className="door-stage">
          <video
            ref={videoRef}
            className="door-video"
            src={media.danceVideo}
            muted
            playsInline
            preload="auto"
            aria-label="Doors opening into our celebration"
            onLoadedMetadata={() => {
              const video = videoRef.current
              if (!video) return
              video.pause()
              video.currentTime = 0
              setReady(true)
            }}
          />
          <div
            className="door-glow"
            style={{ opacity: 0.15 + progress * 0.55 }}
            aria-hidden="true"
          />
        </div>

        <p className="opening-cue">
          {progress < 0.08
            ? 'Scroll gently to open the doors'
            : progress < 0.95
              ? 'The doors are opening…'
              : 'Welcome in'}
        </p>

        {progress > 0.92 ? (
          <a className="text-link door-continue" href="#invitation">
            Continue to invitation →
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
  const [attendance, setAttendance] = useState<Attendance>('')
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
      <p className="rsvp-success" role="status">
        Thank you{name.trim() ? `, ${name.trim()}` : ''}. We’ve saved your note
        with love.
      </p>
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

      {error ? <p className="form-error">{error}</p> : null}
      <button type="submit" className="button">
        Submit RSVP
      </button>
    </form>
  )
}

export default function App() {
  const countdown = useCountdown(celebration.startDate)
  const [doorProgress, setDoorProgress] = useState(0)
  const [unlocked, setUnlocked] = useState(false)
  const handleDoorProgress = useCallback((progress: number) => {
    setDoorProgress(progress)
  }, [])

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
      <nav className="site-nav" aria-label="Main navigation">
        <a className="monogram" href="#top" aria-label="Wedding home">
          <WeddingEmblem />
          <span className="nav-hashtag">{couple.hashtag}</span>
        </a>
        <a href="#celebrations">The celebrations</a>
        <a href="#venue">The venue</a>
        <a className="nav-rsvp" href="#rsvp">
          RSVP
        </a>
      </nav>

      <MusicPlayer shouldPlay={doorProgress > 0.04} unlocked={unlocked} />

      <main id="top">
        <DoorEntrance onProgress={handleDoorProgress} />

        <section
          id="invitation"
          className="invite-hero"
          aria-label="Invitation"
        >
          <div className="petal-wash" aria-hidden="true" />
          <p className="eyebrow">Together with our families</p>
          <h1>
            {couple.partnerOne} & {couple.partnerTwo}
          </h1>
          <p className="date">{celebration.dateRange}</p>
          <p className="hero-note">A little invitation to our biggest days.</p>
        </section>

        <section className="section countdown" aria-label="Countdown">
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
          <p>Our celebrations begin 27th January 2027</p>
        </section>

        <section className="section story-section" aria-label="Our story">
          <p className="eyebrow">Every love has a story</p>
          <h2>Our Story.</h2>
          <div className="story-timeline">
            {story.map((moment) => (
              <article className="story-moment" key={moment.title}>
                <div className="story-spacer" />
                <div className="story-marker" aria-hidden="true">
                  <span />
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
          className="section events-section"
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
                  <a
                    className="event-venue"
                    href={event.map}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {event.venueLabel} →
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="venue" className="section venue-galleries" aria-label="Venue">
          <p className="eyebrow">Meet us here</p>
          <h2>Where love gathers.</h2>
          <p className="section-intro">
            Two beautiful places in {celebration.city}. Photos shuffle each visit
            — a little preview of the settings awaiting you.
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
        </section>

        <section id="rsvp" className="rsvp-section" aria-label="RSVP">
          <div className="rsvp-visual" aria-hidden="true">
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
