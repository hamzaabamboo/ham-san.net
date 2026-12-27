import { fold } from '../utils/fold';
import { photoAddress, photoFacets, photoFilters, type PhotoFacet } from '../utils/photo-gallery';

type Tile = Record<PhotoFacet, string[]> & { post: string; words: string };
export type Selection = ReturnType<ReturnType<typeof photoIndex>['select']>;

const byFacet = <T>(create: () => T) => ({
  person: create(),
  event: create(),
  tag: create()
});

export const photoIndex = () => {
  const names = byFacet(() => new Map<string, string>());
  const order = byFacet(() => new Set<string>());
  const tiles: Tile[] = [];
  const addTile = (data: Record<string, string>) => {
    const tile = structuredClone({
      post: data['data-post'],
      words: fold(data['data-words'] ?? ''),
      person: (data['data-person'] ?? '').split('|').filter(Boolean),
      event: (data['data-event'] ?? '').split('|').filter(Boolean),
      tag: (data['data-tag'] ?? '').split('|').filter(Boolean)
    });
    for (const facet of photoFacets) for (const key of tile[facet]) order[facet].add(key);
    tiles.push(tile);
  };

  const select = (url: URL) => {
    const params = url.searchParams;
    const filters = photoFilters(params, (facet) => [...order[facet], ...names[facet].keys()]);
    const address = photoAddress(url.pathname.replace(/\/$/, ''), params);
    const misspelt = photoFacets.find((facet) => (params.get(facet) ?? '') !== filters[facet]);
    const redirect = misspelt && address(misspelt, filters[misspelt]);
    const terms = fold(filters.q).split(/\s+/).filter(Boolean);
    const counts = byFacet(() => new Map<string, number>());
    const posts = new Set<string>();
    const visible = new Set<number>();
    const eager = new Set<number>();
    for (const [index, tile] of tiles.entries()) {
      if (!terms.every((term) => tile.words.includes(term))) continue;
      const missed = photoFacets.filter((key) => filters[key] && !tile[key].includes(filters[key]));
      if (missed.length > 1) continue;
      if (!missed.length) {
        visible.add(index);
        if (visible.size <= 4) eager.add(index);
        posts.add(tile.post);
      }
      for (const facet of missed.length ? missed : photoFacets) {
        const group = counts[facet];
        group.set('', (group.get('') ?? 0) + 1);
        for (const value of tile[facet]) group.set(value, (group.get(value) ?? 0) + 1);
      }
    }
    const count = (key: PhotoFacet, value: string) => counts[key].get(value) ?? 0;
    const label = (key: PhotoFacet) => {
      const choice = filters[key];
      if (!choice) return String(Math.max(0, counts[key].size - 1));
      return names[key].get(choice) ?? (key === 'tag' ? '#' : '') + choice;
    };
    const unknown = (key: PhotoFacet) => filters[key] && !names[key].has(filters[key]);
    const filtered = Object.values(filters).some(Boolean);
    return {
      url,
      filters,
      address,
      redirect,
      count,
      label,
      unknown,
      filtered,
      visible,
      eager,
      posts
    };
  };
  return { names, tiles, addTile, select };
};
