import session from 'session';

function getUserLocation() {
  return fetch('https://ipinfo.io/json', { signal: AbortSignal.timeout(3000) })
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`[ipinfo] status ${response.status}`))));
}

function generateStandardUserInfo() {
  const screen = window.screen ? window.screen : {};
  const history = window.history ? window.history : {};
  const location = window.location ? window.location : {};
  return {
    locale: {
      lang: navigator.language
    },
    current_session: {
      url: location.href,
      path: location.pathname,
      referrer: document.referrer
    },
    browser: {
      browser: navigator.userAgent,
      version: navigator.appVersion,
      os: navigator.platform
    },
    time: {
      tz_offset: -(new Date().getTimezoneOffset()) / 60
    },
    device: {
      screen: {
        width: screen.width,
        height: screen.height
      },
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight
      }
    },
    extra: {
      previousSites: history.length,
      browserName: navigator.appName,
      browserEngine: navigator.product,
      browserOnline: navigator.onLine,
      dataCookiesEnabled: navigator.cookieEnabled,
      sizeDocW: document.width,
      sizeDocH: document.height,
      sizeAvailW: screen.availWidth,
      sizeAvailH: screen.availHeight,
      scrColorDepth: screen.colorDepth,
      scrPixelDepth: screen.pixelDepth
    }
  };
}

export default function getUserInfo() {
  const timeout = (value) => new Promise((resolve) => {
    setTimeout(() => resolve(value), 3000);
  });
  const userInfo = Promise.race([new Promise((resolve) => session(window, document, navigator, resolve)), timeout({})]);
  const location = Promise.race([getUserLocation().catch(() => new Promise(() => {})), timeout(null)]);

  return Promise.all([userInfo, location]).then(([userInfoData, locationData]) => ({
    locationUserInfo: locationData,
    ...generateStandardUserInfo(),
    ...userInfoData
  }));
}
