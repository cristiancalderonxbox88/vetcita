// VetCita - capa de interfaz. Usa la lógica de core.js y guarda el estado en localStorage.
import * as V from './core.js';

const CLAVE = 'vetcita-estado-v1';
let estado = cargar();
let usuario = null;
let vista = '';

function cargar() {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado) return JSON.parse(guardado);
  } catch (e) { /* almacenamiento no disponible */ }
  return V.estadoInicial();
}
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* sin almacenamiento */ }
}

const $ = sel => document.querySelector(sel);
const app = $('#app');
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nombreDe = id => estado.usuarios.find(u => u.id === id)?.nombre ?? '';
const mascotaDe = id => estado.mascotas.find(m => m.id === id)?.nombre ?? '(eliminada)';
const vets = () => estado.usuarios.filter(u => u.rol === 'vet');

function avisar(texto, esError = false) {
  const a = $('#aviso');
  a.textContent = texto;
  a.className = 'aviso' + (esError ? ' error' : '');
  a.hidden = false;
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => (a.hidden = true), 3000);
}
function resultado(r, okTexto) {
  if (!r.ok) { avisar(r.error, true); return false; }
  guardar();
  avisar(okTexto);
  return true;
}

// ---------- menú por rol ----------
const MENUS = {
  cliente: [['mascotas', 'Mis mascotas'], ['reservar', 'Reservar cita'], ['citas', 'Mis citas'], ['correos', 'Notificaciones']],
  vet: [['agenda', 'Mi agenda']],
  admin: [['horarios', 'Horarios'], ['todas', 'Todas las citas']]
};

function pintarMenu() {
  const menu = $('#menu');
  menu.hidden = !usuario;
  $('#sesion').hidden = !usuario;
  if (!usuario) return;
  $('#usuarioNombre').textContent = usuario.nombre;
  menu.innerHTML = MENUS[usuario.rol].map(([id, txt]) =>
    `<button data-vista="${id}" class="${vista === id ? 'activo' : ''}">${txt}</button>`).join('');
}
$('#menu').addEventListener('click', e => { if (e.target.dataset.vista) ir(e.target.dataset.vista); });
$('#btnSalir').addEventListener('click', () => { usuario = null; ir('login'); });

function ir(v) {
  vista = v;
  pintarMenu();
  (VISTAS[v] || VISTAS.login)();
}

// ---------- vistas ----------
const VISTAS = {
  login() {
    app.innerHTML = `
      <div class="rejilla">
        <form class="tarjeta" id="fLogin">
          <h2>Iniciar sesión</h2>
          <label>Correo</label><input name="email" type="email" required>
          <label>Contraseña</label><input name="clave" type="password" required>
          <button class="mt">Ingresar</button>
          <p class="ayuda">Cuentas de prueba: admin@vetcita.ec / admin123 · paula@vetcita.ec / vet12345</p>
        </form>
        <form class="tarjeta" id="fRegistro">
          <h2>Crear cuenta de cliente</h2>
          <label>Nombre completo</label><input name="nombre" required>
          <label>Correo</label><input name="email" type="email" required>
          <label>Contraseña (mínimo 8 caracteres)</label><input name="clave" type="password" minlength="8" required>
          <button class="mt">Registrarme</button>
        </form>
      </div>`;
    $('#fLogin').onsubmit = e => {
      e.preventDefault();
      const r = V.iniciarSesion(estado, Object.fromEntries(new FormData(e.target)));
      guardar();
      if (!r.ok) return avisar(r.error, true);
      usuario = r.usuario;
      ir(MENUS[usuario.rol][0][0]);
    };
    $('#fRegistro').onsubmit = e => {
      e.preventDefault();
      const r = V.registrarCliente(estado, Object.fromEntries(new FormData(e.target)));
      if (resultado(r, 'Cuenta creada. Ya puedes ingresar.')) {
        usuario = r.usuario;
        ir('mascotas');
      }
    };
  },

  mascotas() {
    const lista = V.mascotasDe(estado, usuario.id);
    app.innerHTML = `
      <div class="rejilla">
        <form class="tarjeta" id="fMascota">
          <h2>Registrar mascota</h2>
          <label>Nombre</label><input name="nombre" required>
          <label>Especie</label>
          <select name="especie" required><option value="">Selecciona…</option><option>Perro</option><option>Gato</option><option>Ave</option><option>Conejo</option><option>Otro</option></select>
          <label>Raza</label><input name="raza">
          <label>Fecha de nacimiento</label><input name="nacimiento" type="date" max="${V.hoyISO()}">
          <button class="mt">Guardar mascota</button>
        </form>
        <div class="tarjeta">
          <h2>Mis mascotas</h2>
          ${lista.length ? `<table><tr><th>Nombre</th><th>Especie</th><th>Raza</th><th></th></tr>
            ${lista.map(m => `<tr><td>${esc(m.nombre)}</td><td>${esc(m.especie)}</td><td>${esc(m.raza)}</td>
            <td><button class="peligro" data-borrar="${m.id}">Eliminar</button></td></tr>`).join('')}</table>`
            : '<p class="vacio">Aún no registras mascotas.</p>'}
        </div>
      </div>`;
    $('#fMascota').onsubmit = e => {
      e.preventDefault();
      if (resultado(V.registrarMascota(estado, usuario.id, Object.fromEntries(new FormData(e.target))), 'Mascota registrada.')) ir('mascotas');
    };
    app.querySelectorAll('[data-borrar]').forEach(b => b.onclick = () => {
      if (resultado(V.eliminarMascota(estado, usuario.id, b.dataset.borrar), 'Mascota eliminada.')) ir('mascotas');
    });
  },

  reservar(reprogramando = null) {
    const misMascotas = V.mascotasDe(estado, usuario.id);
    if (!misMascotas.length) {
      app.innerHTML = `<div class="tarjeta"><h2>Reservar cita</h2><p class="vacio">Primero registra una mascota.</p>
        <button data-ir="mascotas">Ir a Mis mascotas</button></div>`;
      app.querySelector('[data-ir]').onclick = () => ir('mascotas');
      return;
    }
    const cita = reprogramando && estado.citas.find(c => c.id === reprogramando);
    app.innerHTML = `
      <form class="tarjeta" id="fReserva">
        <h2>${cita ? `Reprogramar cita ${cita.id}` : 'Reservar cita'}</h2>
        <div class="rejilla">
          <div><label>Mascota</label><select name="mascotaId" ${cita ? 'disabled' : ''}>
            ${misMascotas.map(m => `<option value="${m.id}" ${cita?.mascotaId === m.id ? 'selected' : ''}>${esc(m.nombre)}</option>`).join('')}</select></div>
          <div><label>Veterinario</label><select name="vetId" ${cita ? 'disabled' : ''}>
            ${vets().map(v => `<option value="${v.id}" ${cita?.vetId === v.id ? 'selected' : ''}>${esc(v.nombre)}</option>`).join('')}</select></div>
          <div><label>Fecha</label><input name="fecha" type="date" min="${V.hoyISO()}" value="${cita?.fecha ?? V.hoyISO()}"></div>
        </div>
        ${cita ? '' : '<label>Motivo</label><input name="motivo" placeholder="Vacuna, control, consulta…">'}
        <label>Turnos disponibles</label>
        <div class="turnos" id="turnos"></div>
        <button class="mt" id="btnConfirmar" disabled>${cita ? 'Confirmar cambio' : 'Reservar'}</button>
      </form>`;
    const f = $('#fReserva');
    let hora = null;
    const pintarTurnos = () => {
      hora = null;
      $('#btnConfirmar').disabled = true;
      const libres = V.turnosDisponibles(estado, f.vetId.value, f.fecha.value);
      $('#turnos').innerHTML = libres.length
        ? libres.map(h => `<button type="button" class="turno" data-h="${h}">${h}</button>`).join('')
        : '<span class="vacio">No hay turnos libres ese día.</span>';
    };
    $('#turnos').onclick = e => {
      if (!e.target.dataset.h) return;
      hora = e.target.dataset.h;
      $('#turnos').querySelectorAll('.turno').forEach(b => b.classList.toggle('sel', b === e.target));
      $('#btnConfirmar').disabled = false;
    };
    f.vetId.onchange = f.fecha.onchange = pintarTurnos;
    pintarTurnos();
    f.onsubmit = e => {
      e.preventDefault();
      const r = cita
        ? V.reprogramarCita(estado, usuario.id, cita.id, { fecha: f.fecha.value, hora })
        : V.reservarCita(estado, { clienteId: usuario.id, mascotaId: f.mascotaId.value, vetId: f.vetId.value, fecha: f.fecha.value, hora, motivo: f.motivo.value });
      if (resultado(r, cita ? 'Cita reprogramada.' : 'Cita reservada. Revisa tus notificaciones.')) ir('citas');
      else pintarTurnos();
    };
  },

  citas() {
    const lista = V.citasDeCliente(estado, usuario.id);
    app.innerHTML = `<div class="tarjeta"><h2>Mis citas</h2>
      ${lista.length ? `<table><tr><th>Código</th><th>Fecha</th><th>Hora</th><th>Mascota</th><th>Veterinario</th><th>Estado</th><th></th></tr>
      ${lista.map(c => `<tr><td>${c.id}</td><td>${c.fecha}</td><td>${c.hora}</td><td>${esc(mascotaDe(c.mascotaId))}</td>
        <td>${esc(nombreDe(c.vetId))}</td><td><span class="etiqueta ${c.estado}">${c.estado}</span></td>
        <td>${c.estado === 'activa' ? `<div class="acciones"><button class="sec" data-rep="${c.id}">Reprogramar</button>
        <button class="peligro" data-can="${c.id}">Cancelar</button></div>` : ''}</td></tr>`).join('')}</table>`
        : '<p class="vacio">No tienes citas.</p>'}</div>`;
    app.querySelectorAll('[data-can]').forEach(b => b.onclick = () => {
      if (resultado(V.cancelarCita(estado, usuario.id, b.dataset.can), 'Cita cancelada.')) ir('citas');
    });
    app.querySelectorAll('[data-rep]').forEach(b => b.onclick = () => { vista = 'reservar'; pintarMenu(); VISTAS.reservar(b.dataset.rep); });
  },

  correos() {
    const lista = estado.correos.filter(c => c.para === usuario.email);
    app.innerHTML = `<div class="tarjeta"><h2>Notificaciones por correo</h2>
      <p class="ayuda">En esta versión los correos se simulan y se muestran aquí.</p>
      ${lista.length ? `<table><tr><th>Asunto</th><th>Mensaje</th></tr>
      ${lista.map(c => `<tr><td><b>${esc(c.asunto)}</b></td><td>${esc(c.cuerpo)}</td></tr>`).join('')}</table>`
        : '<p class="vacio">Sin notificaciones.</p>'}</div>`;
  },

  agenda() {
    app.innerHTML = `<div class="tarjeta"><h2>Agenda del día</h2>
      <label>Fecha</label><input type="date" id="fAgenda" value="${V.hoyISO()}" style="max-width:220px">
      <div id="tAgenda" style="margin-top:1rem"></div></div>`;
    const pintar = () => {
      const lista = V.agendaDelDia(estado, usuario.id, $('#fAgenda').value);
      $('#tAgenda').innerHTML = lista.length ? `<table><tr><th>Hora</th><th>Mascota</th><th>Especie</th><th>Dueño</th><th>Motivo</th></tr>
        ${lista.map(c => `<tr><td>${c.hora}</td><td>${esc(c.mascota?.nombre)}</td><td>${esc(c.mascota?.especie)}</td>
        <td>${esc(c.cliente?.nombre)}</td><td>${esc(c.motivo)}</td></tr>`).join('')}</table>`
        : '<p class="vacio">Sin citas para esta fecha.</p>';
    };
    $('#fAgenda').onchange = pintar;
    pintar();
  },

  horarios() {
    const dias = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'];
    app.innerHTML = `<div class="rejilla">
      <form class="tarjeta" id="fHorario">
        <h2>Configurar horario</h2>
        <label>Veterinario</label><select name="vetId">${vets().map(v => `<option value="${v.id}">${esc(v.nombre)}</option>`).join('')}</select>
        <label>Días de atención</label>
        <div class="dias">${dias.map(d => `<label><input type="checkbox" name="dias" value="${d}">${d}</label>`).join('')}</div>
        <div class="rejilla">
          <div><label>Inicio</label><input name="inicio" type="time" value="08:00"></div>
          <div><label>Fin</label><input name="fin" type="time" value="12:00"></div>
          <div><label>Duración (min)</label><input name="duracion" type="number" value="30" min="10" max="120"></div>
        </div>
        <button class="mt">Guardar horario</button>
      </form>
      <div class="tarjeta"><h2>Horarios vigentes</h2>
        <table><tr><th>Veterinario</th><th>Días</th><th>Horario</th><th>Turno</th></tr>
        ${estado.horarios.map(h => `<tr><td>${esc(nombreDe(h.vetId))}</td><td>${h.dias.join(', ')}</td>
          <td>${h.inicio}–${h.fin}</td><td>${h.duracion} min</td></tr>`).join('')}</table></div></div>`;
    const f = $('#fHorario');
    const marcar = () => {
      const h = estado.horarios.find(x => x.vetId === f.vetId.value);
      f.querySelectorAll('[name=dias]').forEach(c => c.checked = !!h?.dias.includes(c.value));
      if (h) { f.inicio.value = h.inicio; f.fin.value = h.fin; f.duracion.value = h.duracion; }
    };
    f.vetId.onchange = marcar;
    marcar();
    f.onsubmit = e => {
      e.preventDefault();
      const datos = { vetId: f.vetId.value, dias: [...f.querySelectorAll('[name=dias]:checked')].map(c => c.value), inicio: f.inicio.value, fin: f.fin.value, duracion: f.duracion.value };
      if (resultado(V.configurarHorario(estado, datos), 'Horario guardado.')) ir('horarios');
    };
  },

  todas() {
    const lista = [...estado.citas].sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
    app.innerHTML = `<div class="tarjeta"><h2>Todas las citas</h2>
      ${lista.length ? `<table><tr><th>Código</th><th>Fecha</th><th>Hora</th><th>Mascota</th><th>Cliente</th><th>Veterinario</th><th>Estado</th></tr>
      ${lista.map(c => `<tr><td>${c.id}</td><td>${c.fecha}</td><td>${c.hora}</td><td>${esc(mascotaDe(c.mascotaId))}</td>
        <td>${esc(nombreDe(c.clienteId))}</td><td>${esc(nombreDe(c.vetId))}</td><td><span class="etiqueta ${c.estado}">${c.estado}</span></td></tr>`).join('')}</table>`
        : '<p class="vacio">No hay citas registradas.</p>'}</div>`;
  }
};

ir('login');
