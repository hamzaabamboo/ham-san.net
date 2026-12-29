export type Daylight = 'day' | 'night';

export const daylightAt = (date = new Date()): Daylight => {
  const hour = Number(
    new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      hourCycle: 'h23',
      timeZone: 'Asia/Tokyo'
    }).format(date)
  );
  return hour >= 6 && hour < 18 ? 'day' : 'night';
};

const heads = {
  paper: { day: '#fff6e9', night: '#ffeedb' },
  warm: { day: '#fbe6cb', night: '#f8ddbb' },
  tangerine: { day: '#ffa047', night: '#f5943c' },
  sky: { day: '#63c6ff', night: '#54b4ee' }
} satisfies Record<string, Record<Daylight, string>>;
const headOf: Record<string, keyof typeof heads> = {
  '': 'sky',
  '/events': 'sky',
  '/notes': 'sky',
  '/contact': 'sky',
  '/tags': 'sky',
  '/projects': 'warm',
  '/about': 'tangerine'
};
export const headColour = (address: string, light: Daylight) => {
  const path = address.replace(/^\/[^/]+|\/+$/g, '');
  const detail = /^\/(?:notes|projects|hobbies)\/(?!photography)./.test(path);
  return heads[headOf[path] ?? (detail ? 'tangerine' : path.startsWith('/tags') ? 'sky' : 'paper')][
    light
  ];
};
export const roomModelNames = [
  'projects',
  'notes',
  'hobbies',
  'events',
  'photos',
  'about',
  'contact',
  'tags'
] as const;
export type RoomModelName = (typeof roomModelNames)[number];
export const homeStops = {
  'home-title': 0,
  'home-builds': 1,
  'home-now': 2,
  'home-photos': 3,
  'home-notes': 6,
  'home-work': 6,
  'home-crowd': 7,
  'home-practice': 9,
  'home-outro': 11
} as const;
export const roomStops: Partial<Record<RoomModelName, keyof typeof homeStops>> = {
  projects: 'home-builds',
  notes: 'home-notes',
  events: 'home-crowd',
  hobbies: 'home-practice',
  photos: 'home-photos'
};
