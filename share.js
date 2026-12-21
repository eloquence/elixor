// Keep a real link for context menus and modified clicks. A normal click
// copies it without navigating away from a running movie.
function connectShareLink(link, update = () => {}) {
  const status = document.getElementById('shareStatus');
  const fallback = document.getElementById('shareURL');
  let timer;
  for (const event of ['focus', 'pointerdown', 'contextmenu']) {
    link.addEventListener(event, update);
  }
  link.addEventListener('click', async event => {
    update();
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    clearTimeout(timer);
    fallback.hidden = true;
    const url = link.href;
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = 'Link copied';
      timer = setTimeout(() => { status.textContent = ''; }, 2500);
    } catch {
      status.textContent = 'Copy the selected link below.';
      fallback.value = url;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
    }
  });
}
