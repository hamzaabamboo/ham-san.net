import { cardTurn } from '~/utils/card-turn';
import { ownSwipes, sideways } from '~/utils/own-swipes';

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const turned = 2.4;
const leanMost = 0.2;
const tapFar = 6;
const atRest = [-0.13, 0.05] as const;

const bindCard = (stage: HTMLElement, signal: AbortSignal) => {
  const holder = stage.querySelector<HTMLElement>('[data-held-card]')!;
  const body = holder.querySelector<HTMLElement>('[data-held-body]')!;
  const shadow = holder.querySelector<HTMLElement>('[data-held-shadow]')!;
  const sheens = Array.from(holder.querySelectorAll<HTMLElement>('[data-held-sheen]'));
  const touch = holder.querySelector<HTMLElement>('label')!;
  const side = stage.querySelector<HTMLInputElement>('[data-held-switch]')!;
  const turn = cardTurn(still);
  let frame = 0;
  let last = 0;
  let grip: { id: number; x: number; y: number; far: number } | undefined;
  let dragged = false;

  const draw = () => {
    const { yaw, pitch } = turn;
    body.style.transform = `rotateX(${-pitch}rad) rotateY(${yaw}rad)`;
    shadow.style.transform = `scaleX(${0.25 + 0.75 * Math.abs(Math.cos(yaw))})`;
    const glance = Math.sin(yaw) * (Math.cos(yaw) < 0 ? -1 : 1);
    const shine = Math.min(1, Math.abs(glance) * 2.2 + Math.abs(pitch) * 1.2);
    for (const sheen of sheens) {
      sheen.style.opacity = String(shine * 0.75);
      sheen.style.transform = `translateX(${glance * 95 + pitch * 40}%)`;
    }
  };
  const tick = (now: number) => {
    const moving = turn.step(last ? (now - last) / 1000 : 0.016);
    last = now;
    draw();
    frame = moving ? requestAnimationFrame(tick) : 0;
    if (!moving) last = 0;
  };
  const wake = () => {
    if (!frame && !signal.aborted) frame = requestAnimationFrame(tick);
  };
  turn.face(side.checked);
  if (!still()) turn.lean(...atRest);
  body.dataset.live = '';
  draw();
  wake();

  side.addEventListener(
    'change',
    () => {
      turn.show(side.checked);
      wake();
    },
    { signal }
  );
  side.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Enter') side.click();
    },
    { signal }
  );
  ownSwipes(touch, signal, sideways);
  touch.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button || grip) return;
      grip = { id: event.pointerId, x: event.clientX, y: event.clientY, far: 0 };
      dragged = false;
      touch.setPointerCapture(event.pointerId);
    },
    { signal }
  );
  touch.addEventListener(
    'pointermove',
    (event) => {
      const { width, height, left, top } = holder.getBoundingClientRect();
      if (grip?.id === event.pointerId) {
        const x = event.clientX - grip.x;
        const y = event.clientY - grip.y;
        grip.x = event.clientX;
        grip.y = event.clientY;
        grip.far += Math.hypot(x, y);
        if (!turn.held && grip.far > tapFar) {
          dragged = true;
          turn.grab();
          touch.dataset.grabbed = '';
        }
        turn.drag((x / width) * turned, event.pointerType === 'mouse' ? (y / width) * turned : 0);
      } else if (event.pointerType === 'mouse' && !still()) {
        const x = ((event.clientX - left) / width) * 2 - 1;
        const y = ((event.clientY - top) / height) * 2 - 1;
        turn.lean(x * leanMost * 1.4, y * leanMost);
      }
      wake();
    },
    { signal }
  );
  const drop = (event: PointerEvent) => {
    if (grip?.id !== event.pointerId) return;
    grip = undefined;
    delete touch.dataset.grabbed;
    if (!turn.held) return;
    turn.release();
    side.checked = turn.back;
    wake();
  };
  touch.addEventListener('pointerup', drop, { signal });
  touch.addEventListener('pointercancel', drop, { signal });
  touch.addEventListener(
    'pointerleave',
    () => {
      if (!still()) turn.lean(...atRest);
      wake();
    },
    { signal }
  );
  touch.addEventListener(
    'click',
    (event) => {
      if (dragged) event.preventDefault();
      dragged = false;
    },
    { signal }
  );
};

const bindKeys = (stage: HTMLElement, signal: AbortSignal) => {
  const hand = Array.from(stage.querySelectorAll<HTMLAnchorElement>('[data-hand-card]'));
  const place = Number(stage.dataset.place);
  const total = hand.length + 1;
  document.addEventListener(
    'keydown',
    (event) => {
      const way = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!way || event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (document.querySelector('dialog[open]')) return;
      const next = String((place + way + total) % total);
      hand.find((card) => card.dataset.handCard === next)?.click();
    },
    { signal }
  );
};

let life: AbortController | undefined;
const mount = () => {
  life?.abort();
  life = new AbortController();
  const { signal } = life;
  document
    .querySelectorAll('[data-print]')
    .forEach((button) => button.addEventListener('click', () => window.print(), { signal }));
  const stage = document.querySelector<HTMLElement>('[data-namecard-stage]');
  if (!stage) return;
  bindCard(stage, signal);
  bindKeys(stage, signal);
};
document.addEventListener('astro:page-load', mount);
document.addEventListener('astro:before-swap', () => life?.abort());
