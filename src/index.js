import { onReady } from 'js/dom';
import { toggleMobileMenu, hideMobileMenuForDesktop, hideMobileMenuOnClick } from 'js/layout';
import { setActiveNavLinks, activateSlideOnClick, sendTrackingDataOnServiceSlideChange, sendTrackingDataOnTestimonySlideChange } from 'js/slides';
import { sendMessage } from 'js/api';
import hideCookieInfoOnClick from 'js/cookieInfo';
import dotsMovement from 'js/movingDots';
import { startAnalytics } from 'js/analitics';
import 'css/main.scss';

onReady(() => {
  startAnalytics();
  toggleMobileMenu();
  hideMobileMenuOnClick();
  hideMobileMenuForDesktop();
  setActiveNavLinks();
  activateSlideOnClick();
  sendMessage();
  hideCookieInfoOnClick();
  dotsMovement();
  sendTrackingDataOnServiceSlideChange();
  sendTrackingDataOnTestimonySlideChange();
});
