import { roomPhaseForTokyoHour, tokyoTime, type RoomPhase } from '../room-logic';
import type { Bindings } from './bindings';
import { balconyDoor } from './door';
import type { World } from './world';

export const switches = (ui: Bindings, world: World, redraw: () => void) => {
  const {
    root,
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
  const door = balconyDoor(world.room);
  const updateChoices = () => {
    const states = {
      light: lightToggle.getAttribute('aria-pressed') === 'true',
      fan,
      closet,
      balcony: door.open
    };
    for (const [id, pressed] of Object.entries(states))
      root
        .querySelector(`[data-room-choice="${id}"]`)
        ?.setAttribute('aria-pressed', String(pressed));
  };
  const update = () => {
    const time = tokyoTime();
    if (timeElement) timeElement.textContent = time;
    const phase = roomPhaseForTokyoHour(Number(time.slice(0, 2)), manualPhase);
    const night = phase === 'night';
    const open = curtains ?? !night;
    const a = left ?? night;
    const b = right ?? night;
    lightLeft.setAttribute('aria-pressed', String(a));
    lightRight.setAttribute('aria-pressed', String(b));
    lightToggle.setAttribute('aria-pressed', String(a || b));
    updateChoices();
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
    updateChoices();
    hint.hidden = false;
    hint.textContent = `${copy.closet} · ${closet ? copy.closetClose : copy.closetOpen}`;
    redraw();
  };
  const toggleBalcony = () => {
    door.toggle();
    updateChoices();
    root.dataset.roomBalcony = door.open ? 'open' : 'closed';
    hint.hidden = false;
    hint.textContent = `${copy.balcony} · ${door.open ? copy.balconyClose : copy.balconyOpen}`;
    redraw();
  };
  const toggleCurtains = (reset: boolean) => {
    curtains = reset ? undefined : !(curtains ?? !world.night);
    update();
    hint.hidden = false;
    hint.textContent = `${copy.curtains} · ${reset ? copy.curtainsAuto : curtains ? copy.curtainsClose : copy.curtainsOpen}`;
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
  update();
  return {
    update,
    light,
    toggleCloset,
    toggleBalcony,
    get balcony() {
      return door.open;
    },
    get closet() {
      return closet;
    },
    get fan() {
      return fan;
    },
    toggleFan() {
      fan = !fan;
      updateChoices();
      redraw();
    }
  };
};

export type Switches = ReturnType<typeof switches>;
