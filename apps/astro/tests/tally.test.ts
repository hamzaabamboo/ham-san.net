import { describe, expect, it } from 'bun:test';
import { answerKind, readTally, tally, visitor } from '../src/middleware/tally';

describe('tally', () => {
  it('tells crawlers from people by the name they give', () => {
    expect(visitor('Mozilla/5.0 (compatible; ExampleBot/1.0)')).toBe('crawler');
    expect(visitor(null)).toBe('crawler');
    expect(visitor('HamSanNet/warmup')).toBe('warmup');
    expect(visitor('Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Safari/605.1.15')).toBe('visitor');
  });

  it('groups slow answers and errors without recording search terms or paths', () => {
    const kind = (path: string, status = 200, ms = 1) =>
      answerKind(new URL(path, 'https://example.test'), status, true, ms);
    expect(kind('/ja/hobbies/photography?who=private')).toBe('rendered with a query photos');
    expect(kind('/en/projects/unnamed', 200, 2500)).toBe('rendered projects slow');
    expect(kind('/en/api/outline-asset?id=private', 504)).toBe('504 with a query asset');
    expect(kind('/en/api/outline-asset.webp?id=private', 504)).toBe('504 with a query asset');
    expect(kind('/th/arbitrary/path', 404)).toBe('404 other');
    expect(kind('/fr/notes/anything', 404)).toBe('404 other');
    expect(kind('/ja/notes/anything')).toBe('rendered');
  });

  it('lists the most frequent answers first and starts over', () => {
    readTally();
    for (const kind of ['rendered', 'from memory', 'from memory']) tally(kind);
    expect(readTally()).toBe('from memory 2, rendered 1');
    expect(readTally()).toBe('');
  });
});
