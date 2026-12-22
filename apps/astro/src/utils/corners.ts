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
