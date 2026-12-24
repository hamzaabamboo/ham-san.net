export type Listen = {
  playing: boolean;
  track: string;
  artist: string;
  cover?: string;
  total?: number;
};

type LastfmTrack = {
  name?: string;
  artist?: { '#text'?: string; name?: string };
  image?: { '#text'?: string; size?: string }[];
  '@attr'?: { nowplaying?: string };
};
type LastfmAnswer = {
  recenttracks?: { track?: LastfmTrack | LastfmTrack[]; '@attr'?: { total?: string } };
};
type BrainzListen = {
  track_metadata?: {
    track_name?: string;
    artist_name?: string;
    mbid_mapping?: { caa_id?: number | null; caa_release_mbid?: string | null } | null;
  };
};
type BrainzAnswer = { payload?: { listens?: BrainzListen[] } };

const emptyCover = '2a96cbd8b46e442fc41c2b86b821562f';

export const lastfmListen = (answer: LastfmAnswer): Listen => {
  const [latest] = [answer.recenttracks?.track ?? []].flat();
  if (!latest?.name) throw new Error('Last.fm has no recent track');
  const cover = latest.image?.findLast((image) => image['#text'])?.['#text'];
  return {
    playing: latest['@attr']?.nowplaying === 'true',
    track: latest.name,
    artist: latest.artist?.['#text'] ?? latest.artist?.name ?? '',
    cover: cover && !cover.includes(emptyCover) ? cover : undefined,
    total: Number(answer.recenttracks?.['@attr']?.total) || undefined
  };
};

export const brainzListen = (
  now: BrainzAnswer | undefined,
  recent: BrainzAnswer | undefined,
  total?: number
): Listen => {
  const [playing] = now?.payload?.listens ?? [];
  const [played] = recent?.payload?.listens ?? [];
  const song = (playing ?? played)?.track_metadata;
  if (!song?.track_name) throw new Error('ListenBrainz has no recent track');
  const { caa_id: id, caa_release_mbid: release } = song.mbid_mapping ?? {};
  return {
    playing: Boolean(playing),
    track: song.track_name,
    artist: song.artist_name ?? '',
    cover:
      id && release ? `https://coverartarchive.org/release/${release}/${id}-250.jpg` : undefined,
    total: total || undefined
  };
};

const setting = (name: 'LISTENBRAINZ_USER' | 'LASTFM_API_KEY') =>
  process.env[name] ?? import.meta.env[name];

export const readListen = async (
  request: (url: string) => Promise<Response>,
  lastfmUser: string
): Promise<(Listen & { href: string }) | undefined> => {
  const listener = setting('LISTENBRAINZ_USER');
  if (listener) {
    const ask = async (path: string) =>
      (await request(`https://api.listenbrainz.org/1/user/${listener}/${path}`)).json();
    const [now, recent, count] = await Promise.all([
      ask('playing-now').catch(() => undefined),
      ask('listens?count=1'),
      ask('listen-count').catch(() => undefined)
    ]);
    return {
      ...brainzListen(now, recent, count?.payload?.count),
      href: `https://listenbrainz.org/user/${listener}/`
    };
  }
  const key = setting('LASTFM_API_KEY');
  if (!key) return undefined;
  const query = new URLSearchParams({
    method: 'user.getrecenttracks',
    user: lastfmUser,
    api_key: key,
    format: 'json',
    limit: '1'
  });
  const answer = await request(`https://ws.audioscrobbler.com/2.0/?${query}`);
  return {
    ...lastfmListen(await answer.json()),
    href: `https://www.last.fm/user/${lastfmUser}`
  };
};
