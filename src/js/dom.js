// Small DOM helpers that replace the jQuery calls the site used.

export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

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
