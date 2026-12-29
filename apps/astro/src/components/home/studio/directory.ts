import { focusVisible, roomEntry, roomFailure } from '../room-access';
import { targetDefinitions, type Bindings, type TargetId } from './bindings';

export const roomDirectory = (
  { root, signal, copy, playHud, playTitle }: Bindings,
  nameOf: (id: TargetId) => string,
  release: () => void,
  choose: (id: TargetId, from: HTMLButtonElement) => void
) => {
  const launcher = root.querySelector<HTMLButtonElement>('[data-room-things]')!;
  const list = root.querySelector<HTMLDialogElement>('[data-room-list]')!;
  const choices = list.querySelector<HTMLElement>('[data-room-choices]')!;
  const failure = roomFailure(root, signal);
  let origin: HTMLElement | null = null;

  const open = () => {
    release();
    launcher.focus({ preventScroll: true });
    list.showModal();
  };
  launcher.addEventListener('click', open, { signal });
  playHud.addEventListener(
    'click',
    (event) => {
      if (
        event.detail &&
        !playHud.hidden &&
        event.target instanceof Element &&
        event.target.closest('button')
      )
        playTitle.focus({ preventScroll: true });
    },
    { signal }
  );
  list.querySelector('[data-room-list-close]')!.addEventListener('click', () => list.close(), {
    signal
  });
  for (const { id } of targetDefinitions) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.roomChoice = id;
    button.textContent = nameOf(id);
    button.addEventListener('click', () => {
      list.close();
      choose(id, button);
    });
    choices.append(button);
  }
  const reset = () => {
    failure.clear();
    origin = null;
    if (list.open) list.close();
  };
  signal.addEventListener('abort', () => {
    reset();
    choices.replaceChildren();
  });
  return {
    remember(from: HTMLElement | null) {
      origin = from;
    },
    restore() {
      const from = origin;
      origin = null;
      requestAnimationFrame(() => {
        if (signal.aborted || !root.hasAttribute('data-room-entered') || list.open) return;
        const current = document.activeElement;
        if (
          current !== document.body &&
          current !== launcher &&
          current !== root.querySelector('canvas')
        )
          return;
        if (from && choices.contains(from)) {
          open();
          from.focus();
        } else focusVisible(from, launcher);
      });
    },
    failed(id: TargetId) {
      const next = origin && !choices.contains(origin) ? origin : launcher;
      const from = origin instanceof HTMLButtonElement ? origin : launcher;
      failure.show(copy.playFailed, null, next, () => choose(id, from));
      if (document.activeElement === launcher || document.activeElement === document.body)
        focusVisible(root.querySelector<HTMLButtonElement>('[data-room-retry]'), next, launcher);
    },
    leave(source: HTMLElement | null) {
      reset();
      requestAnimationFrame(() => {
        if (signal.aborted || root.hasAttribute('data-room-entered')) return;
        if (document.activeElement === document.body || root.contains(document.activeElement))
          focusVisible(source, roomEntry());
      });
    }
  };
};
