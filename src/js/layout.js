import { $$, siblings, contentHeight, innerWidth, outerHeight } from 'js/dom';

const menuParts = () => $$('.c-nav__menu, .c-nav__menu-toggle');

export function setMobileMenuFullscreen() {
  const breakpoint = 992;
  const menu = document.querySelector('.c-nav__menu');
  if (window.innerWidth < breakpoint) {
    const navbarHeight = contentHeight(document.querySelector('.c-nav'));
    menu.style.height = `${window.innerHeight - navbarHeight}px`;
  } else {
    menu.style.height = '';
  }
}

export function toggleMobileMenu() {
  $$('.c-nav__menu-toggle').forEach((toggle) => toggle.addEventListener('click', () => {
    menuParts().forEach((el) => el.classList.toggle('h-open'));
  }));
}

export function hideMobileMenuForDesktop() {
  const breakpointDesktop = 992;
  if (window.innerWidth >= breakpointDesktop) {
    // for desktop widths reset state of mobile menu
    menuParts().forEach((el) => el.classList.remove('h-open'));
  }
}

export function hideMobileMenuOnClick() {
  // reset state of mobile menu after clicking link from mobile menu
  $$('.js-closeMenu').forEach((link) => link.addEventListener('click', () => {
    menuParts().forEach((el) => el.classList.remove('h-open'));
  }));
}

function setBannerHeight() {
  const windowHeight = window.innerHeight;
  const windowWidth = innerWidth(document.querySelector('.container-fluid'));
  const heroHeight = outerHeight(document.querySelector('.c-banner__hero'));
  const bannerHeightMin = heroHeight * 1.4 + 80 < 568 ? 568 : heroHeight * 1.4 + 80;
  const bannerHeightMax = 1440;
  let bannerHeight;

  if (windowHeight < 0.5 * windowWidth) {
    bannerHeight = 0.5 * windowWidth;
  } else if (windowHeight > 2 * windowWidth) {
    bannerHeight = 2 * windowWidth;
  } else {
    bannerHeight = windowHeight;
  }

  if (bannerHeight > bannerHeightMax) {
    bannerHeight = bannerHeightMax;
  } else if (bannerHeight < bannerHeightMin) {
    bannerHeight = bannerHeightMin;
  }

  $$('.c-banner').forEach((banner) => {
    banner.style.height = `${bannerHeight}px`;
  });
  return bannerHeight;
}

function setDotsPositionWhenLoaded(bannerHeight, loopHeight) {
  const dotsPosition2 = 0.45 * bannerHeight < (0.6 - 0.35) * loopHeight + 0.2 * bannerHeight
    ? 0.45 * bannerHeight : (0.6 - 0.35) * loopHeight + 0.2 * bannerHeight;
  $$('.js-dots-2').forEach((dots) => {
    dots.style.top = `${dotsPosition2}px`;
  });
}

function setDotsPosition(bannerHeight) {
  const heroHeight = outerHeight(document.querySelector('.c-banner__hero'));
  const dotsPosition1 = 0.72 * bannerHeight > (0.08 + 0.05) * bannerHeight + heroHeight
    ? 0.72 * bannerHeight : (0.08 + 0.05) * bannerHeight + heroHeight;
  $$('.js-dots-1').forEach((dots) => {
    dots.style.bottom = `${dotsPosition1}px`;
  });

  const loop = document.querySelector('.c-loop-banner');

  if (loop.complete && loop.naturalWidth !== 0) {
    setDotsPositionWhenLoaded(bannerHeight, outerHeight(loop));
  } else {
    loop.addEventListener('load', () => {
      setDotsPositionWhenLoaded(bannerHeight, outerHeight(loop));
    });
  }
}

function resetInitialStyling() {
  $$('.l-banner__hero').forEach((hero) => {
    hero.style.top = 'auto';
  });
}

export function setupBanner() {
  resetInitialStyling();
  const bannerHeight = setBannerHeight();
  setDotsPosition(bannerHeight);
}

export function hideMsgSentInfo(parentForm) {
  $$('.js-msgSent, .js-msgNotSent', parentForm).forEach((info) => info.classList.remove('show'));
}

export function raiseInputLabel() {
  $$('.js-validate').forEach((input) => {
    const labels = siblings(input, '.c-form__label');

    input.addEventListener('focus', () => {
      labels.forEach((label) => {
        label.classList.add('c-form__label--raised');
        label.style.color = 'rgb(62, 63, 58)';
      });
      if (input.matches('textarea')) {
        input.classList.add('c-form__textarea--filled');
      }
    });

    input.addEventListener('focusout', () => {
      labels.forEach((label) => {
        label.style.color = 'rgb(62, 63, 58)';
      });
      if (input.value.length === 0) {
        labels.forEach((label) => label.classList.remove('c-form__label--raised'));
        input.classList.remove('c-form__textarea--filled');
      }
    });
  });
}

export function loadLazyImgs() {
  $$('img').forEach((img) => {
    if (img.getAttribute('data-src') && !img.getAttribute('data-loaded')) {
      img.src = img.getAttribute('data-src');
      img.setAttribute('data-loaded', 'true');
    }
  });
}
