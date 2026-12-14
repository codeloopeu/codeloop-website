import { $$ } from 'js/dom';

const menuParts = () => $$('.c-nav__menu, .c-nav__menu-toggle');

export function toggleMobileMenu() {
  $$('.c-nav__menu-toggle').forEach((toggle) => toggle.addEventListener('click', () => {
    menuParts().forEach((el) => el.classList.toggle('h-open'));
  }));
}

export function hideMobileMenuForDesktop() {
  // for desktop widths reset state of mobile menu
  window.matchMedia('(min-width: 992px)').addEventListener('change', (event) => {
    if (event.matches) {
      menuParts().forEach((el) => el.classList.remove('h-open'));
    }
  });
}

export function hideMobileMenuOnClick() {
  // reset state of mobile menu after clicking link from mobile menu
  $$('.js-closeMenu').forEach((link) => link.addEventListener('click', () => {
    menuParts().forEach((el) => el.classList.remove('h-open'));
  }));
}
