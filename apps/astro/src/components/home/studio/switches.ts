import { roomPhaseForTokyoHour, type RoomPhase } from '../room-logic';
import type { Bindings } from './bindings';
import type { World } from './world';

export const switches = (ui: Bindings, world: World, redraw: () => void) => {
  const {
    root,
    locale,
    copy,
    hint,
    lightLeft,
    lightRight,
    lightToggle,
    lightAuto,
    curtainButton,
    curtainAuto,
    closetButton,
    timeElement,
    help,
    signal
  } = ui;
  let manualPhase: RoomPhase | undefined;
  let left: boolean | undefined;
  let right: boolean | undefined;
  let curtains: boolean | undefined;
  let closet = false;
  let fan = true;
  const clock = new Intl.DateTimeFormat(
    locale === 'ja' ? 'ja-JP' : locale === 'th' ? 'th-TH' : 'en-GB',
    {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Tokyo',
      hourCycle: 'h23'
    }
  );
  const tokyo = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    timeZone: 'Asia/Tokyo',
    hourCycle: 'h23'
  });
  const update = () => {
    const now = new Date();
    if (timeElement) timeElement.textContent = clock.format(now);
    const phase = roomPhaseForTokyoHour(Number(tokyo.format(now)), manualPhase);
    const night = phase === 'night';
    const open = curtains ?? !night;
    const a = left ?? night;
    const b = right ?? night;
    lightLeft.setAttribute('aria-pressed', String(a));
    lightRight.setAttribute('aria-pressed', String(b));
    lightToggle.setAttribute('aria-pressed', String(a || b));
    lightAuto.hidden = manualPhase === undefined && left === undefined && right === undefined;
    curtainButton.setAttribute('aria-pressed', String(open));
    curtainAuto.hidden = curtains === undefined;
    root.dataset.roomPhase = phase;
    root.dataset.roomLightMode = lightAuto.hidden ? 'automatic' : 'manual';
    root.dataset.roomCurtains = open ? 'open' : 'closed';
    world.setLighting(night, a, b, open);
    redraw();
  };
  const clockTimer = window.setInterval(update, 30000);
  signal.addEventListener('abort', () => window.clearInterval(clockTimer));
  const light = () => {
    manualPhase = (left ?? world.night) || (right ?? world.night) ? 'day' : 'night';
    left = right = undefined;
    update();
  };
  const toggleCloset = () => {
    closet = !closet;
    root.dataset.roomCloset = closet ? 'open' : 'closed';
    closetButton.setAttribute('aria-pressed', String(closet));
    hint.hidden = false;
    hint.textContent = `${copy.closet} · ${closet ? copy.closetClose : copy.closetOpen}`;
    redraw();
  };
  const toggleCurtains = (reset: boolean) => {
    curtains = reset ? undefined : !(curtains ?? !world.night);
    update();
    hint.hidden = false;
    hint.textContent = `${copy.curtains} · ${reset ? copy.curtainsAuto : curtains ? copy.curtainsOpen : copy.curtainsClose}`;
  };
  const coarse = window.matchMedia('(pointer: coarse)');
  const updateHelp = () => {
    help.textContent = coarse.matches ? copy.mobileControls : copy.controls;
  };
  coarse.addEventListener('change', updateHelp, { signal });
  updateHelp();
  lightToggle.addEventListener('click', light, { signal });
  lightAuto.addEventListener(
    'click',
    () => {
      manualPhase = left = right = undefined;
      update();
    },
    { signal }
  );
  lightLeft.addEventListener(
    'click',
    () => {
      left = !(left ?? world.night);
      update();
    },
    { signal }
  );
  lightRight.addEventListener(
    'click',
    () => {
      right = !(right ?? world.night);
      update();
    },
    { signal }
  );
  curtainButton.addEventListener('click', () => toggleCurtains(false), { signal });
  curtainAuto.addEventListener('click', () => toggleCurtains(true), { signal });
  closetButton.addEventListener('click', toggleCloset, { signal });
  update();
  return {
    update,
    light,
    toggleCloset,
    get closet() {
      return closet;
    },
    get fan() {
      return fan;
    },
    toggleFan() {
      fan = !fan;
      redraw();
    }
  };
};

export type Switches = ReturnType<typeof switches>;
