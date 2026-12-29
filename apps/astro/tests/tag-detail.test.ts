import { afterEach, expect, spyOn, test } from 'bun:test';
import { graphQLSdk } from '../src/graphql';
import { readTagDetail } from '../src/graphql/tag-detail';

type Directory = Awaited<ReturnType<typeof graphQLSdk.fetchAboutMe>>;

const spies: { mockRestore: () => void }[] = [];
afterEach(() => spies.splice(0).forEach((spy) => spy.mockRestore()));

test('addresses of missing tags share one look at the directory', async () => {
  let clock = 1_000_000;
  const tags = [{ title: 'React', slug: 'react', projects: [], experiences: [] }];
  spies.push(spyOn(Date, 'now').mockImplementation(() => clock));
  const directory = spyOn(graphQLSdk, 'fetchAboutMe').mockImplementation(
    async () => ({ experiences: [], educations: [], tags: [...tags] }) as unknown as Directory
  );
  spies.push(directory);

  expect((await readTagDetail('react', 'en'))?.tag?.title).toBe('React');
  clock += 1000;
  for (const slug of ['gone', 'old', 'gone', 'older'])
    expect(await readTagDetail(slug, 'en')).toBeUndefined();
  expect(directory).toHaveBeenCalledTimes(2);

  tags.push({ title: 'Astro', slug: 'astro', projects: [], experiences: [] });
  clock += 10_000;
  expect((await readTagDetail('astro', 'en'))?.tag?.title).toBe('Astro');
  expect(directory).toHaveBeenCalledTimes(3);
});
