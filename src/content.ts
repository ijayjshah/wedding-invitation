export const couple = {
  partnerOne: 'Harshil',
  partnerTwo: 'Megha',
  short: 'H & M',
  hashtag: '#HarshilWedsMegha',
}

// RSVPs are sent on WhatsApp to the side the guest picks (digits only, no leading 0)
export const rsvpWhatsApp = {
  groom: '447798686617',
  bride: '447301234503',
}

export const celebration = {
  dateRange: '27th – 30th January 2027',
  startDate: '2027-01-27T16:30:00',
  beginLabel: 'Our celebrations begin 27th January 2027',
  city: 'Vadodara',
}

export const maps = {
  wedding: 'https://maps.app.goo.gl/kfA8cFqheZA8P1no8?g_st=ic',
  otherEvents: 'https://maps.app.goo.gl/2xBms2QyMYC2wiap9?g_st=ic',
  henna:
    'https://www.google.com/maps/search/?api=1&query=C-21+Sweta+Park-2+Harni-Warsiya+Ring+Road+Vadodara',
  shivaay: 'https://maps.app.goo.gl/X43h17adHoH8YXgGA?g_st=iw',
  shivaayEmbed:
    'https://maps.google.com/maps?q=Shivaay,+Sama+-+Savli+Rd,+near+Narmada+Canal,+New+Sama,+Vadodara,+Gujarat+390024&z=15&output=embed',
  shivaayRoute:
    'https://www.google.com/maps/dir/?api=1&destination=Shivaay,+Sama+-+Savli+Rd,+near+Narmada+Canal,+New+Sama,+Vadodara,+Gujarat+390024',
  banyanEmbed:
    'https://maps.google.com/maps?q=Banyan+Paradise+Resort,+Nr+Dumad+Rd,+Vemali,+Vadodara,+Gujarat+391740&ll=22.36690,73.20119&z=15&output=embed',
  banyanRoute:
    'https://www.google.com/maps/dir/?api=1&destination=Banyan+Paradise+Resort,+Nr+Dumad+Rd,+Vemali,+Vadodara,+Gujarat+391740',
}

export const venues = {
  henna: {
    name: 'Sweta Park-2',
    address: 'C-21, Sweta Park-2, Harni-Warsiya Ring Road, Vadodara',
    map: maps.henna,
    role: 'The Henna Affair',
    photos: [] as string[],
  },
  celebrations: {
    name: 'Banyan Paradise Resort',
    address: 'Nr. Dumad Rd, Vemali, Vadodara',
    map: maps.otherEvents,
    role: 'Mandap Muhrat · Saffron Stories · Bollywood Night · Phere & Forever · Starry Night',
    photos: [] as string[],
  },
}

export const media = {
  music: '/media/wedding-music.mp3?v=mobile2',
  musicTitle: 'Our song',
  musicArtist: 'Megha & Harshil',
  doors: '/brand/doors.jpg?v=light-cream',
  storyCard: '/brand/story-card.jpg?v=hmstory29-peacock',
  thankYou: '/brand/thankyou.jpg?v=hmstory29-peacock',
  reveal: '/brand/invitation-reveal.jpg',
  couple: '/brand/couple-dance.jpg?v=fairytale1',
  slot: '/brand/save-date-slot-clean.jpg?v=clean-reels2',
  slotIdle: '/brand/save-date-slot.jpg?v=anim-lever4',
  logo: '/brand/logo-hm.jpg',
  nagada: '/brand/nagada.webp?v=alpha4',
  peacock: '/brand/peacock.webp?v=alpha4',
  elephant: '/brand/elephant.webp?v=visible1',
  flowers: '/brand/flowers.webp?v=visible1',
}

/** Casino-style reel faces (wedding twist) while spinning */
export const slotSymbols = [
  '7',
  'BAR',
  '★',
  '❀',
  '♡',
  '✦',
  '💍',
  '29',
  'JAN',
  '2027',
] as const

export const slotWin = ['29', 'JAN', '2027'] as const

// Gallery photos — drop files in public/gallery/ and list them here.
export const gallery = [
  {
    src: '/gallery/video-coming.jpg?v=1',
    alt: 'Our video is coming soon — Harshil and Megha',
    orientation: 'landscape' as const,
  },
  {
    src: '/gallery/photos-coming.jpg?v=1',
    alt: 'More photos are coming soon — Harshil and Megha',
    orientation: 'portrait' as const,
  },
]

export const storyIntro = {
  monogram: 'M | H',
  title: 'Our Story',
  subtitle: 'FROM 2017 TO FOREVER',
  foreverDate: '29 January 2027',
  foreverLabel: 'THE BEGINNING OF FOREVER',
}

export const story = [
  {
    chapter: 'Chapter One',
    title: 'It all began in 2017',
    caption: '2017',
    text: 'Two young hearts, little smiles, and a friendship that blossomed into a love meant to last forever.',
    image: '/story/ch1.jpg?v=orig1',
    imageAlt: 'Harshil and Megha — school days, 2017',
  },
  {
    chapter: 'Chapter Two',
    title: 'Growing together',
    caption: 'Somewhere along the way ♡',
    text: 'Miles apart when Harshil moved to the UK — yet every mile made us stronger, closer, and more certain of forever.',
    image: '/story/ch2.jpg?v=orig1',
    imageAlt: 'Harshil and Megha growing together across the miles',
  },
  {
    chapter: 'Chapter Three',
    title: 'Two families, one beginning',
    caption: 'With love & blessings ♡',
    text: "With our families' love, blessings and a happy yes, two families became one beautiful beginning.",
    image: '/story/ch3.jpg?v=orig1',
    imageAlt: 'Harshil and Megha with family blessings',
  },
  {
    chapter: 'Chapter Four',
    title: 'The forever question',
    caption: 'The promise ♡',
    text: 'A heartfelt yes, and a promise to choose each other for a lifetime.',
    image: '/story/ch4.jpg?v=orig1',
    imageAlt: 'Harshil and Megha — the forever promise',
  },
  {
    chapter: 'Chapter Five',
    title: 'And now… forever',
    caption: '2027 ♡',
    text: 'From school sweethearts to forever us — ready to begin the rest of our story together.',
    image: '/story/ch5.jpg?v=orig1',
    imageAlt: 'Harshil and Megha — forever begins',
  },
]

export const events = [
  {
    id: 'henna',
    number: '01',
    label: 'THE HENNA AFFAIR',
    title: 'The Henna Affair',
    description:
      'Mehndi magic, floral blooms, and the first colours of our celebration.',
    date: 'Wednesday, 27th January 2027',
    time: '4:30 PM onwards',
    map: maps.henna,
    venueLabel: 'C-21, Sweta Park-2, Harni-Warsiya Ring Road, Vadodara',
    tone: 'haldi',
    art: '/events/henna-affair.jpg',
  },
  {
    id: 'mandap',
    number: '02',
    label: 'MANDAP MUHRAT',
    title: 'Mandap Muhrat',
    description:
      'Blessings, sacred beginnings, and the auspicious start of our wedding rituals.',
    date: 'Thursday, 28th January 2027',
    time: '11:00 am onwards',
    map: maps.otherEvents,
    venueLabel: 'Banyan Paradise Resort, Vadodara',
    tone: 'haldi',
    art: '/events/mandap-muhrat.jpg',
  },
  {
    id: 'saffron',
    number: '03',
    label: 'SAFFRON STORIES',
    title: 'Saffron stories',
    description:
      'Haldi carnival colours, laughter, and golden moments under the sun.',
    date: 'Thursday, 28th January 2027',
    time: '12:00 pm onwards',
    map: maps.otherEvents,
    venueLabel: 'Banyan Paradise Resort, Vadodara',
    tone: 'haldi',
    art: '/events/saffron-stories.jpg',
  },
  {
    id: 'bollywood',
    number: '04',
    label: 'BOLLYWOOD NIGHT',
    title: 'Bollywood Night',
    description:
      'Lights, music, and a night of pure Bollywood glamour with us.',
    date: 'Thursday, 28th January 2027',
    time: '6:30 PM onwards',
    map: maps.otherEvents,
    venueLabel: 'Banyan Paradise Resort, Vadodara',
    tone: 'sangeet',
    art: '/events/bollywood-bling.jpg?v=28jan',
  },
  {
    id: 'phere',
    number: '05',
    label: 'PHERE & FOREVER',
    title: 'The Phere & Forever',
    description:
      'Sacred vows, soft petals, and the beginning of forever together.',
    date: 'Friday, 29th January 2027',
    time: '6:30 PM onwards',
    map: maps.shivaay,
    venueLabel: 'Shivaay Party Plot, New Sama, Vadodara',
    tone: 'wedding',
    art: '/events/phere-forever.jpg?v=shivaay',
  },
  {
    id: 'starry',
    number: '06',
    label: 'EVENING OF BLISS',
    title: 'Evening of Bliss',
    description:
      'An evening under the stars — dinner, dancing, and celebration.',
    date: 'Saturday, 30th January 2027',
    time: '7:30 p.m. onwards',
    map: maps.otherEvents,
    venueLabel: 'Banyan Paradise Resort, Vadodara',
    tone: 'reception',
    art: '/events/starry-night.jpg?v=evening-bliss',
  },
] as const

export function shuffle<T>(items: T[]): T[] {
  const next = [...items]
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[next[i], next[j]] = [next[j], next[i]]
  }
  return next
}
