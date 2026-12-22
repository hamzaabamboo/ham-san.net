import { daylightAt } from '~/utils/corners';
import { letterHref, letterText } from '~/utils/letter';

const still = window.matchMedia('(prefers-reduced-motion: reduce)');
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tokyo',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

let timer: ReturnType<typeof setTimeout> | undefined;
const tick = () => {
  clearTimeout(timer);
  const root = document.querySelector<HTMLElement>('[data-tokyo]');
  if (!root) return;
  const now = new Date();
  const time = clock.format(now);
  const [hours, minutes] = time.split(':').map(Number);
  const light = daylightAt(now);
  const face = root.querySelector<HTMLTimeElement>('[data-tokyo-time]');
  const state = root.querySelector<HTMLElement>('[data-tokyo-state]');
  if (face) face.textContent = time;
  if (state) state.textContent = (light === 'day' ? root.dataset.day : root.dataset.night) ?? '';
  root.dataset.tokyo = light;
  root.style.setProperty('--now', ((hours * 60 + minutes) / 1440).toFixed(4));
  timer = setTimeout(tick, 60_000 - (now.getTime() % 60_000) + 50);
};

const resets = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
const copy = async (button: HTMLElement, text: string) => {
  const status = button.parentElement?.querySelector<HTMLElement>('[data-copy-status]');
  clearTimeout(resets.get(button));
  if (status) status.textContent = '';
  let state = 'done';
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    state = 'failed';
  }
  button.dataset.copyState = state;
  if (status)
    status.textContent = (state === 'done' ? status.dataset.copied : status.dataset.failed) ?? '';
  resets.set(
    button,
    setTimeout(
      () => {
        delete button.dataset.copyState;
        if (status) status.textContent = '';
      },
      state === 'done' ? 2400 : 8000
    )
  );
};

type Field = HTMLInputElement | HTMLTextAreaElement;

const bindForm = (form: HTMLFormElement) => {
  if (form.dataset.bound !== undefined) return;
  form.dataset.bound = '';
  form.noValidate = true;
  const fields = Array.from(form.querySelectorAll<Field>('[required]'));
  const sent = form.querySelector<HTMLElement>('[data-letter-sent]');
  const show = (field: Field) => {
    const error = document.getElementById(`${field.id}-error`);
    const blank = field.type !== 'email' && !field.value.trim();
    const wrong = !field.validity.valid || blank;
    field.setAttribute('aria-invalid', String(wrong));
    if (error) error.hidden = !wrong;
    return !wrong;
  };
  fields.forEach((field) => {
    field.addEventListener('blur', () => {
      if (field.value) show(field);
    });
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') show(field);
      if (sent) sent.hidden = true;
    });
  });
  const compose = () => {
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? '').trim();
    const letter = {
      name: value('name'),
      email: value('email'),
      subject: value('subject'),
      message: value('message')
    };
    const label = (id: string) =>
      form.querySelector(`label[for="${id}"]`)?.textContent?.trim() ?? '';
    return {
      letter,
      text: letterText(letter, { name: label('contact-name'), email: label('contact-email') })
    };
  };
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const wrong = fields.filter((field) => !show(field));
    if (wrong.length > 0) {
      wrong[0].focus();
      return;
    }
    const { letter, text } = compose();
    window.location.href = letterHref(form.dataset.address ?? '', letter, text);
    if (!sent) return;
    sent.hidden = false;
    sent.focus({ preventScroll: true });
    sent.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' });
  });
  form.querySelector<HTMLElement>('[data-copy-letter]')?.addEventListener('click', (event) => {
    void copy(event.currentTarget as HTMLElement, compose().text);
  });
};

const bindCard = (card: HTMLElement) => {
  if (card.dataset.bound !== undefined) return;
  card.dataset.bound = '';
  let frame = 0;
  card.addEventListener('pointermove', (event) => {
    if (still.matches || event.pointerType !== 'mouse' || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const { left, top, width, height } = card.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (event.clientX - left) / width));
      const y = Math.min(1, Math.max(0, (event.clientY - top) / height));
      card.style.setProperty('--turn-y', `${((x - 0.5) * 14).toFixed(2)}deg`);
      card.style.setProperty('--turn-x', `${((0.5 - y) * 12).toFixed(2)}deg`);
      card.style.setProperty('--shine-x', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--shine-y', `${(y * 100).toFixed(1)}%`);
    });
  });
  card.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    card.style.removeProperty('--turn-x');
    card.style.removeProperty('--turn-y');
  });
};

const start = () => {
  tick();
  document.querySelectorAll<HTMLElement>('[data-copy]:not([data-bound])').forEach((button) => {
    button.dataset.bound = '';
    button.addEventListener('click', () => void copy(button, button.dataset.copy ?? ''));
  });
  document.querySelectorAll<HTMLFormElement>('[data-letter]').forEach(bindForm);
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach(bindCard);
};

document.addEventListener('astro:before-swap', () => clearTimeout(timer));
document.addEventListener('astro:page-load', start);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) tick();
});
start();
