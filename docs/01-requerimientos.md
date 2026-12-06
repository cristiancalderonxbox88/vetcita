# 1. Análisis de requerimientos

## Visión del producto

**Para** los clientes y el personal de la Clínica Veterinaria Huellitas, **que** pierden tiempo y turnos por agendar en papel, **VetCita** es un sistema web de citas **que** muestra la disponibilidad real y evita turnos duplicados.

**Product Goal:** al cerrar la Release 1.0, el 100 % de las citas se gestionan en VetCita y las inasistencias bajan del 20 % al 10 %.

## Equipo Scrum (simulado)

| Rol | Integrante | Responsabilidad |
|---|---|---|
| Product Owner | Andrea | Ordena el backlog por valor para la clínica |
| Scrum Master | Cristian Calderón | Facilita eventos y elimina impedimentos |
| Developers | María, Diego, Luis, Sofía | Diseñan, programan y prueban |
| Stakeholder | Director de la clínica | Revisa los incrementos en la Sprint Review |

## Requerimientos funcionales (Product Backlog)

| ID | Historia de usuario | MoSCoW | SP | Sprint | Estado |
|---|---|---|---|---|---|
| HU01 | Como cliente, quiero registrarme e iniciar sesión, para gestionar mis citas de forma segura. | Must | 5 | S1 | ✅ Hecho |
| HU02 | Como cliente, quiero registrar a mis mascotas, para asociarlas a las citas. | Must | 3 | S1 | ✅ Hecho |
| HU09 | Como administrador, quiero configurar los horarios de cada veterinario, para que la disponibilidad sea real. | Must | 5 | S1 | ✅ Hecho |
| HU03 | Como cliente, quiero ver la disponibilidad por veterinario y fecha, para elegir un turno conveniente. | Must | 5 | S1 | ✅ Hecho |
| HU04 | Como cliente, quiero reservar una cita para mi mascota, para asegurar la atención. | Must | 8 | S2 | ✅ Hecho |
| HU05 | Como cliente, quiero cancelar o reprogramar mi cita, para liberar el turno si no puedo asistir. | Must | 5 | S2 | ✅ Hecho |
| HU08 | Como veterinario, quiero ver mi agenda del día, para organizar mi atención. | Must | 5 | S2 | ✅ Hecho |
| HU06 | Como cliente, quiero recibir una confirmación, para tener constancia de la cita. | Should | 3 | S2 | ✅ Hecho (simulado) |
| HU07 | Como cliente, quiero un recordatorio 24 h antes, para no olvidar la cita. | Should | 8 | S3 | Pendiente |
| HU10 | Como veterinario, quiero registrar un historial clínico básico. | Should | 13 | S3 | Pendiente |
| HU11 | Como administrador, quiero un reporte de citas por periodo. | Could | 5 | S4 | Pendiente |
| HU12 | Como cliente, quiero pagar en línea un anticipo. | Could | 13 | S4 | Pendiente |
| HU13 | Como cliente, quiero calificar el servicio. | Won't | 3 | — | Fuera de alcance |

## Criterios de aceptación principales

- **HU01:** contraseña de mínimo 8 caracteres; correo único; tras 5 intentos fallidos la cuenta se bloquea 15 minutos.
- **HU02:** la mascota necesita nombre y especie; no se elimina si tiene citas pendientes.
- **HU09:** se definen días, hora de inicio, hora de fin y duración del turno (10 a 120 min).
- **HU03:** solo se muestran turnos libres y futuros.
- **HU04:** un turno no puede reservarse dos veces; solo se reserva con mascotas propias.
- **HU05:** se cancela o reprograma con al menos 2 horas de anticipación; el turno queda libre.
- **HU06:** cada reserva, cancelación o cambio genera una notificación al cliente.
- **HU08:** la agenda muestra las citas activas del día ordenadas por hora.

## Requerimientos no funcionales

- Interfaz en español y adaptable a celular.
- Funciona en Chrome, Edge y Firefox actuales.
- Las pruebas automáticas se ejecutan en cada *push* (CI).
- Publicación automática al integrar en `main` (CD).

## Definition of Ready

La historia tiene formato y criterios de aceptación, está estimada, sus dependencias están resueltas y mide 13 SP o menos.

## Definition of Done

El código está en `develop` mediante *pull request* revisado, las pruebas pasan en CI, cumple los criterios de aceptación y la documentación está actualizada.
