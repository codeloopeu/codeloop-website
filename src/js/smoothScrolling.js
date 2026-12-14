import { $$, pageTop } from 'js/dom';

export default function smoothScrolling() {
  $$('a[href*="#"]:not([href="#"])').forEach((link) => link.addEventListener('click', (event) => {
    // eslint-disable-next-line @stylistic/comma-spacing
    if (window.location.pathname.replace(/^\//,'') === link.pathname.replace(/^\//,'') && window.location.hostname === link.hostname) {
      const name = link.hash.slice(1);
      const target = document.getElementById(name) || document.querySelector(`[name="${name}"]`);
      if (target) {
        window.scrollTo({ top: pageTop(target), behavior: 'smooth' });
        event.preventDefault();
      }
    }
  }));
}
