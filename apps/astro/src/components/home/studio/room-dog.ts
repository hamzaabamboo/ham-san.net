import { kennelOf, openKennel } from '../play/kennel';
import type { bindTargets } from './targets';
import type { World } from './world';

export const roomDog = (
  world: World,
  targets: ReturnType<typeof bindTargets>,
  signal: AbortSignal,
  furnished: () => Promise<void>,
  changed: () => void
) => {
  let pending = 0;
  let deadline = 0;
  let preload = 0;
  const wake = async () => {
    await furnished();
    signal.throwIfAborted();
    const kennel = await openKennel(world.room);
    signal.throwIfAborted();
    targets.replace('dog', kennel.coat.mesh);
    kennel.onMove(([x, y, z]) => {
      world.navigation.targets.dog.position = [x, y + 0.2, z];
    });
    changed();
  };
  const cancel = () => {
    pending++;
    window.clearTimeout(deadline);
    deadline = 0;
  };
  const leave = () => {
    cancel();
    window.clearTimeout(preload);
  };
  signal.addEventListener('abort', leave);
  return {
    leave,
    cancel,
    get waiting() {
      return Boolean(deadline);
    },
    soon(delay = 0) {
      window.clearTimeout(preload);
      preload = window.setTimeout(() => void wake().catch(() => undefined), delay);
    },
    fetch(wait: () => void, play: () => void, failed: () => void) {
      cancel();
      if (kennelOf(world.room)) return play();
      const ticket = pending;
      const finish = (done: () => void) => {
        if (signal.aborted || pending !== ticket) return;
        cancel();
        done();
      };
      wait();
      deadline = window.setTimeout(() => finish(failed), 15000);
      void wake().then(
        () => finish(play),
        () => finish(failed)
      );
    }
  };
};
