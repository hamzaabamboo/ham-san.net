document.addEventListener('DOMContentLoaded', () => {
  const suggest = { '#kc-form-login #username': 'username', '#kc-form-login #password': 'current-password', '#otp, #totp': 'one-time-code' };
  for (const [where, value] of Object.entries(suggest)) {
    for (const field of document.querySelectorAll(where)) field.autocomplete = value;
  }
  for (const field of document.querySelectorAll('#otp, #totp')) field.inputMode = 'numeric';

  for (const field of document.querySelectorAll('[aria-invalid="true"]')) {
    const error = field.closest('.form-group')?.querySelector('[id^="input-error"]') ?? document.querySelector('[id^="input-error"]');
    if (error) field.setAttribute('aria-describedby', error.id);
  }

  for (const field of document.querySelectorAll('input[type="password"]')) {
    if (field.style.display === 'none') continue;
    const row = document.createElement('span');
    const eye = document.createElement('button');
    row.className = 'ham-password';
    eye.type = 'button';
    eye.className = 'ham-eye';
    eye.tabIndex = field.tabIndex;
    eye.setAttribute('aria-label', 'Show password');
    eye.setAttribute('aria-pressed', 'false');
    eye.setAttribute('aria-controls', field.id);
    const focused = document.activeElement === field;
    field.replaceWith(row);
    row.append(field, eye);
    if (focused) field.focus();
    eye.addEventListener('click', () => {
      const shown = field.type === 'password';
      field.type = shown ? 'text' : 'password';
      eye.setAttribute('aria-pressed', String(shown));
    });
    field.form?.addEventListener('submit', () => (field.type = 'password'));
  }

  const title = document.getElementById('kc-page-title')?.textContent.trim();
  const echo = document.querySelector('#kc-info-message > .instruction');
  if (echo && echo.textContent.trim() === title) echo.remove();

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
