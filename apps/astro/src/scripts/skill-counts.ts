import { account } from '~/skills/app/account';
import { KEY, type Mark } from '~/skills/app/progress';

const list = document.querySelector<HTMLElement>('[data-count]');

/** Rows of hobbies somebody has started show how far they are. */
const count = () => {
  let marks: Record<string, Record<string, Mark>> = {};
  try {
    marks = JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return;
  }
  list?.querySelectorAll<HTMLElement>('[data-hobby]').forEach((row) => {
    const mine = Object.values(marks[row.dataset.hobby!] ?? {});
    if (!mine.length) return;
    row.querySelector('small')!.textContent = list.dataset
      .count!.replace('{done}', String(mine.filter((mark) => mark === 'learned').length))
      .replace('{all}', row.dataset.all!);
  });
};

window.addEventListener('storage', (event) => {
  if (event.key === KEY) count();
});
count();
void account?.open().then(count, () => undefined);
