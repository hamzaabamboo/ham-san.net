import { expect, test } from 'bun:test';
import { pause } from '../src/components/home/studio/parts';

const busy = (time: number) => {
  const end = performance.now() + time;
  while (performance.now() < end);
};

test('several parts of the room can wait for their turn at once', async () => {
  const finished: string[] = [];
  const build = async (name: string) => {
    for (let step = 0; step < 3; step++) {
      busy(26);
      await pause();
    }
    finished.push(name);
  };
  await Promise.race([
    Promise.all(['desk', 'balcony', 'skyline'].map(build)),
    new Promise((resolve) => setTimeout(resolve, 2000))
  ]);
  expect(finished.sort()).toEqual(['balcony', 'desk', 'skyline']);
});
