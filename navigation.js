// Mark the section closest to the upper third of the viewport.
const links = [...document.querySelectorAll('.star-nav a')];
const sections = links.map(link => document.querySelector(link.hash));
function updateNavigation() {
  const marker = window.innerHeight * 0.35;
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= marker) current = section;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    current = sections[sections.length - 1];
  }
  for (const link of links) {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateNavigation, {passive:true});
window.addEventListener('resize', updateNavigation);
window.addEventListener('pageshow', updateNavigation);
updateNavigation();

function openProject(hash) {
  const article = document.getElementById(hash.slice(1));
  if (article?.matches('.project')) article.querySelector('details').open = true;
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link) openProject(link.hash);
});
window.addEventListener('hashchange', () => openProject(location.hash));
openProject(location.hash);
