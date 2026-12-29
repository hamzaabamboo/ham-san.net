import { localStorageCollection } from '../personal-sync/browser';
import { createDirect } from '../personal-sync/direct';
import { KEY, reportMarks } from './progress';

/** Two devices marked the same skill differently: the further mark stays. Everything else joins by itself. */
const further = (_: unknown, mine: unknown, theirs: unknown) =>
  mine === 'learned' || theirs === 'learned' ? 'learned' : 'learning';

const collections = {
  progress: localStorageCollection({
    includes: (key) => key === KEY,
    live: true,
    mark: 'skill-tree:progress',
    rules: { [KEY]: (path) => (path.length === 2 ? further : undefined) },
    titles: { [KEY]: 'Learned and learning' }
  })
};

/** Only with a registered public address. Without a connection nothing is requested and no database is opened. */
const publicUrl: string | undefined = import.meta.env.PUBLIC_SKILLS_ACCOUNT_URL;
export const account = publicUrl
  ? createDirect({
      app: 'skill-tree',
      publicUrl,
      collections,
      server: import.meta.env.PUBLIC_SKILLS_ACCOUNT_SERVER
    })
  : undefined;

if (account)
  reportMarks(() => {
    if (account.isConnected()) account.sync.touch('progress', KEY);
  });
