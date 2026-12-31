const secciones = document.querySelectorAll('main section');
const enlaces = document.querySelectorAll('#menu a');

function mostrarSeccion() {
  let actual = location.hash.replace('#', '');

  const existe = Array.from(secciones).some(s => s.id === actual);
  if (!existe) actual = 'inicio';

  secciones.forEach(s => s.hidden = s.id !== actual);
  enlaces.forEach(a => a.classList.toggle('activo', a.hash === '#' + actual));
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', mostrarSeccion);
mostrarSeccion();
