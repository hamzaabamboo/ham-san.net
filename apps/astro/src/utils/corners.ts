export const corners = {
  projects: 'projects',
  notes: 'notes',
  hobbies: 'hobbies',
  events: 'events',
  photos: 'photos',
  room: 'room',
  about: 'about',
  contact: 'contact',
  tags: 'tags',
  missing: 'missing'
} as const;

export type Corner = keyof typeof corners;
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

export const cornerImage = (corner: Corner, light: Daylight) => ({
  src: `/images/room/${corner}-${light}.webp`,
  srcset: `/images/room/${corner}-${light}-small.webp 960w, /images/room/${corner}-${light}.webp 1904w`
});

export const fieldColour: Record<Daylight, string> = { day: '#ffb877', night: '#eea468' };
export const frontStill = (light: Daylight) => {
  const still = `/models/home/front-${light}`;
  return {
    src: `${still}-2400.webp`,
    srcset: `${still}-1280.webp 1280w, ${still}-2400.webp 2400w`
  };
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
export const roomModelImage = (model: RoomModelName, light: Daylight) =>
  `/images/room/model-${model}-${light}.webp`;

export const homeStops = {
  'home-title': 0,
  'home-builds': 1,
  'home-now': 2,
  'home-photos': 3,
  'home-notes': 6,
  'home-work': 6,
  'home-crowd': 7,
  'home-practice': 9,
  'home-outro': 9
} as const;
export const roomStops: Partial<Record<RoomModelName, keyof typeof homeStops>> = {
  projects: 'home-builds',
  notes: 'home-notes',
  events: 'home-crowd',
  photos: 'home-photos'
};
