export const couple = {
  partnerOne: 'Harshil',
  partnerTwo: 'Megha',
  short: 'H & M',
  hashtag: '#HarshilWedsMegha',
}

export const celebration = {
  dateRange: '27th – 30th January 2027',
  startDate: '2027-01-27T10:00:00',
  beginLabel: 'Our celebrations begin 27th January 2027',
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
    role: 'Mehndi · Mandap Muhrat · Haldi · Garba · Reception',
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
  doors: '/brand/doors.jpg',
  reveal: '/brand/invitation-reveal.jpg',
  couple: '/brand/couple-dance.jpg',
  slot: '/brand/save-date-slot.jpg',
  logo: '/brand/logo-hm.jpg',
}

/** Symbols that scroll past while reels juggle */
export const slotSymbols = [
  '❀',
  '✦',
  '27',
  'JAN',
  '2027',
  '♡',
  '14',
  'FEB',
  '2026',
  '08',
  'MAR',
] as const

export const slotWin = ['27', 'JAN', '2027'] as const

export const story = [
  {
    date: '2025',
    title: 'When our paths crossed',
    text: 'The beginning of a story only we could write.',
  },
  {
    date: '2026',
    title: 'All the little moments',
    text: 'The laughter, the adventures, and the memories we hold close.',
  },
  {
    date: '29th January 2027',
    title: 'Our forever begins',
    text: 'We can’t wait to celebrate our next chapter with you.',
  },
]

export const events = [
  {
    id: 'mehndi',
    number: '01',
    label: 'A TOUCH OF HENNA',
    title: 'Mehndi',
    description:
      'Hands painted in henna, hearts full of joy — an evening of colour and celebration.',
    date: '27th January 2027',
    time: 'Time to be announced',
    map: maps.otherEvents,
    venueLabel: 'Banyan Paradise Resort',
    tone: 'mehndi',
    art: '/event-sangeet.png',
  },
  {
    id: 'haldi-garba',
    number: '02',
    label: 'GOLDEN JOY & GARBA',
    title: 'Mandap Muhrat, Haldi Carnival & Garba',
    description:
      'Turmeric, music, and dancing under the lights — a carnival of love before the big day.',
    date: '28th January 2027',
    time: 'Time to be announced',
    map: maps.otherEvents,
    venueLabel: 'Banyan Paradise Resort',
    tone: 'haldi',
    art: '/event-haldi.png',
  },
  {
    id: 'wedding',
    number: '03',
    label: 'OUR FOREVER BEGINS',
    title: 'Wedding',
    description:
      'Join us as we begin our forever, surrounded by your love and blessings.',
    date: '29th January 2027',
    time: 'Time to be announced',
    map: maps.wedding,
    venueLabel: 'Shivaay',
    tone: 'wedding',
    art: '/event-wedding.png',
  },
  {
    id: 'reception',
    number: '04',
    label: 'AN EVENING TOGETHER',
    title: 'Reception',
    description:
      'Dinner, dancing, and celebrating with all our favourite people.',
    date: '30th January 2027',
    time: 'Time to be announced',
    map: maps.otherEvents,
    venueLabel: 'Banyan Paradise Resort',
    tone: 'reception',
    art: '/event-sangeet.png',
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
