export default function hideCookieInfoOnClick() {
  const cookieCodeloopAccepted = localStorage.getItem('cookieCodeloopAccepted');
  if (cookieCodeloopAccepted !== 'true') {
    const cookieInfo = document.querySelector('.c-cookie-info');
    cookieInfo.classList.remove('d-none');
    document.querySelectorAll('.js-hideCookieInfo').forEach((button) => button.addEventListener('click', () => {
      cookieInfo.classList.add('d-none');
      localStorage.setItem('cookieCodeloopAccepted', 'true');
    }));
  }
}
