import { describe, expect, it } from 'bun:test';
import { readTally, tally, visitor } from '../src/middleware/tally';

describe('tally', () => {
  it('tells crawlers from people by the name they give', () => {
    expect(visitor('Mozilla/5.0 (compatible; ExampleBot/1.0)')).toBe('crawler');
    expect(visitor(null)).toBe('crawler');
    expect(visitor('Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Safari/605.1.15')).toBe('visitor');
  });

  it('lists the most frequent answers first and starts over', () => {
    readTally();
    for (const kind of ['rendered', 'from memory', 'from memory']) tally(kind);
    expect(readTally()).toBe('from memory 2, rendered 1');
    expect(readTally()).toBe('');
  });
});
