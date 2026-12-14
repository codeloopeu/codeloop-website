import { $$ } from 'js/dom';
import { sendTrackingDataOnSlideChange } from 'js/analitics';

const linkClassArray = ['js-service', 'js-testimony'];
const activeLinkClass = 'c-slide-nav__link--active';
const grayImgUrlArray = ['img/apps-gray.jpg', 'img/product-gray.jpg', 'img/integration-gray.jpg', 'img/team-gray.jpg'];
const colorImgUrlArray = ['img/apps-col.jpg', 'img/product-col.jpg', 'img/integration-col.jpg', 'img/team-col.jpg'];
const slideNavImgClass = '.c-slide-nav__icon-img';
const serviceSlideIds = ['service-apps', 'service-product', 'service-migration', 'service-team'];
const testimonySlideIds = ['testimony-aurator', 'testimony-viacom', 'testimony-jz'];

// Scroll-snap slider: the browser scrolls and snaps, this keeps the active slide, the dots and the scrollbar in sync.
function createSlider(root, { centered = false, initialSlide = 0, slideToClicked = false } = {}) {
  const track = root.querySelector('.c-slider__track');
  const slides = Array.from(track.children);
  const dotsEl = root.querySelector('.c-slider__dots');
  const drag = root.querySelector('.c-slider__scrollbar-drag');
  const listeners = [];

  const scrollLeftOf = (i) => {
    const slide = slides[i];
    const left = centered ? slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2 : slide.offsetLeft;
    return Math.min(Math.max(left, 0), track.scrollWidth - track.clientWidth);
  };

  const nearestSlide = () => slides.reduce((best, _, i) => (
    Math.abs(scrollLeftOf(i) - track.scrollLeft) < Math.abs(scrollLeftOf(best) - track.scrollLeft) ? i : best
  ), 0);

  function updateScrollbar() {
    if (!drag) return;
    const trackWidth = drag.parentElement.clientWidth;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const dragWidth = trackWidth * (track.clientWidth / (track.scrollWidth + gap));
    const maxScroll = track.scrollWidth - track.clientWidth;
    const progress = maxScroll > 0 ? track.scrollLeft / maxScroll : 0;
    drag.style.width = `${dragWidth}px`;
    drag.style.transform = `translateX(${(trackWidth - dragWidth) * progress}px)`;
  }

  const slider = {
    activeIndex: -1,
    dots: [],
    on(event, listener) {
      if (event === 'slideChange') listeners.push(listener);
    },
    setActive(i) {
      if (i === slider.activeIndex) return;
      slider.activeIndex = i;
      slides.forEach((slide, j) => slide.classList.toggle('c-slider__slide--active', j === i));
      slider.dots.forEach((dot, j) => dot.classList.toggle('c-slider__dot--active', j === i));
      listeners.forEach((listener) => listener());
    },
    slideTo(i, smooth = true) {
      const index = Number(i);
      track.scrollTo({ left: scrollLeftOf(index), behavior: smooth ? 'smooth' : 'instant' });
      slider.setActive(index);
    }
  };

  if (dotsEl) {
    slider.dots = slides.map((_, i) => {
      const dot = document.createElement('span');
      dot.className = 'c-slider__dot';
      dot.addEventListener('click', () => slider.slideTo(i));
      dotsEl.appendChild(dot);
      return dot;
    });
  }

  track.addEventListener('scroll', updateScrollbar);
  // Also after the first layout and on resize: in dev mode Vite adds the CSS after this script runs.
  new ResizeObserver(updateScrollbar).observe(track);
  track.addEventListener('scrollend', () => slider.setActive(nearestSlide()));
  if (slideToClicked) {
    slides.forEach((slide, i) => slide.addEventListener('click', () => slider.slideTo(i)));
  }
  window.addEventListener('resize', () => slider.slideTo(slider.activeIndex, false));

  slider.slideTo(initialSlide, false);
  return slider;
}

const servicesSlider = createSlider(document.querySelector('.c-slider--services'));
const testimonySlider = createSlider(document.querySelector('.c-slider--testimony'), {
  centered: true,
  initialSlide: 1,
  slideToClicked: true
});

function activateSlide(linkClass, slider) {
  $$(`.${linkClass}`).forEach((link) => {
    const linkedSlideId = link.getAttribute('data-slide');
    link.addEventListener('click', () => {
      slider.slideTo(linkedSlideId);
    });
  });
}

export function activateSlideOnClick() {
  activateSlide(linkClassArray[0], servicesSlider);
}

function setActiveNavLink(linkClass, slider) {
  $$(`.${linkClass}`).forEach((link) => {
    const linkedSlideId = parseInt(link.getAttribute('data-slide'), 10);
    if (linkedSlideId === slider.activeIndex) {
      const colorImgSrc = colorImgUrlArray[linkedSlideId];
      link.classList.add(activeLinkClass);
      $$(slideNavImgClass, link).forEach((img) => img.setAttribute('src', colorImgSrc));
    } else {
      const grayImgSrc = grayImgUrlArray[linkedSlideId];
      link.classList.remove(activeLinkClass);
      $$(slideNavImgClass, link).forEach((img) => img.setAttribute('src', grayImgSrc));
    }
  });
}

export function setActiveNavLinks() {
  setActiveNavLink(linkClassArray[0], servicesSlider);

  servicesSlider.on('slideChange', () => {
    setActiveNavLink(linkClassArray[0], servicesSlider);
  });
}

export function sendTrackingDataOnServiceSlideChange() {
  servicesSlider.on('slideChange', () => {
    sendTrackingDataOnSlideChange(serviceSlideIds[servicesSlider.activeIndex]);
  });
}

export function sendTrackingDataOnTestimonySlideChange() {
  testimonySlider.on('slideChange', () => {
    sendTrackingDataOnSlideChange(testimonySlideIds[testimonySlider.activeIndex]);
  });
}
