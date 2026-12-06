# 3. Planificación y ejecución de Sprints

Sprints de 2 semanas. Velocidad pronosticada: 18 a 21 SP por Sprint. Gestión del trabajo en un tablero Kanban (Trello / Jira) con columnas **Por hacer → En progreso → En revisión → Hecho**.

## Release Plan

| Sprint | Objetivo | Historias | SP | Resultado |
|---|---|---|---|---|
| S1 | El cliente se registra, añade mascotas y consulta la disponibilidad real | HU01, HU02, HU09, HU03 | 18 | Completado · `v0.1.0` |
| S2 | El cliente reserva, cambia y confirma citas; el veterinario ve su agenda | HU04, HU05, HU08, HU06 | 21 | Completado · `v1.0.0` |
| S3 | Recordatorios e historial clínico | HU07, HU10 | 21 | Backlog |
| S4 | Reportes y anticipo en línea | HU11, HU12 | 18 | Backlog |

## Sprint 1

**Sprint Goal:** un cliente puede crear su cuenta, registrar a su mascota y consultar los turnos realmente disponibles de cada veterinario.

| Tarea | Historia | Responsable | Horas |
|---|---|---|---|
| Estructura del repositorio, ramas y CI | — | Diego | 6 |
| Registro con validaciones | HU01 | María | 8 |
| Inicio de sesión y bloqueo por intentos | HU01 | María | 8 |
| CRUD de mascotas | HU02 | Sofía | 10 |
| Configuración de horarios | HU09 | Luis | 10 |
| Generación de turnos | HU09 | Luis | 8 |
| Cálculo de turnos disponibles | HU03 | Diego | 10 |
| Interfaz de login, registro y mascotas | HU01/HU02 | Sofía | 12 |
| Pruebas unitarias del Sprint | Todas | Todos | 14 |

**Sprint Review:** se mostró el registro, el alta de mascotas y la consulta de turnos. El director pidió que no aparezcan turnos de horas ya pasadas; se agregó como criterio de HU03.

**Retrospectiva:**

| Qué salió bien | Qué mejorar | Acción |
|---|---|---|
| Ramas por historia evitaron conflictos | Pull requests revisados tarde | Revisar PR el mismo día |
| CI detectó un error antes de integrar | Daily Scrum se extendió | Limitar a 15 min con temporizador |

## Sprint 2

**Sprint Goal:** el cliente reserva, cancela o reprograma sus citas con confirmación, y el veterinario consulta su agenda del día.

| Tarea | Historia | Responsable | Horas |
|---|---|---|---|
| Reserva con validación de turno libre | HU04 | Diego | 10 |
| Interfaz de reserva con selección de turno | HU04 | Sofía | 10 |
| Cancelar con regla de 2 horas | HU05 | María | 6 |
| Reprogramar | HU05 | María | 8 |
| Agenda del veterinario | HU08 | Luis | 8 |
| Notificaciones simuladas | HU06 | Luis | 6 |
| Panel de administrador (todas las citas) | HU09 | Diego | 6 |
| Pruebas unitarias y de interfaz | Todas | Todos | 14 |
| Despliegue en GitHub Pages | — | Diego | 4 |

**Sprint Review:** el director reservó, reprogramó y canceló citas desde el celular. Aceptó el incremento y priorizó los recordatorios (HU07) para el Sprint 3.

**Retrospectiva:**

| Qué salió bien | Qué mejorar | Acción |
|---|---|---|
| Despliegue automático tras cada merge a `main` | Faltaron pruebas de interfaz automáticas | Agregar pruebas E2E en el Sprint 3 |
| Se cumplió el Sprint Goal | Estimación de HU04 quedó corta | Dividir historias de 8 SP o más |

## Seguimiento

| Sprint | SP comprometidos | SP terminados |
|---|---|---|
| S1 | 18 | 18 |
| S2 | 21 | 21 |
