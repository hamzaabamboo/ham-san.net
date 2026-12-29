import { readFileSync } from 'node:fs';
import { fetchEventernoteCalendar, type EventernoteCalendar } from './eventernote-calendar';
import {
  EVENTERNOTE_PROFILE_URL,
  fetchEventernoteHtml,
  fetchFavoriteArtistEvents,
  parseEventernoteProfile
} from './eventernote-source';
import type { EventernoteProfile } from './eventernote-types';

/** Goes up when the shape of the file changes. A file in another format counts as none. */
const FORMAT = 1;

/** A complete calendar from the build of this version. The server shows it until its first own read. */
export type SavedEvents = {
  format: typeof FORMAT;
  savedAt: number;
  calendar: EventernoteCalendar;
  profile: EventernoteProfile;
};

const isComplete = ({ format, savedAt, calendar, profile }: SavedEvents) =>
  format === FORMAT &&
  Number.isFinite(savedAt) &&
  savedAt <= Date.now() &&
  calendar.complete === true &&
  calendar.events.length > 0 &&
  calendar.events.every(
    ({ id, title, dateKey, artists }) =>
      Boolean(id && title) && /^\d{4}-\d{2}-\d{2}$/.test(dateKey) && Array.isArray(artists)
  ) &&
  Boolean(profile.username) &&
  profile.favoriteArtists.length > 0 &&
  profile.favoriteArtists.every(
    ({ name, href, eventDates }) => name && (!href || Array.isArray(eventDates))
  );

export const readSavedEvents = (path = process.env.EVENTS_FILE): SavedEvents | undefined => {
  if (!path) return;
  try {
    const saved = JSON.parse(readFileSync(path, 'utf8')) as SavedEvents;
    if (isComplete(saved)) return saved;
  } catch {
    return;
  }
};

/** Asks until calendar and artists are complete. Gives up without an answer, never with a partial one. */
export async function collectEvents(tries = 2, pause = 60_000): Promise<SavedEvents | undefined> {
  let calendar: EventernoteCalendar | undefined;
  let profile: EventernoteProfile | undefined;
  let savedAt = Date.now();
  for (let left = tries; left > 0; left -= 1) {
    try {
      if (!calendar?.complete) {
        savedAt = Date.now();
        calendar = await fetchEventernoteCalendar(calendar);
      }
      if (!profile?.favoriteArtists.length)
        profile = parseEventernoteProfile(await fetchEventernoteHtml(EVENTERNOTE_PROFILE_URL));
      const dates = await fetchFavoriteArtistEvents(
        profile.favoriteArtists.filter((artist) => !artist.eventDates)
      );
      profile.favoriteArtists = profile.favoriteArtists.map((artist) => ({
        ...artist,
        ...dates.get(artist.name)
      }));
      const saved: SavedEvents = { format: FORMAT, savedAt, calendar, profile };
      if (isComplete(saved)) return saved;
    } catch {
      // The next try asks again.
    }
    if (left > 1) await new Promise((resolve) => setTimeout(resolve, pause));
  }
}
