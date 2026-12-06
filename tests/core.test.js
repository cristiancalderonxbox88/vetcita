import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as V from '../src/core.js';

const AHORA = new Date(2026, 11, 6, 10, 0); // domingo 6/12/2026 10:00
const LUNES = '2026-12-07';

function conCliente() {
  const e = V.estadoInicial();
  const { usuario } = V.registrarCliente(e, { nombre: 'Ana', email: 'ana@mail.com', clave: 'clave1234' });
  const { mascota } = V.registrarMascota(e, usuario.id, { nombre: 'Toby', especie: 'Perro', raza: 'Mestizo', nacimiento: '2022-01-10' });
  return { e, cliente: usuario, mascota };
}

// HU01
test('HU01: registra un cliente válido y envía correo de bienvenida', () => {
  const e = V.estadoInicial();
  const r = V.registrarCliente(e, { nombre: 'Ana', email: 'ANA@mail.com', clave: 'clave1234' });
  assert.equal(r.ok, true);
  assert.equal(r.usuario.email, 'ana@mail.com');
  assert.equal(r.usuario.rol, 'cliente');
  assert.equal(e.correos[0].para, 'ana@mail.com');
});

test('HU01: rechaza contraseña corta, correo inválido y correo duplicado', () => {
  const e = V.estadoInicial();
  assert.equal(V.registrarCliente(e, { nombre: 'A', email: 'a@b.com', clave: '123' }).ok, false);
  assert.equal(V.registrarCliente(e, { nombre: 'A', email: 'sin-arroba', clave: '12345678' }).ok, false);
  V.registrarCliente(e, { nombre: 'A', email: 'a@b.com', clave: '12345678' });
  assert.equal(V.registrarCliente(e, { nombre: 'B', email: 'a@b.com', clave: '12345678' }).ok, false);
});

test('HU01: inicia sesión con datos correctos', () => {
  const { e } = conCliente();
  assert.equal(V.iniciarSesion(e, { email: 'ana@mail.com', clave: 'clave1234' }).ok, true);
});

test('HU01: bloquea la cuenta 15 min tras 5 intentos fallidos', () => {
  const { e } = conCliente();
  const t = AHORA.getTime();
  for (let i = 0; i < 5; i++) V.iniciarSesion(e, { email: 'ana@mail.com', clave: 'mala' }, t);
  const r = V.iniciarSesion(e, { email: 'ana@mail.com', clave: 'clave1234' }, t + 60000);
  assert.equal(r.ok, false);
  assert.match(r.error, /bloqueada/);
  assert.equal(V.iniciarSesion(e, { email: 'ana@mail.com', clave: 'clave1234' }, t + V.BLOQUEO_MS + 1).ok, true);
});

// HU02
test('HU02: registra mascotas y las lista por dueño', () => {
  const { e, cliente } = conCliente();
  V.registrarMascota(e, cliente.id, { nombre: 'Mishi', especie: 'Gato' });
  assert.equal(V.mascotasDe(e, cliente.id).length, 2);
  assert.equal(V.registrarMascota(e, cliente.id, { nombre: '', especie: 'Gato' }).ok, false);
});

test('HU02: no elimina una mascota con citas futuras', () => {
  const { e, cliente, mascota } = conCliente();
  V.reservarCita(e, { clienteId: cliente.id, mascotaId: mascota.id, vetId: 'u-vet1', fecha: LUNES, hora: '08:00' }, AHORA);
  const r = V.eliminarMascota(e, cliente.id, mascota.id, '2026-12-06');
  assert.equal(r.ok, false);
});

// HU09
test('HU09: configura horario y genera turnos según la duración', () => {
  const e = V.estadoInicial();
  const r = V.configurarHorario(e, { vetId: 'u-vet1', dias: ['lun'], inicio: '09:00', fin: '10:00', duracion: 20 });
  assert.equal(r.ok, true);
  assert.deepEqual(V.generarTurnos(r.horario, LUNES), ['09:00', '09:20', '09:40']);
  assert.deepEqual(V.generarTurnos(r.horario, '2026-12-08'), []); // martes
});

test('HU09: rechaza horarios inválidos', () => {
  const e = V.estadoInicial();
  assert.equal(V.configurarHorario(e, { vetId: 'u-vet1', dias: [], inicio: '09:00', fin: '10:00', duracion: 30 }).ok, false);
  assert.equal(V.configurarHorario(e, { vetId: 'u-vet1', dias: ['lun'], inicio: '10:00', fin: '09:00', duracion: 30 }).ok, false);
  assert.equal(V.configurarHorario(e, { vetId: 'u-admin', dias: ['lun'], inicio: '09:00', fin: '10:00', duracion: 30 }).ok, false);
});

// HU03
test('HU03: muestra turnos libres y oculta los ocupados', () => {
  const { e, cliente, mascota } = conCliente();
  assert.equal(V.turnosDisponibles(e, 'u-vet1', LUNES, AHORA).length, 8);
  V.reservarCita(e, { clienteId: cliente.id, mascotaId: mascota.id, vetId: 'u-vet1', fecha: LUNES, hora: '08:30' }, AHORA);
  assert.ok(!V.turnosDisponibles(e, 'u-vet1', LUNES, AHORA).includes('08:30'));
});

test('HU03: no muestra turnos pasados', () => {
  const e = V.estadoInicial();
  const lunes1030 = new Date(2026, 11, 7, 10, 30);
  assert.deepEqual(V.turnosDisponibles(e, 'u-vet1', LUNES, lunes1030), ['11:00', '11:30']);
  assert.deepEqual(V.turnosDisponibles(e, 'u-vet1', '2026-12-01', AHORA), []);
});

// HU04 + HU06
test('HU04/HU06: reserva una cita y envía confirmación', () => {
  const { e, cliente, mascota } = conCliente();
  const r = V.reservarCita(e, { clienteId: cliente.id, mascotaId: mascota.id, vetId: 'u-vet1', fecha: LUNES, hora: '09:00', motivo: 'Vacuna' }, AHORA);
  assert.equal(r.ok, true);
  assert.equal(e.correos[0].asunto, 'Cita confirmada');
});

test('HU04: evita turnos duplicados', () => {
  const { e, cliente, mascota } = conCliente();
  V.reservarCita(e, { clienteId: cliente.id, mascotaId: mascota.id, vetId: 'u-vet1', fecha: LUNES, hora: '09:00' }, AHORA);
  const otro = V.registrarCliente(e, { nombre: 'Luis', email: 'luis@mail.com', clave: '12345678' }).usuario;
  const m2 = V.registrarMascota(e, otro.id, { nombre: 'Rocky', especie: 'Perro' }).mascota;
  const r = V.reservarCita(e, { clienteId: otro.id, mascotaId: m2.id, vetId: 'u-vet1', fecha: LUNES, hora: '09:00' }, AHORA);
  assert.equal(r.ok, false);
});

test('HU04: no permite reservar con mascota ajena', () => {
  const { e, mascota } = conCliente();
  const otro = V.registrarCliente(e, { nombre: 'Luis', email: 'luis@mail.com', clave: '12345678' }).usuario;
  const r = V.reservarCita(e, { clienteId: otro.id, mascotaId: mascota.id, vetId: 'u-vet1', fecha: LUNES, hora: '09:00' }, AHORA);
  assert.equal(r.ok, false);
});

// HU05
test('HU05: cancela y libera el turno', () => {
  const { e, cliente, mascota } = conCliente();
  const { cita } = V.reservarCita(e, { clienteId: cliente.id, mascotaId: mascota.id, vetId: 'u-vet1', fecha: LUNES, hora: '09:00' }, AHORA);
  assert.equal(V.cancelarCita(e, cliente.id, cita.id, AHORA).ok, true);
  assert.ok(V.turnosDisponibles(e, 'u-vet1', LUNES, AHORA).includes('09:00'));
});

test('HU05: reprograma a un turno libre', () => {
  const { e, cliente, mascota } = conCliente();
  const { cita } = V.reservarCita(e, { clienteId: cliente.id, mascotaId: mascota.id, vetId: 'u-vet1', fecha: LUNES, hora: '09:00' }, AHORA);
  const r = V.reprogramarCita(e, cliente.id, cita.id, { fecha: '2026-12-08', hora: '10:00' }, AHORA);
  assert.equal(r.ok, true);
  assert.equal(cita.fecha, '2026-12-08');
});

test('HU05: no permite cambios con menos de 2 h de anticipación', () => {
  const { e, cliente, mascota } = conCliente();
  const { cita } = V.reservarCita(e, { clienteId: cliente.id, mascotaId: mascota.id, vetId: 'u-vet1', fecha: LUNES, hora: '09:00' }, AHORA);
  const r = V.cancelarCita(e, cliente.id, cita.id, new Date(2026, 11, 7, 8, 0));
  assert.equal(r.ok, false);
});

// HU08
test('HU08: agenda del veterinario ordenada por hora', () => {
  const { e, cliente, mascota } = conCliente();
  V.reservarCita(e, { clienteId: cliente.id, mascotaId: mascota.id, vetId: 'u-vet1', fecha: LUNES, hora: '11:00' }, AHORA);
  V.reservarCita(e, { clienteId: cliente.id, mascotaId: mascota.id, vetId: 'u-vet1', fecha: LUNES, hora: '08:00' }, AHORA);
  const agenda = V.agendaDelDia(e, 'u-vet1', LUNES);
  assert.deepEqual(agenda.map(c => c.hora), ['08:00', '11:00']);
  assert.equal(agenda[0].mascota.nombre, 'Toby');
});
