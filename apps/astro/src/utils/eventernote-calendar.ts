import {
  EVENTERNOTE_PROFILE_URL,
  fetchEventernoteHtml,
  parseEventernoteEvents
} from './eventernote-source';
import type { EventernoteEvent } from './eventernote-types';

export const uniqueEvents = (events: EventernoteEvent[]) => [
  ...new Map(events.map((event) => [event.id, event])).values()
];

export async function fetchEventernoteCalendar() {
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((resolve) => setTimeout(resolve, 1000));
    const html = await fetchEventernoteHtml(`${EVENTERNOTE_PROFILE_URL}/events?limit=10000`);
    const events = parseEventernoteEvents(html);
    if (uniqueEvents(events).length === events.length) return events;
  }
  throw new Error('Incomplete Eventernote calendar');
}
