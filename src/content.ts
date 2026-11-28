export const couple = {
  partnerOne: 'Harshil',
  partnerTwo: 'Megha',
  short: 'H & M',
  hashtag: '#HarshilWedsMegha',
}

export const celebration = {
  dateRange: '28th – 30th January 2027',
  startDate: '2027-01-28T12:00:00',
  beginLabel: 'Our celebrations begin 28th January 2027',
  city: 'Vadodara',
}

export const maps = {
  wedding: 'https://maps.app.goo.gl/kfA8cFqheZA8P1no8?g_st=ic',
  otherEvents: 'https://maps.app.goo.gl/2xBms2QyMYC2wiap9?g_st=ic',
}

export const venues = {
  wedding: {
    name: 'Shivaay',
    address: 'Sama – Savli Rd, near Narmada Canal, New Sama, Vadodara',
    map: maps.wedding,
    role: 'Marriage ceremony',
    photos: [
      '/venue/shivaay-1.jpg',
      '/venue/shivaay-2.jpg',
      '/venue/shivaay-3.jpg',
      '/venue/shivaay-4.jpg',
      '/venue/shivaay-lawn.jpg',
    ],
  },
  celebrations: {
    name: 'Banyan Paradise Resort',
    address: 'Nr. Dumad Rd, Vemali, Vadodara',
    map: maps.otherEvents,
    role: 'Haldi · Phere · Bollywood Night · Reception',
    photos: [
      '/venue/banyan-1.jpg',
      '/venue/banyan-2.jpg',
      '/venue/banyan-3.jpg',
      '/venue/banyan-4.jpg',
    ],
  },
}

export const media = {
  music: '/media/wedding-music.mp3?v=pixabay-wedding-165605',
  musicTitle: 'Wedding',
  musicArtist: 'The_Mountain',
  doors: '/brand/doors.jpg?v=light-cream',
  reveal: '/brand/invitation-reveal.jpg',
  couple: '/brand/couple-dance.jpg',
  slot: '/brand/save-date-poster.jpg?v=gif2',
  slotGif: '/brand/save-date-reveal.gif?v=gif2',
  slotFinal: '/brand/save-date-final.jpg?v=gif2',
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
  '27',
  'JAN',
  '2027',
] as const

export const slotWin = ['27', 'JAN', '2027'] as const

export const story = [
  {
    date: '2025',
    title: 'When our paths crossed',
    text: 'The beginning of a story only we could write.',
    image: '/story/story-paths.jpg',
    imageAlt: 'Sample photo — the day our paths first crossed',
  },
  {
    date: '2026',
    title: 'All the little moments',
    text: 'The laughter, the adventures, and the memories we hold close.',
    image: '/story/story-moments.jpg',
    imageAlt: 'Sample photo — little moments along the way',
  },
  {
    date: '29th January 2027',
    title: 'Our forever begins',
    text: 'We can’t wait to celebrate our next chapter with you.',
    image: '/story/story-forever.jpg',
    imageAlt: 'Sample photo — our forever begins',
  },
]

export const events = [
  {
    id: 'saffron',
    number: '01',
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
    id: 'phere',
    number: '02',
    label: 'PHERE & FOREVER',
    title: 'The Phere & Forever',
    description:
      'Sacred vows, soft petals, and the beginning of forever together.',
    date: 'Friday, 29th January 2027',
    time: '6:30 PM onwards',
    map: maps.otherEvents,
    venueLabel: 'Banyan Paradise Resort, Vadodara',
    tone: 'wedding',
    art: '/events/phere-forever.jpg',
  },
  {
    id: 'bollywood',
    number: '03',
    label: 'BOLLYWOOD BLING',
    title: 'Bollywood Bling',
    description:
      'Lights, music, and a night of pure Bollywood glamour with us.',
    date: 'Friday, 29th January 2027',
    time: '6:30 P.M. onwards',
    map: maps.otherEvents,
    venueLabel: 'Banyan Paradise Resort, Vadodara',
    tone: 'sangeet',
    art: '/events/bollywood-bling.jpg',
  },
  {
    id: 'starry',
    number: '04',
    label: 'STARRY NIGHT',
    title: 'Starry Night',
    description:
      'An evening under the stars — dinner, dancing, and celebration.',
    date: 'Saturday, 30th January 2027',
    time: '7:30 p.m. onwards',
    map: maps.otherEvents,
    venueLabel: 'Banyan Paradise Resort, Vadodara',
    tone: 'reception',
    art: '/events/starry-night.jpg',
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
