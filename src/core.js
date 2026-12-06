// VetCita - lógica de negocio (sin dependencias de la interfaz).
// Todas las funciones reciben el estado y devuelven resultados; así se pueden probar con node:test.

export const MAX_INTENTOS = 5;
export const BLOQUEO_MS = 15 * 60 * 1000;
export const DIAS = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'];

export function estadoInicial() {
  return {
    usuarios: [
      { id: 'u-admin', nombre: 'Administrador', email: 'admin@vetcita.ec', clave: hash('admin123'), rol: 'admin', intentos: 0, bloqueadoHasta: 0 },
      { id: 'u-vet1', nombre: 'Dra. Paula Ruiz', email: 'paula@vetcita.ec', clave: hash('vet12345'), rol: 'vet', intentos: 0, bloqueadoHasta: 0 },
      { id: 'u-vet2', nombre: 'Dr. Marco León', email: 'marco@vetcita.ec', clave: hash('vet12345'), rol: 'vet', intentos: 0, bloqueadoHasta: 0 }
    ],
    mascotas: [],
    horarios: [
      { vetId: 'u-vet1', dias: ['lun', 'mar', 'mie', 'jue', 'vie'], inicio: '08:00', fin: '12:00', duracion: 30 },
      { vetId: 'u-vet2', dias: ['lun', 'mie', 'vie', 'sab'], inicio: '14:00', fin: '18:00', duracion: 30 }
    ],
    citas: [],
    correos: [],
    seq: 1
  };
}

// Hash simple (FNV-1a). Solo para la simulación; en producción se usaría un servicio de autenticación.
export function hash(texto) {
  let h = 0x811c9dc5;
  for (const c of 'vetcita:' + texto) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16);
}

function nuevoId(estado, prefijo) {
  return `${prefijo}-${estado.seq++}`;
}

function error(mensaje) {
  return { ok: false, error: mensaje };
}

// ---------- HU01: registro e inicio de sesión ----------
export function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function registrarCliente(estado, { nombre, email, clave }) {
  nombre = String(nombre || '').trim();
  email = String(email || '').trim().toLowerCase();
  if (!nombre) return error('El nombre es obligatorio.');
  if (!validarEmail(email)) return error('El correo no es válido.');
  if (String(clave || '').length < 8) return error('La contraseña debe tener al menos 8 caracteres.');
  if (estado.usuarios.some(u => u.email === email)) return error('El correo ya está registrado.');
  const usuario = { id: nuevoId(estado, 'u'), nombre, email, clave: hash(clave), rol: 'cliente', intentos: 0, bloqueadoHasta: 0 };
  estado.usuarios.push(usuario);
  enviarCorreo(estado, email, 'Bienvenido a VetCita', `Hola ${nombre}, tu cuenta fue creada.`);
  return { ok: true, usuario };
}

export function iniciarSesion(estado, { email, clave }, ahora = Date.now()) {
  email = String(email || '').trim().toLowerCase();
  const usuario = estado.usuarios.find(u => u.email === email);
  if (!usuario) return error('Correo o contraseña incorrectos.');
  if (usuario.bloqueadoHasta > ahora) {
    const min = Math.ceil((usuario.bloqueadoHasta - ahora) / 60000);
    return error(`Cuenta bloqueada. Intenta de nuevo en ${min} min.`);
  }
  if (usuario.clave !== hash(clave)) {
    usuario.intentos += 1;
    if (usuario.intentos >= MAX_INTENTOS) {
      usuario.intentos = 0;
      usuario.bloqueadoHasta = ahora + BLOQUEO_MS;
      return error('Demasiados intentos. Cuenta bloqueada 15 min.');
    }
    return error('Correo o contraseña incorrectos.');
  }
  usuario.intentos = 0;
  usuario.bloqueadoHasta = 0;
  return { ok: true, usuario };
}

// ---------- HU02: mascotas ----------
export function registrarMascota(estado, duenoId, { nombre, especie, raza, nacimiento }) {
  nombre = String(nombre || '').trim();
  if (!nombre) return error('El nombre de la mascota es obligatorio.');
  if (!especie) return error('La especie es obligatoria.');
  if (nacimiento && nacimiento > hoyISO()) return error('La fecha de nacimiento no puede ser futura.');
  const mascota = { id: nuevoId(estado, 'm'), duenoId, nombre, especie, raza: String(raza || '').trim(), nacimiento: nacimiento || '' };
  estado.mascotas.push(mascota);
  return { ok: true, mascota };
}

export function mascotasDe(estado, duenoId) {
  return estado.mascotas.filter(m => m.duenoId === duenoId);
}

export function eliminarMascota(estado, duenoId, mascotaId, hoy = hoyISO()) {
  const m = estado.mascotas.find(x => x.id === mascotaId && x.duenoId === duenoId);
  if (!m) return error('Mascota no encontrada.');
  const futuras = estado.citas.some(c => c.mascotaId === mascotaId && c.estado === 'activa' && c.fecha >= hoy);
  if (futuras) return error('No se puede eliminar: la mascota tiene citas pendientes.');
  estado.mascotas = estado.mascotas.filter(x => x.id !== mascotaId);
  return { ok: true };
}

// ---------- HU09: horarios de veterinarios ----------
export function aMinutos(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function aHora(min) {
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
}

export function configurarHorario(estado, { vetId, dias, inicio, fin, duracion }) {
  if (!estado.usuarios.some(u => u.id === vetId && u.rol === 'vet')) return error('Veterinario no válido.');
  if (!Array.isArray(dias) || dias.length === 0) return error('Selecciona al menos un día.');
  duracion = Number(duracion);
  if (!(duracion >= 10 && duracion <= 120)) return error('La duración debe estar entre 10 y 120 minutos.');
  if (aMinutos(fin) - aMinutos(inicio) < duracion) return error('La hora de fin debe ser posterior al inicio y cubrir al menos un turno.');
  const horario = { vetId, dias: [...dias], inicio, fin, duracion };
  estado.horarios = estado.horarios.filter(h => h.vetId !== vetId);
  estado.horarios.push(horario);
  return { ok: true, horario };
}

export function diaSemana(fechaISO) {
  const [a, m, d] = fechaISO.split('-').map(Number);
  return DIAS[new Date(Date.UTC(a, m - 1, d)).getUTCDay()];
}

export function generarTurnos(horario, fechaISO) {
  if (!horario || !horario.dias.includes(diaSemana(fechaISO))) return [];
  const turnos = [];
  for (let t = aMinutos(horario.inicio); t + horario.duracion <= aMinutos(horario.fin); t += horario.duracion) {
    turnos.push(aHora(t));
  }
  return turnos;
}

// ---------- HU03: disponibilidad ----------
export function turnosDisponibles(estado, vetId, fechaISO, ahora = new Date()) {
  const horario = estado.horarios.find(h => h.vetId === vetId);
  const ocupados = new Set(estado.citas
    .filter(c => c.vetId === vetId && c.fecha === fechaISO && c.estado === 'activa')
    .map(c => c.hora));
  const hoy = hoyISO(ahora);
  const minutoActual = ahora.getHours() * 60 + ahora.getMinutes();
  return generarTurnos(horario, fechaISO).filter(h => {
    if (ocupados.has(h)) return false;
    if (fechaISO < hoy) return false;
    if (fechaISO === hoy && aMinutos(h) <= minutoActual) return false;
    return true;
  });
}

// ---------- HU04: reservar ----------
export function reservarCita(estado, { clienteId, mascotaId, vetId, fecha, hora, motivo }, ahora = new Date()) {
  const mascota = estado.mascotas.find(m => m.id === mascotaId && m.duenoId === clienteId);
  if (!mascota) return error('Selecciona una de tus mascotas.');
  if (!turnosDisponibles(estado, vetId, fecha, ahora).includes(hora)) return error('El turno ya no está disponible.');
  const choque = estado.citas.some(c => c.mascotaId === mascotaId && c.fecha === fecha && c.hora === hora && c.estado === 'activa');
  if (choque) return error('La mascota ya tiene una cita a esa hora.');
  const cita = { id: nuevoId(estado, 'c'), clienteId, mascotaId, vetId, fecha, hora, motivo: String(motivo || '').trim(), estado: 'activa' };
  estado.citas.push(cita);
  const cliente = estado.usuarios.find(u => u.id === clienteId);
  const vet = estado.usuarios.find(u => u.id === vetId);
  // HU06: confirmación (simulada: se guarda en la bandeja de correos)
  enviarCorreo(estado, cliente.email, 'Cita confirmada',
    `${mascota.nombre} tiene cita con ${vet.nombre} el ${fecha} a las ${hora}. Código: ${cita.id}`);
  return { ok: true, cita };
}

// ---------- HU05: cancelar y reprogramar ----------
export const HORAS_MINIMAS_CAMBIO = 2;

function puedeModificar(cita, ahora) {
  const [a, m, d] = cita.fecha.split('-').map(Number);
  const [hh, mm] = cita.hora.split(':').map(Number);
  const inicio = new Date(a, m - 1, d, hh, mm);
  return inicio - ahora >= HORAS_MINIMAS_CAMBIO * 3600 * 1000;
}

export function cancelarCita(estado, clienteId, citaId, ahora = new Date()) {
  const cita = estado.citas.find(c => c.id === citaId && c.clienteId === clienteId && c.estado === 'activa');
  if (!cita) return error('Cita no encontrada.');
  if (!puedeModificar(cita, ahora)) return error(`Solo se puede cancelar con ${HORAS_MINIMAS_CAMBIO} h de anticipación.`);
  cita.estado = 'cancelada';
  const cliente = estado.usuarios.find(u => u.id === clienteId);
  enviarCorreo(estado, cliente.email, 'Cita cancelada', `La cita ${cita.id} del ${cita.fecha} ${cita.hora} fue cancelada.`);
  return { ok: true, cita };
}

export function reprogramarCita(estado, clienteId, citaId, { fecha, hora }, ahora = new Date()) {
  const cita = estado.citas.find(c => c.id === citaId && c.clienteId === clienteId && c.estado === 'activa');
  if (!cita) return error('Cita no encontrada.');
  if (!puedeModificar(cita, ahora)) return error(`Solo se puede reprogramar con ${HORAS_MINIMAS_CAMBIO} h de anticipación.`);
  if (!turnosDisponibles(estado, cita.vetId, fecha, ahora).includes(hora)) return error('El nuevo turno no está disponible.');
  cita.fecha = fecha;
  cita.hora = hora;
  const cliente = estado.usuarios.find(u => u.id === clienteId);
  enviarCorreo(estado, cliente.email, 'Cita reprogramada', `La cita ${cita.id} ahora es el ${fecha} a las ${hora}.`);
  return { ok: true, cita };
}

// ---------- HU08: agenda del veterinario ----------
export function agendaDelDia(estado, vetId, fechaISO) {
  return estado.citas
    .filter(c => c.vetId === vetId && c.fecha === fechaISO && c.estado === 'activa')
    .sort((a, b) => a.hora.localeCompare(b.hora))
    .map(c => ({
      ...c,
      mascota: estado.mascotas.find(m => m.id === c.mascotaId),
      cliente: estado.usuarios.find(u => u.id === c.clienteId)
    }));
}

export function citasDeCliente(estado, clienteId) {
  return estado.citas
    .filter(c => c.clienteId === clienteId)
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
}

// ---------- HU06: correos simulados ----------
export function enviarCorreo(estado, para, asunto, cuerpo) {
  estado.correos.unshift({ para, asunto, cuerpo, fecha: new Date().toISOString() });
}

// ---------- utilidades ----------
export function hoyISO(fecha = new Date()) {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
