import { $$, siblings } from 'js/dom';

const validationEvents = ['keyup', 'blur', 'change'];
const validationHandlers = new WeakMap();

function validateName(name) {
  const minLength = 2;
  const maxLength = 50;

  return (name.length >= minLength) && (name.length <= maxLength);
}

function validateEmail(email) {
  const reEmail = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

  return reEmail.test(email);
}

function validateMsg(msg) {
  const maxLength = 10000;

  return (msg.length <= maxLength);
}

function typeValidation(input) {
  switch (input.dataset.validation) {
    case 'name':
      return validateName(input.value);
    case 'email':
      return validateEmail(input.value);
    case 'msg':
      return validateMsg(input.value);
    case 'checkbox':
      return input.checked;
    default:
      return false;
  }
}

function validateInput(input) {
  const valid = typeValidation(input) === true;
  input.classList.toggle('js-valid', valid);
  input.classList.toggle('js-invalid', !valid);
  siblings(input, '.invalid-feedback').forEach((feedback) => feedback.classList.toggle('show', !valid));
  input.classList.remove('js-validate');
}

function validateInputOnEvent(input) {
  const handler = () => validateInput(input);
  validationHandlers.set(input, handler);
  validationEvents.forEach((type) => input.addEventListener(type, handler));
}

export function showMsgSentInfo(form) {
  $$('.js-msgSent', form).forEach((info) => info.classList.add('show'));
}

export function showMsgNotSentInfo(form) {
  $$('.js-msgNotSent', form).forEach((info) => info.classList.add('show'));
}

export function resetInputsValidation(form) {
  $$('.js-valid', form).forEach((input) => {
    input.classList.add('js-validate');
    input.classList.remove('js-valid', 'js-invalid', 'c-form__label--raised', 'c-form__textarea--filled');
    const handler = validationHandlers.get(input);
    if (handler) {
      validationEvents.forEach((type) => input.removeEventListener(type, handler));
      validationHandlers.delete(input);
    }
    input.value = '';
  });
}

export function validateForm(form) {
  $$('.js-validate', form).forEach((input) => {
    validateInput(input);
    validateInputOnEvent(input);
  });

  return $$('.js-invalid', form).length === 0;
}
