// ─────────────────────────────────────────────────────────────
//  All site copy and data lives here. Swap anything in this file
//  and the layout follows. Images live in public/img/. Any `ph` without `src`
//  falls back to a placeholder gradient.
// ─────────────────────────────────────────────────────────────

export type Tone = 'night' | 'dusk' | 'desert' | 'snow' | 'sea' | 'people' | 'red' | 'city'
/** an image: `src` is the picture, `tone` + `label` the placeholder used when there is no `src` */
export interface PhSpec { tone: Tone; label: string; src?: string }
export type StatementToken = string | { img: PhSpec } | { count: number; unit: string }
export interface Sky {
  id: string; name: string; country: string; coords: string
  bortle: number; sqm: number; alt: number; nights: number
  season: string; text: string; ph: PhSpec; seed: number
}
export interface Step { n: string; title: string; ph: PhSpec; text: string }
export interface Note { q: string; who: string; from: string; site: string; month: string; year: string }
export interface Departure { start: string; end: string; site: string; seats: number; price: string }
export interface SiteClock { label: string; tz: string }

export const brand = {
  name: 'Umbra',
  mark: '◐',
  email: 'night@umbra.example',
  cta: 'Reserve a night',
}

export const nav = [
  { label: 'Why', href: '#why' },
  { label: 'Skies', href: '#skies' },
  { label: 'The week', href: '#week' },
  { label: 'Departures', href: '#departures' },
]

export const loader = {
  from: 9,
  to: 1,
  caption: 'Bortle class',
  line: 'Switching off the city',
}

export const hero = {
  titleTop: 'See the',
  titleBottom: 'whole sky',
  body: 'Field residencies in the last certified dark-sky reserves. Twelve guests, two astronomers, no streetlights for a hundred kilometres.',
  scrollHint: 'Scroll to explore',
}

export const why: { statement: StatementToken[]; scatterIntro: string; scatterBody: string; photos: PhSpec[] } = {
  // strings are words, {img} drops an inline picture, {count} rolls a number
  statement: [
    'Four in five people live under a sky too bright for the Milky Way.',
    { img: { tone: 'city', label: 'City glow', src: 'img/city-glow.webp' } },
    'So we drive until the map turns black,',
    { count: 1284, unit: 'km' },
    'past the last streetlight.',
  ],
  scatterIntro: 'Every guest gets a film camera with a single roll. ',
  scatterBody: 'Nobody shoots the stars on it. They shoot each other, in the red light, at three in the morning. These are some of those frames.',
  photos: [
    { tone: 'red', label: 'Red torch, tent', src: 'img/frame-red-torch.webp' },
    { tone: 'dusk', label: 'Last light, ridge', src: 'img/frame-ridge.webp' },
    { tone: 'people', label: 'Tea at 03:00', src: 'img/frame-tea.webp' },
    { tone: 'night', label: 'Tripods', src: 'img/frame-tripods.webp' },
    { tone: 'desert', label: 'Salt flat', src: 'img/frame-salt-flat.webp' },
    { tone: 'people', label: 'Blankets', src: 'img/frame-blankets.webp' },
    { tone: 'dusk', label: 'Van, blue hour', src: 'img/frame-van.webp' },
    { tone: 'red', label: 'Logbook', src: 'img/frame-logbook.webp' },
    { tone: 'night', label: 'Dome open', src: 'img/frame-dome.webp' },
    { tone: 'snow', label: 'Frost on lens', src: 'img/frame-frost.webp' },
  ],
}

export const skies: { title: [string, string]; list: Sky[] } = {
  title: ['Five skies', 'still dark'],
  list: [
    {
      id: 'atacama',
      name: 'Atacama',
      country: 'Chile',
      coords: '22.91° S · 68.20° W',
      bortle: 1, sqm: 22.0, alt: 2400, nights: 7,
      season: 'April — September',
      text: 'High desert, almost no water in the air. The Magellanic Clouds rise before midnight and the zodiacal light is bright enough to cast a glow on the sand.',
      ph: { tone: 'desert', label: 'Atacama plateau at night', src: 'img/sky-atacama.webp' },
      seed: 11,
    },
    {
      id: 'namibrand',
      name: 'NamibRand',
      country: 'Namibia',
      coords: '25.21° S · 16.01° E',
      bortle: 1, sqm: 21.9, alt: 1100, nights: 7,
      season: 'May — October',
      text: 'Red gravel plains ringed by quartz mountains that swallow the last hint of horizon glow. On moonless nights the galactic core casts soft shadows across the dunes.',
      ph: { tone: 'desert', label: 'NamibRand dunes under the core', src: 'img/sky-namibrand.webp' },
      seed: 23,
    },
    {
      id: 'aoraki',
      name: 'Aoraki Mackenzie',
      country: 'New Zealand',
      coords: '43.99° S · 170.46° E',
      bortle: 2, sqm: 21.8, alt: 1029, nights: 7,
      season: 'March — August',
      text: 'A broad alpine basin shielded by the Southern Alps. Crisp glacial air holds the southern cross steady above Lake Tekapo while winter frost silences the wind.',
      ph: { tone: 'snow', label: 'Aoraki Mackenzie basin', src: 'img/sky-aoraki.webp' },
      seed: 37,
    },
    {
      id: 'lapalma',
      name: 'La Palma',
      country: 'Canary Islands',
      coords: '28.76° N · 17.89° W',
      bortle: 1, sqm: 21.9, alt: 2396, nights: 7,
      season: 'June — November',
      text: 'Above the trade-wind cloud inversion, the Atlantic disappears beneath a white sea. A national Sky Law keeps every town below pointed strictly downward.',
      ph: { tone: 'sea', label: 'La Palma caldera rim', src: 'img/sky-lapalma.webp' },
      seed: 53,
    },
    {
      id: 'jasper',
      name: 'Jasper',
      country: 'Canada',
      coords: '52.87° N · 118.08° W',
      bortle: 2, sqm: 21.6, alt: 1067, nights: 7,
      season: 'September — March',
      text: 'Eleven thousand square kilometres of pine forest and glacial valleys. Long autumn nights sweep from summer nebulae straight into green ribbons of aurora.',
      ph: { tone: 'night', label: 'Jasper mountain silhouette', src: 'img/sky-jasper.webp' },
      seed: 71,
    },
  ],
}

export const week: { title: [string, string]; steps: Step[] } = {
  title: ['From dusk', 'to first light'],
  steps: [
    {
      n: '01',
      title: 'Blue hour & alignment',
      ph: { tone: 'dusk', label: 'Setting tripods at blue hour', src: 'img/week-01.webp' },
      text: 'Phones go into the tin box before dinner. As the horizon drops from cobalt to rust, we polar-align the mounts, check dew heaters and let the optics reach ambient cold.',
    },
    {
      n: '02',
      title: 'Dark adaptation',
      ph: { tone: 'red', label: 'Red headlamps over star maps', src: 'img/week-02.webp' },
      text: 'For thirty minutes nobody looks at anything brighter than a 660 nm red torch. Gradually the eye stops reading the sky as dots and starts seeing its dust, structure and depth.',
    },
    {
      n: '03',
      title: 'Meridian transit',
      ph: { tone: 'night', label: 'Observing at the meridian', src: 'img/week-03.webp' },
      text: 'Around midnight the Milky Way arches straight overhead. We work through the evening target list slowly: twenty-minute sketches, globular clusters, galaxies a few million years late.',
    },
    {
      n: '04',
      title: 'Three in the morning',
      ph: { tone: 'people', label: 'Cardamom tea in the windbreak', src: 'img/week-04.webp' },
      text: 'The camp grows quiet except for thermos lids and shutter clicks. Wool blankets come out around the windbreak; the astronomers swap stories about telescopes at four thousand metres.',
    },
    {
      n: '05',
      title: 'Astronomical dawn',
      ph: { tone: 'dusk', label: 'Zodiacal cone at first light', src: 'img/week-05.webp' },
      text: 'An hour before sunrise the zodiacal cone rises off the eastern ridge. One last naked-eye sweep of the winter constellations, lenses capped, boots crunching back to warm beds.',
    },
  ],
}

export const notes: { ghost: string; list: Note[] } = {
  ghost: 'Field notes',
  list: [
    { q: 'I thought I had seen stars in the Alps. On the third night in Atacama I had to sit down in the gravel because the dust lanes looked three-dimensional.', who: 'Maren Lindholm', from: 'Oslo', site: 'Atacama', month: 'May', year: '2025' },
    { q: 'Thirty minutes after putting on the red headlamp, my shoulders dropped two inches. I did not check the time for six straight nights.', who: 'Kenji Takahashi', from: 'Kyoto', site: 'NamibRand', month: 'Jun', year: '2025' },
    { q: 'Nobody talks about the silence of a dark sky. Without city hum, the wind moving across quartz sand sounds like waves.', who: 'Ines Delgado', from: 'Lisbon', site: 'NamibRand', month: 'Jul', year: '2025' },
    { q: 'We brewed cardamom tea at 03:15 while the Large Magellanic Cloud hung right above the van roof. That single hour paid for the whole year.', who: 'Tomasz Kowalski', from: 'Kraków', site: 'Atacama', month: 'Aug', year: '2025' },
    { q: 'Watching the trade-wind clouds lock beneath the caldera felt like stepping onto another planet. The sky above La Palma had no edge.', who: 'Nadia Benali', from: 'Marseille', site: 'La Palma', month: 'Sep', year: '2025' },
    { q: 'Drawing M31 with graphite under a dim red clip light taught me more about seeing than ten years of staring through camera screens.', who: 'Hannah Okafor', from: 'Bristol', site: 'Jasper', month: 'Oct', year: '2025' },
    { q: 'I arrived with three lenses and shot two frames the entire week. Turns out my own eyes were the instrument I came to calibrate.', who: 'David Morales', from: 'Austin', site: 'Aoraki Mackenzie', month: 'Apr', year: '2025' },
    { q: 'Frost welded the tripod collar shut by 02:00. We laughed until tears froze, wrapped a wool scarf around it and kept observing until dawn.', who: 'Freja Nørgaard', from: 'Copenhagen', site: 'Jasper', month: 'Nov', year: '2025' },
    { q: 'By day four the Milky Way stopped looking like a photograph and started looking like weather — something living overhead that moves with the night.', who: 'Samir Patel', from: 'Mumbai', site: 'Atacama', month: 'Jun', year: '2026' },
    { q: 'Two astronomers who never rush you, twelve strangers who learn to whisper, and a horizon with zero orange glow in any direction.', who: 'Claire Beaumont', from: 'Lyon', site: 'La Palma', month: 'Jul', year: '2026' },
    { q: 'When the zodiacal light finally stood straight up off the salt flat before sunrise, nobody said a word for twenty full minutes.', who: 'Mateo Herrera', from: 'Bogotá', site: 'Atacama', month: 'Aug', year: '2026' },
    { q: 'Driving back into the first streetlight felt oddly loud. A month later I still walk outside at midnight just to check on Orion.', who: 'Aiko Watanabe', from: 'Sapporo', site: 'Aoraki Mackenzie', month: 'May', year: '2026' },
  ],
}

export const departures: { title: [string, string]; subtitle: string; list: Departure[] } = {
  title: ['Every departure', 'sits on a new moon'],
  subtitle: 'Moon phase calculated live for the middle night of each seven-night residency.',
  list: [
    { start: '2027-01-04', end: '2027-01-11', site: 'jasper', seats: 3, price: '$4,200' },
    { start: '2027-02-03', end: '2027-02-10', site: 'atacama', seats: 0, price: '$4,850' },
    { start: '2027-03-05', end: '2027-03-12', site: 'aoraki', seats: 5, price: '$4,600' },
    { start: '2027-04-03', end: '2027-04-10', site: 'atacama', seats: 2, price: '$4,850' },
    { start: '2027-05-03', end: '2027-05-10', site: 'namibrand', seats: 4, price: '$5,100' },
    { start: '2027-06-01', end: '2027-06-08', site: 'lapalma', seats: 0, price: '$3,950' },
    { start: '2027-07-01', end: '2027-07-08', site: 'namibrand', seats: 6, price: '$5,100' },
    { start: '2027-08-30', end: '2027-09-06', site: 'lapalma', seats: 3, price: '$3,950' },
  ],
}

export const closing = {
  word: 'um·bra',
  pos: 'noun',
  ipa: '/ˈʌm.brə/',
  def: 'The innermost, darkest part of a shadow — the cone within which the light source is completely blocked.',
  titleTop: 'Into',
  titleBottom: 'the dark',
  body: 'Twelve bunks per new moon. Write to us if you want one before the next window closes.',
  cta: 'Reserve a night',
  hint: 'Scroll slowly through totality',
}

export const footer: { clocks: SiteClock[]; links: { label: string; href: string }[]; note: string } = {
  clocks: [
    { label: 'Atacama', tz: 'America/Santiago' },
    { label: 'NamibRand', tz: 'Africa/Windhoek' },
    { label: 'Aoraki', tz: 'Pacific/Auckland' },
    { label: 'La Palma', tz: 'Atlantic/Canary' },
  ],
  links: [
    { label: 'Why', href: '#why' },
    { label: 'Skies', href: '#skies' },
    { label: 'The week', href: '#week' },
    { label: 'Departures', href: '#departures' },
  ],
  note: 'Fictional dark-sky field residencies. Real reserves, AI-made photographs.',
}
