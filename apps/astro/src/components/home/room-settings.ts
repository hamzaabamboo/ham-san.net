export const slowLink = () => {
  const { connection, deviceMemory = 4 } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  const speed = connection?.effectiveType ?? '4g';
  if (connection?.saveData || /(^|-)2g$/.test(speed)) return true;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  return coarse && (speed !== '4g' || deviceMemory < 4);
};

const readPreference = () => {
  try {
    return localStorage.getItem('room-motion');
  } catch {
    return null;
  }
};

export const motionSwitch = (root: HTMLElement, signal: AbortSignal) => {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const button = root.querySelector<HTMLButtonElement>('[data-room-motion]');
  let preference = readPreference();
  let on = preference ? preference === 'on' : !media.matches;
  const show = () => {
    root.dataset.roomMotion = on ? 'on' : 'off';
    if (!button) return;
    const words = (on ? root.dataset.roomMotionOn : root.dataset.roomMotionOff) ?? '';
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', words);
    button.title = words;
  };
  button?.addEventListener(
    'click',
    () => {
      on = !on;
      preference = on ? 'on' : 'off';
      try {
        localStorage.setItem('room-motion', preference);
      } catch {}
      show();
    },
    { signal }
  );
  media.addEventListener(
    'change',
    () => {
      if (preference) return;
      on = !media.matches;
      show();
    },
    { signal }
  );
  show();
  return () => on;
};
