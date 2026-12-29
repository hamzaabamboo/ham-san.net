const WORDS = {
  en: { show: 'Show password', restart: 'Start again', resume: 'Carry on where you were' },
  ja: { show: 'パスワードを表示', restart: '最初からやり直す', resume: '途中から続ける' },
};

document.addEventListener('DOMContentLoaded', () => {
  const page = document.documentElement;
  const home = document.querySelector('#kc-header a')?.getAttribute('href') ?? '';
  page.lang ||= home.endsWith('/ja') ? 'ja' : 'en';
  const words = WORDS[page.lang] ?? WORDS.en;
  document.querySelector('div.card-pf')?.setAttribute('role', 'main');

  const languages = document.querySelector('a#kc-current-locale-link');
  for (const link of document.querySelectorAll('#kc-locale li a')) {
    const language = new URL(link.href).searchParams.get('kc_locale');
    if (language) link.lang = link.hreflang = language;
    if (link.textContent.trim() === languages?.textContent.trim()) link.setAttribute('aria-current', 'true');
  }

  const suggest = {
    '#kc-form-login #username, #kc-reset-password-form #username': 'username',
    '#kc-form-login #password': 'current-password',
    '#password-confirm': 'new-password',
    '#firstName': 'given-name',
    '#lastName': 'family-name',
    '#email': 'email',
    '#otp, #totp': 'one-time-code',
  };
  for (const [where, value] of Object.entries(suggest)) {
    for (const field of document.querySelectorAll(where)) {
      if (['', 'on', 'off'].includes(field.autocomplete)) field.autocomplete = value;
    }
  }
  for (const field of document.querySelectorAll('#otp, #totp')) field.inputMode = 'numeric';

  for (const field of document.querySelectorAll('[aria-invalid="true"]')) {
    const error = field.closest('.form-group')?.querySelector('[id^="input-error"]') ?? document.querySelector('#input-error, #input-error-password-confirm');
    if (error) field.setAttribute('aria-describedby', error.id);
  }

  for (const field of document.querySelectorAll('input[type="password"]')) {
    if (field.style.display === 'none' || field.parentElement.querySelector('[data-password-toggle]')) continue;
    const eye = document.createElement('button');
    eye.type = 'button';
    eye.className = 'ham-eye';
    eye.tabIndex = field.tabIndex;
    eye.setAttribute('aria-label', words.show);
    eye.setAttribute('aria-pressed', 'false');
    eye.setAttribute('aria-controls', field.id);
    field.after(eye);
    eye.addEventListener('click', () => {
      const shown = field.type === 'password';
      field.type = shown ? 'text' : 'password';
      eye.setAttribute('aria-pressed', String(shown));
    });
    field.form?.addEventListener('submit', () => (field.type = 'password'));
  }

  const title = document.getElementById('kc-page-title')?.textContent.trim();
  const echo = document.querySelector('#kc-info-message > .instruction');
  if (echo && echo.textContent.trim() === title) {
    const message = echo.parentElement;
    echo.remove();
    if (!message.childElementCount) message.closest('.card-pf').classList.add('ham-stub');
  }

  const restart = document.getElementById('loginRestartLink');
  const resume = document.getElementById('loginContinueLink');
  if (restart && resume) {
    restart.textContent = words.restart;
    resume.textContent = words.resume;
    restart.parentElement.classList.add('ham-choices');
    restart.parentElement.replaceChildren(restart, resume);
  }

  for (const tile of document.querySelectorAll('label.pf-c-tile[tabindex]')) tile.removeAttribute('tabindex');

  for (const choice of document.querySelectorAll('.select-auth-box-parent[onclick]')) {
    choice.tabIndex = 0;
    choice.setAttribute('role', 'button');
    choice.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      choice.click();
    });
  }
});
