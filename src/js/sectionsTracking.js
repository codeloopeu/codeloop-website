import { $$, contentHeight, pageTop } from 'js/dom';

export const isTabActive = (() => {
  let tabActive = !document.hidden;
  window.addEventListener('blur', () => {
    tabActive = false;
  });
  window.addEventListener('focus', () => {
    tabActive = true;
  });
  document.documentElement.addEventListener('mouseenter', () => {
    tabActive = true;
  });
  document.documentElement.addEventListener('mouseleave', () => {
    tabActive = false;
  });

  // returns function to ensure that value is recomputed
  return () => tabActive && !document.hidden;
})();

function isVisible(elem) {
  const navbarHeight = contentHeight(document.querySelector('.c-nav'));
  const viewportTop = window.scrollY + navbarHeight;
  const viewportHeight = document.documentElement.clientHeight - navbarHeight;
  const viewportBottom = viewportTop + viewportHeight;
  const top = pageTop(elem);
  const height = contentHeight(elem);
  const bottom = top + height;

  return (top >= viewportTop && top < viewportBottom)
  || (bottom > viewportTop && bottom <= viewportBottom)
  || (height > viewportHeight && top <= viewportTop && bottom >= viewportBottom);
}

export const getSectionsStats = (() => {
  const resolution = 500;
  const timerById = {};
  setInterval(() => {
    if (isTabActive()) {
      const visibleSections = $$('section').filter(isVisible);
      visibleSections.forEach((visibleSection) => {
        const { id } = visibleSection;
        if (timerById[id]) {
          timerById[id] += resolution;
        } else {
          timerById[id] = resolution;
        }
      });
    }
  }, resolution);
  return () => timerById;
})();
