import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  celebration,
  couple,
  events,
  maps,
  media,
  shuffle,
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
    <svg
      viewBox="0 0 64 64"
      className="wedding-emblem"
      aria-hidden="true"
    >
      <rect
        x="6"
        y="6"
        width="52"
        height="52"
        rx="8"
        fill="#fff7f9"
        stroke="#d48a9c"
        strokeWidth="1.5"
      />
      <text
        x="32"
        y="34"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#4a3040"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontSize="18"
      >
        {couple.short}
      </text>
      <path
        d="M46 14c-2.2 0-3.4 1.4-3.8 2.2C41.8 15.4 40.6 14 38.4 14c-2.6 0-4.2 2-4.2 4.4 0 4.2 5.2 8.2 8 10.2 2.8-2 8-6 8-10.2 0-2.4-1.6-4.4-4.2-4.4z"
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

function VillaDoors({ openAmount }: { openAmount: number }) {
  const left = `perspective(1000px) rotateY(${-openAmount * 100}deg)`
  const right = `perspective(1000px) rotateY(${openAmount * 100}deg)`

  return (
    <div className="villa-plane">
      <div className="door-light" />
      <svg
        viewBox="0 0 1672 941"
        className="villa-base"
        aria-hidden="true"
      >
        <defs>
          <mask id="villa-hole">
            <rect width="1672" height="941" fill="white" />
            <path
              d="M658 578 V234 Q658 90 824 90 Q986 90 986 234 V578Z"
              fill="black"
            />
          </mask>
        </defs>
        <image
          href={media.villa}
          width="1672"
          height="941"
          mask="url(#villa-hole)"
        />
      </svg>
      <svg
        viewBox="0 0 1672 941"
        className="door door-left"
        style={{ transform: left }}
        aria-hidden="true"
      >
        <defs>
          <clipPath id="left-door">
            <path d="M658 578 V234 Q658 90 824 90 V578Z" />
          </clipPath>
        </defs>
        <image
          href={media.villa}
          width="1672"
          height="941"
          clipPath="url(#left-door)"
        />
      </svg>
      <svg
        viewBox="0 0 1672 941"
        className="door door-right"
        style={{ transform: right }}
        aria-hidden="true"
      >
        <defs>
          <clipPath id="right-door">
            <path d="M824 90 Q986 90 986 234 V578 H824Z" />
          </clipPath>
        </defs>
        <image
          href={media.villa}
          width="1672"
          height="941"
          clipPath="url(#right-door)"
        />
      </svg>
    </div>
  )
}

function Entrance({ onProgress }: { onProgress: (progress: number) => void }) {
  const sectionRef = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)
  const [reduced, setReduced] = useState(false)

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
    }
  }, [onProgress])

  // Doors open → invitation. No mid-scroll video.
  const doorOpen = clamp((progress - 0.04) / 0.42)
  const headingOpacity = 1 - clamp((progress - 0.02) / 0.18)
  const visualOpacity = 1 - clamp((progress - 0.55) / 0.18)
  const inside = reduced || progress >= 0.72

  return (
    <section
      ref={sectionRef}
      className={`entrance entrance-direct ${reduced ? 'reduced' : ''}`}
      aria-label="Your invitation opens as you scroll"
    >
      <div className="entrance-sticky">
        <div
          className="inside-invitation"
          inert={inside ? undefined : true}
          style={{ opacity: inside ? 1 : 0 }}
        >
          <span className="tiny-flower">✧</span>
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
          className="entrance-visual"
          style={{
            opacity: inside ? 0 : visualOpacity,
            // @ts-expect-error CSS custom property
            '--entrance-scale': inside ? 1 : 1 + doorOpen * 0.55,
          }}
        >
          <VillaDoors openAmount={reduced ? 1 : doorOpen} />
        </div>

        <div className="entrance-heading" style={{ opacity: headingOpacity }}>
          <p className="eyebrow">Together with our families</p>
          <h1>
            {couple.partnerOne} <em>&</em> {couple.partnerTwo}
          </h1>
          <p className="date">{celebration.dateRange}</p>
          <p className="hero-note">A little invitation to our biggest days.</p>
        </div>

        {!inside && progress < 0.45 ? (
          <p className="opening-cue">
            Scroll gently — the doors will open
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
