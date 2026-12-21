// Classic scripts and self-contained workers also work when index.html is opened locally.
function workerURL(job) {
  const source = '(' + job + ')((' + moleculeModel + ')(), (' + moleculeLayouts + ')());';
  return URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
}

function rememberView(settings) {
  const url = new URL(location.href);
  url.search = new URLSearchParams(settings);
  document.getElementById('share').href = url;
  // Some browsers restrict changing the query of a file URL.
  try {
    history.replaceState(null, '', url);
  } catch (error) {
    if (error.name !== 'SecurityError') throw error;
  }
}

function startApp() {
  const requested = new URLSearchParams(location.search).get('view');
  const view = ['depth', 'travel'].includes(requested) ? requested : 'movie';
  const current = document.querySelector('[data-view="' + view + '"]');
  current.setAttribute('aria-current', 'page');
  if (view === 'movie') {
    // Keep the address out of the HTML scanned by simple email harvesters.
    document.getElementById('contact').href = 'mailto:' + atob('ZWxvcXVlbmNlQGdtYWlsLmNvbQ==');
    return startMovie();
  }

  document.title = 'Elixor · ' + current.textContent;
  document.body.classList.add(view);
  const template = document.getElementById(view).content;
  const share = document.getElementById('share');
  const links = document.createElement('div');
  links.className = 'view-links';
  links.append(share, document.getElementById('shareStatus'), document.getElementById('shareURL'));
  template.querySelector('.tools').append(links);
  document.getElementById('movie').replaceWith(template);
  connectShareLink(share);

  const guide = document.querySelector('.guide');
  const toggle = document.createElement('button');
  toggle.id = 'guide';
  toggle.textContent = 'How it works';
  document.getElementById('guide').replaceWith(toggle);
  toggle.setAttribute('aria-expanded', 'false');
  toggle.onclick = () => {
    guide.hidden = !guide.hidden;
    toggle.setAttribute('aria-expanded', String(!guide.hidden));
  };
  if (view === 'depth') startDepth();
  else startTravel();
}

startApp();
