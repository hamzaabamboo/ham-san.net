import { retryPictures } from './picture-retry';

let leave: AbortController | undefined;

const icons = {
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2',
  copy: 'M9 9h10v11H9zM5 15V4h10',
  done: 'M5 12.5l4.5 4.5L19 7.5'
};

const icon = (name: keyof typeof icons) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" data-icon="${name}"><path d="${icons[name]}"/></svg>`;

const connect = (reader: HTMLElement) => {
  const signal = leave!.signal;
  const words = reader.dataset;
  const status = reader.querySelector<HTMLElement>('[data-reader-status]');
  retryPictures(reader, signal);

  const copy = async (control: HTMLElement, text: string) => {
    let message = words.copied!;
    try {
      await navigator.clipboard.writeText(text);
      control.dataset.state = 'done';
    } catch {
      message = words.copyFailed!;
      control.dataset.state = 'failed';
    }
    const note = control.querySelector('[data-copy-note]');
    if (note) note.textContent = message;
    if (status) status.textContent = message;
    window.setTimeout(() => {
      delete control.dataset.state;
      if (status) status.textContent = '';
    }, 1800);
  };

  reader.querySelectorAll<HTMLElement>('[data-reader-body] pre').forEach((block) => {
    if (block.parentElement?.classList.contains('code-block')) return;
    const frame = document.createElement('div');
    frame.className = 'code-block';
    block.replaceWith(frame);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'code-copy';
    button.setAttribute('aria-label', words.copyCode!);
    button.title = words.copyCode!;
    button.innerHTML = `${icon('copy')}${icon('done')}<span data-copy-note></span>`;
    button.addEventListener('click', () => copy(button, block.textContent ?? ''));
    frame.append(block, button);
  });

  reader.querySelectorAll<HTMLElement>('[data-reader-body] [data-line="tab"]').forEach((line) => {
    const previous = line.previousElementSibling;
    const sheet = previous?.classList.contains('tab-sheet')
      ? previous
      : Object.assign(document.createElement('div'), { className: 'tab-sheet', tabIndex: 0 });
    if (line.parentElement?.classList.contains('tab-sheet')) return;
    if (sheet !== previous) line.before(sheet);
    sheet.append(line);
  });

  reader
    .querySelectorAll<HTMLElement>('[data-reader-body] :is(h2, h3, h4, h5, h6)[id]')
    .forEach((heading) => {
      if (heading.querySelector('.heading-link')) return;
      const anchor = document.createElement('a');
      anchor.className = 'heading-link';
      anchor.href = `#${heading.id}`;
      anchor.title = words.copyLink!;
      anchor.setAttribute('aria-label', words.copyLink!);
      anchor.innerHTML = `${icon('link')}${icon('done')}<span data-copy-note></span>`;
      anchor.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        const url = new URL(location.href);
        url.hash = heading.id;
        history.replaceState(history.state, '', url);
        void copy(anchor, url.href);
      });
      heading.append(anchor);
    });

  const jump = reader.querySelector<HTMLDetailsElement>('[data-reader-jump]');
  const now = reader.querySelector<HTMLElement>('[data-reader-now]');
  const rail = reader.querySelector<HTMLElement>('[data-reader-rail]');
  const links = Array.from(reader.querySelectorAll<HTMLAnchorElement>('.note-toc-link'));
  const targets = Array.from(new Set(links.map((link) => link.dataset.tocFor!)))
    .map((id) => document.getElementById(id))
    .filter((target): target is HTMLElement => !!target);
  const body = reader.querySelector<HTMLElement>('[data-reader-body]');
  const progress = reader.querySelector<HTMLElement>('[data-reader-progress]');
  let current: string | undefined;
  let frame = 0;

  const mark = (active: HTMLElement | undefined) => {
    if (active?.id === current) return;
    current = active?.id;
    for (const link of links) {
      if (link.dataset.tocFor === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    const link = links.find((entry) => entry.dataset.tocFor === current);
    if (now) now.textContent = link?.textContent?.trim() ?? '';
    const shown = links.find((entry) => entry.dataset.tocFor === current && rail?.contains(entry));
    if (!rail || !shown) return;
    const top = shown.offsetTop;
    if (top < rail.scrollTop + 40 || top + shown.offsetHeight > rail.scrollTop + rail.clientHeight)
      rail.scrollTop = top - rail.clientHeight / 2;
  };

  const sync = () => {
    frame = 0;
    if (body && progress) {
      const { top, height } = body.getBoundingClientRect();
      const range = Math.max(1, height - window.innerHeight * 0.6);
      const read = Math.min(1, Math.max(0, (window.innerHeight * 0.3 - top) / range));
      progress.style.setProperty('--read', read.toFixed(4));
    }
    if (targets.length === 0) return;
    const line = Number.parseFloat(getComputedStyle(targets[0]).scrollMarginTop) || 88;
    let active: HTMLElement | undefined;
    for (const target of targets) {
      if (target.getBoundingClientRect().top <= line + 2) active = target;
      else break;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2)
      active = targets.at(-1);
    mark(active ?? targets[0]);
  };
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(sync);
  };

  jump?.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) jump.open = false;
  });
  jump?.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !jump.open) return;
    jump.open = false;
    jump.querySelector('summary')?.focus();
  });
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (jump?.open && !jump.contains(event.target as Node)) jump.open = false;
    },
    { signal }
  );
  window.addEventListener('scroll', queue, { passive: true, signal });
  window.addEventListener('resize', queue, { passive: true, signal });
  signal.addEventListener('abort', () => cancelAnimationFrame(frame));
  sync();
};

const start = () => {
  leave?.abort();
  leave = new AbortController();
  document.querySelectorAll<HTMLElement>('[data-reader]').forEach(connect);
};
document.addEventListener('astro:page-load', start);
document.addEventListener('astro:before-swap', () => leave?.abort());
start();
