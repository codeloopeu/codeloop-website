import { $$, post } from 'js/dom';
import { prepareTrackingData, prepareEventData, prepareSessionData } from 'js/trackingData';

const ignoreFailure = () => {};

const showInfo = (form, selector, shown) => $$(selector, form).forEach((info) => info.classList.toggle('show', shown));

export function sendMessage() {
  const form = document.getElementById('contact-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    showInfo(form, '.js-msgSent, .js-msgNotSent', false);
    form.classList.add('was-validated');
    if (!form.checkValidity()) return;

    const jsonObject = {
      name: form.elements['contact-form-name'].value,
      email: form.elements['contact-form-email'].value,
      body: form.elements['contact-form-message'].value
    };

    post('https://www.codeloop.eu/api/mail.php', jsonObject).then(() => {
      showInfo(form, '.js-msgSent', true);
      form.reset();
      form.classList.remove('was-validated');
    }, () => {
      showInfo(form, '.js-msgNotSent', true);
    });
  });
}

export function sendTimers(sectionsStats) {
  post('https://www.codeloop.eu/api/t.php', prepareTrackingData(sectionsStats)).catch(ignoreFailure);
}

export function sendEvent(elementId, eventType) {
  post('https://www.codeloop.eu/api/e.php', prepareEventData(elementId, eventType)).catch(ignoreFailure);
}

export function registerSession(userData) {
  prepareSessionData(userData)
    .then((jsonObject) => post('https://www.codeloop.eu/api/s.php', jsonObject))
    .catch(ignoreFailure);
}
