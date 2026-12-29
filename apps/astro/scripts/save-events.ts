import { writeFile } from 'node:fs/promises';
import { collectEvents } from '../src/utils/eventernote-saved';

const path = process.argv[2];
if (!path) throw new Error('Usage: bun scripts/save-events.ts <file>');
const saved = await collectEvents();
if (saved) {
  await writeFile(path, JSON.stringify(saved));
  console.log(
    `Saved ${saved.calendar.events.length} events and ${saved.profile.favoriteArtists.length} artists, read at ${new Date(saved.savedAt).toISOString()}.`
  );
} else {
  console.log('No complete calendar. The server starts without a saved one.');
}
