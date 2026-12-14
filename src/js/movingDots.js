import { $$ } from 'js/dom';

export default function dotsMovement() {
  document.addEventListener('mousemove', (event) => {
    const dots = $$('.l-dot');
    dots.forEach((dot, i) => {
      const dotsNumber = dots.length;
      const modifier = i % 2 ? i : 3 * (0.5 * dotsNumber - i);
      const mouseX = event.pageX;
      const mouseY = event.pageY - window.scrollY;
      const centerX = 0.5 * window.innerWidth;
      const centerY = 0.5 * window.innerHeight;
      const dX = 0.003 * window.innerWidth + modifier;
      const dY = 0.003 * window.innerHeight + modifier;
      const ratioX = (centerX - mouseX) / centerX;
      const ratioY = (centerY - mouseY) / centerY;
      dot.style.transform = `translate( ${dX * ratioX}px, ${dY * ratioY}px)`;
    });
  });
}
