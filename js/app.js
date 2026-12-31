// Muestra la sección elegida en el menú y oculta las demás.
const secciones = document.querySelectorAll('main section');
const enlaces = document.querySelectorAll('#menu a');

function mostrarSeccion() {
  // location.hash es lo que va después del # en la dirección, por ejemplo "#gestion"
  let actual = location.hash.replace('#', '');

  // Si no hay ninguna o no existe, se muestra Inicio
  const existe = Array.from(secciones).some(s => s.id === actual);
  if (!existe) actual = 'inicio';

  secciones.forEach(s => s.hidden = s.id !== actual);
  enlaces.forEach(a => a.classList.toggle('activo', a.hash === '#' + actual));
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', mostrarSeccion);
mostrarSeccion();
