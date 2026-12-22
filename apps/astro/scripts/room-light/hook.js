window.seen = { list: [] };
{
  const t = new EventTarget();
  t.addEventListener('observe', (e) => window.seen.list.push(e.detail));
  window.__THREE_DEVTOOLS__ = t;
}
