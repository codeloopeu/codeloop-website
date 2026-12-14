import { $$, post } from 'js/dom';
import { validateForm, resetInputsValidation, showMsgSentInfo, showMsgNotSentInfo } from 'js/formValidation';
import { hideMsgSentInfo } from 'js/layout';
import { prepareTrackingData, prepareEventData, prepareSessionData } from 'js/trackingData';

const ignoreFailure = () => {};

export function sendMessage() {
  $$('.js-sendMsg').forEach((btn) => btn.addEventListener('click', () => {
    const form = btn.closest('form');
    hideMsgSentInfo(form);

    if (validateForm(form) === true) {
      const name = document.getElementById('contact-form-name').value;
      const email = document.getElementById('contact-form-email').value;
      const msg = document.getElementById('contact-form-message').value;
      const jsonObject = { name, email, body: msg };

      post('https://www.codeloop.eu/api/mail.php', jsonObject).then(() => {
        showMsgSentInfo(form);
        resetInputsValidation(form);
      }, () => {
        showMsgNotSentInfo(form);
      });
    }
  }));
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
