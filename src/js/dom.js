// Small DOM helpers that replace the jQuery calls the site used.

export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

export const siblings = (el, selector) => Array.from(el.parentElement.children)
  .filter((sibling) => sibling !== el && sibling.matches(selector));

function boxExtra(cs, side1, side2) {
  return ['padding', 'border'].reduce((sum, kind) => {
    const suffix = kind === 'border' ? 'Width' : '';
    return sum + parseFloat(cs[`${kind}${side1}${suffix}`]) + parseFloat(cs[`${kind}${side2}${suffix}`]);
  }, 0);
}

// Same values as jQuery .height(), .innerWidth() and .outerHeight(), also for fractional sizes.
export function contentHeight(el) {
  const cs = getComputedStyle(el);
  const height = parseFloat(cs.height);
  return cs.boxSizing === 'border-box' ? height - boxExtra(cs, 'Top', 'Bottom') : height;
}

export function innerWidth(el) {
  const cs = getComputedStyle(el);
  const width = parseFloat(cs.width);
  const border = parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
  const padding = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  return cs.boxSizing === 'border-box' ? width - border : width + padding;
}

export function outerHeight(el) {
  const cs = getComputedStyle(el);
  const height = parseFloat(cs.height);
  return cs.boxSizing === 'border-box' ? height : height + boxExtra(cs, 'Top', 'Bottom');
}

export const pageTop = (el) => el.getBoundingClientRect().top + window.scrollY;

// POST like $.ajax did: a JSON string as a form-encoded body, so the request needs no CORS preflight.
export function post(url, data) {
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
    body: JSON.stringify(data)
  }).then((response) => {
    if (!response.ok) {
      throw new Error(`[POST ${url}] status ${response.status}`);
    }
    return response;
  });
}

export function onReady(fn) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fn);
  } else {
    fn();
  }
}
