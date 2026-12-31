// ===== Calculadora de término de práctica =====

// Feriados nacionales de Chile 2027 (fuente: feriados.cl)
const FERIADOS_2027 = [
  '2027-01-01', '2027-03-26', '2027-03-27', '2027-05-01', '2027-05-21', '2027-06-21',
  '2027-06-28', '2027-07-16', '2027-08-15', '2027-09-17', '2027-09-18', '2027-09-19',
  '2027-10-11', '2027-10-31', '2027-11-01', '2027-12-08', '2027-12-25'
];

const CLAVE = 'mi-plataforma-calculadora';

// Lista de días sin práctica: { fecha: '2027-03-03', motivo: 'Ausencia' }
let diasSinPractica = [];

// Atajo para buscar un elemento de la página por su id
const buscar = id => document.getElementById(id);


// ---------- 1. Cálculos ----------

// Convierte "08:30" en minutos (510)
function aMinutos(hora) {
  const [horas, minutos] = hora.split(':').map(Number);
  return horas * 60 + minutos;
}

// Cambia "2027-03-05" por "05-03-2027"
function mostrarFecha(fecha) {
  return fecha.split('-').reverse().join('-');
}

// Revisa los datos. Devuelve un mensaje de error, o '' si todo está bien.
function validar(datos) {
  if (!datos.fechaInicio) return 'Ingresa la fecha de inicio.';
  if (datos.fechaInicio < '2000-01-01' || datos.fechaInicio > '2100-12-31') return 'Revisa el año de la fecha de inicio.';
  if (!Number.isInteger(datos.horasExigidas) || datos.horasExigidas < 1 || datos.horasExigidas > 2000) {
    return 'Las horas exigidas deben ser un número entero entre 1 y 2000.';
  }
  if (!datos.horaEntrada || !datos.horaSalida) return 'Ingresa la hora de entrada y de salida.';
  if (datos.descanso < 0) return 'El descanso no puede ser negativo.';
  if (aMinutos(datos.horaSalida) - aMinutos(datos.horaEntrada) - datos.descanso <= 0) {
    return 'Revisa el horario: la salida debe ser posterior a la entrada, descontando el descanso.';
  }
  if (datos.dias.length === 0) return 'Marca al menos un día de asistencia.';
  return '';
}

// Avanza día por día hasta completar las horas exigidas
function calcularTermino(datos) {
  const minutosDiarios = aMinutos(datos.horaSalida) - aMinutos(datos.horaEntrada) - datos.descanso;
  const minutosMeta = datos.horasExigidas * 60;
  const fechasLibres = diasSinPractica.map(d => d.fecha);

  const fecha = new Date(datos.fechaInicio + 'T00:00:00Z'); // UTC evita saltos por cambio de hora
  let acumulado = 0;
  let diasTrabajados = 0;
  let ultimaFecha = '';

  // El límite de 4000 días evita que el ciclo se repita sin fin
  for (let i = 0; i < 4000 && acumulado < minutosMeta; i++) {
    const texto = fecha.toISOString().slice(0, 10);
    const esDiaDeAsistencia = datos.dias.includes(fecha.getUTCDay());

    if (esDiaDeAsistencia && !fechasLibres.includes(texto)) {
      acumulado += minutosDiarios;
      diasTrabajados++;
      ultimaFecha = texto;
    }
    fecha.setUTCDate(fecha.getUTCDate() + 1);
  }

  return { minutosDiarios, diasTrabajados, fechaTermino: acumulado >= minutosMeta ? ultimaFecha : '' };
}


// ---------- 2. Pantalla ----------

function leerFormulario() {
  const marcados = document.querySelectorAll('input[name="dia"]:checked');
  return {
    fechaInicio: buscar('fechaInicio').value,
    horasExigidas: Number(buscar('horasExigidas').value),
    horaEntrada: buscar('horaEntrada').value,
    horaSalida: buscar('horaSalida').value,
    descanso: Number(buscar('descanso').value),
    dias: Array.from(marcados, casilla => Number(casilla.value))
  };
}

function mostrarResultado() {
  const datos = leerFormulario();
  const error = validar(datos);
  buscar('mensaje').textContent = error;
  buscar('resultado').hidden = error !== '';
  if (error) return;

  const r = calcularTermino(datos);
  const horas = Math.floor(r.minutosDiarios / 60);
  const minutos = r.minutosDiarios % 60;

  buscar('resultado').innerHTML = `
    Fecha estimada de término<br>
    <strong>${r.fechaTermino ? mostrarFecha(r.fechaTermino) : 'Fuera de rango'}</strong>
    <p>Horas diarias: ${horas} h ${minutos} min<br>
    Días de práctica necesarios: ${r.diasTrabajados}</p>`;
}


// ---------- 3. Feriados y ausencias ----------

function mostrarDias() {
  const lista = buscar('listaDias');
  lista.innerHTML = '';
  diasSinPractica.sort((a, b) => a.fecha.localeCompare(b.fecha));

  diasSinPractica.forEach(dia => {
    const elemento = document.createElement('li');
    elemento.textContent = mostrarFecha(dia.fecha) + ' · ' + dia.motivo;

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.textContent = 'Eliminar';
    boton.addEventListener('click', () => {
      if (!confirm('¿Eliminar este día?')) return;
      diasSinPractica = diasSinPractica.filter(d => d.fecha !== dia.fecha);
      actualizar();
    });

    elemento.appendChild(boton);
    lista.appendChild(elemento);
  });
}

// Agrega un día solo si no estaba (evita duplicados)
function agregarDia(fecha, motivo) {
  if (diasSinPractica.some(d => d.fecha === fecha)) return false;
  diasSinPractica.push({ fecha, motivo });
  return true;
}


// ---------- 4. Guardar en el navegador ----------

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ formulario: leerFormulario(), diasSinPractica }));
  } catch (error) {
    buscar('avisoDias').textContent = 'Este navegador no permite guardar los datos.';
  }
}

function cargar() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    if (!guardado) return;
    const f = guardado.formulario;
    ['fechaInicio', 'horaEntrada', 'horaSalida', 'descanso'].forEach(id => buscar(id).value = f[id]);
    buscar('horasExigidas').value = f.horasExigidas || '';
    document.querySelectorAll('input[name="dia"]').forEach(c => c.checked = f.dias.includes(Number(c.value)));
    diasSinPractica = guardado.diasSinPractica;
    if (!validar(f)) mostrarResultado();
  } catch (error) {
    // Si no hay datos o están dañados, se parte con el formulario vacío
  }
}

// Vuelve a dibujar todo después de un cambio en los días
function actualizar() {
  mostrarDias();
  if (!validar(leerFormulario())) mostrarResultado();
  guardar();
}


// ---------- 5. Botones ----------

buscar('formulario').addEventListener('submit', evento => {
  evento.preventDefault(); // evita que la página se recargue
  mostrarResultado();
  guardar();
});

// Si cambia un dato, se oculta el resultado anterior
buscar('formulario').addEventListener('input', () => {
  buscar('resultado').hidden = true;
  guardar();
});

buscar('agregarDia').addEventListener('click', () => {
  const fecha = buscar('fechaLibre').value;
  if (!fecha) {
    buscar('avisoDias').textContent = 'Elige una fecha.';
    return;
  }
  const agregado = agregarDia(fecha, buscar('motivo').value);
  buscar('avisoDias').textContent = agregado ? 'Día agregado.' : 'Esa fecha ya estaba en la lista.';
  actualizar();
});

buscar('agregarFeriados').addEventListener('click', () => {
  const cantidad = FERIADOS_2027.filter(fecha => agregarDia(fecha, 'Feriado')).length;
  buscar('avisoDias').textContent = cantidad + ' feriado(s) agregado(s).';
  actualizar();
});

cargar();
mostrarDias();
