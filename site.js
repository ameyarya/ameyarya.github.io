document.getElementById('yr').textContent = new Date().getFullYear();

const theme = document.getElementById('theme');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : systemTheme.matches;
const syncTheme = () => theme.setAttribute('aria-pressed', isDark());
syncTheme();
systemTheme.addEventListener('change', syncTheme);
theme.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  syncTheme();
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

const filters = document.querySelectorAll('[data-f]');
const projects = document.querySelectorAll('.proj');
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(filter => filter.setAttribute('aria-pressed', filter === button));
  const category = button.dataset.f;
  let count = 0;
  for (const project of projects) {
    const show = category === 'all' || project.dataset.cat.split(' ').includes(category);
    project.classList.toggle('hidden', !show);
    if (show) count++;
  }
  document.getElementById('count').textContent = count;
}));

const dialog = document.querySelector('dialog');
function showBuild(project) {
  const preview = dialog.querySelector('.preview');
  const image = project.id === 'rover' ? document.querySelector('.render img') : project.querySelector('img');
  preview.replaceChildren();
  if (image) {
    const illustration = image.cloneNode();
    illustration.loading = 'eager';
    preview.append(illustration);
  }
  dialog.querySelector('.stack').textContent = project.querySelector('.stack').textContent;
  dialog.querySelector('h2').textContent = project.querySelector('h3').textContent;
  dialog.querySelector('p').textContent = project.querySelector('template').content.textContent;
  const links = dialog.querySelector('.links');
  links.replaceChildren();
  for (const source of project.querySelectorAll('a')) {
    const link = source.cloneNode(true);
    link.className = 'cta';
    if (link.querySelector('svg')) link.append('View on GitHub');
    links.append(link);
  }
  dialog.showModal();
  dialog.scrollTop = 0;
}

projects.forEach(project => {
  project.querySelector('.detail').addEventListener('click', () => showBuild(project));
});
document.getElementById('featured').addEventListener('click', event => {
  event.preventDefault();
  showBuild(document.getElementById('rover'));
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
