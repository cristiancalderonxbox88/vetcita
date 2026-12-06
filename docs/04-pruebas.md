# 4. Pruebas

## Estrategia

| Nivel | Herramienta | Qué valida |
|---|---|---|
| Unitarias | `node:test` (incluido en Node.js) | Reglas de negocio de `core.js` |
| Integración continua | GitHub Actions (`ci.yml`) | Las pruebas se ejecutan en cada *push* y *pull request* |
| Aceptación / interfaz | Prueba manual guiada por criterios de aceptación | Flujos completos por rol en el navegador |

Ejecutar en local:

```bash
npm test
```

## Casos unitarios (17)

| # | Historia | Caso | Resultado |
|---|---|---|---|
| 1 | HU01 | Registra un cliente válido y envía bienvenida | ✅ |
| 2 | HU01 | Rechaza contraseña corta, correo inválido y duplicado | ✅ |
| 3 | HU01 | Inicia sesión con datos correctos | ✅ |
| 4 | HU01 | Bloquea la cuenta 15 min tras 5 intentos fallidos | ✅ |
| 5 | HU02 | Registra y lista mascotas por dueño | ✅ |
| 6 | HU02 | No elimina una mascota con citas futuras | ✅ |
| 7 | HU09 | Genera turnos según la duración y los días | ✅ |
| 8 | HU09 | Rechaza horarios inválidos | ✅ |
| 9 | HU03 | Muestra turnos libres y oculta los ocupados | ✅ |
| 10 | HU03 | No muestra turnos pasados | ✅ |
| 11 | HU04/HU06 | Reserva y envía confirmación | ✅ |
| 12 | HU04 | Evita turnos duplicados | ✅ |
| 13 | HU04 | No permite reservar con mascota ajena | ✅ |
| 14 | HU05 | Cancela y libera el turno | ✅ |
| 15 | HU05 | Reprograma a un turno libre | ✅ |
| 16 | HU05 | No permite cambios con menos de 2 h | ✅ |
| 17 | HU08 | Agenda ordenada por hora | ✅ |

Resultado: **17 de 17 pruebas aprobadas.**

## Pruebas de aceptación (manuales)

| Flujo | Pasos | Resultado |
|---|---|---|
| Cliente nuevo | Crear cuenta → registrar mascota → reservar → ver notificación | ✅ |
| Reprogramar | Mis citas → Reprogramar → elegir nuevo turno | ✅ |
| Veterinario | Ingresar → Mi agenda → elegir fecha | ✅ |
| Administrador | Ingresar → cambiar horario → verificar turnos nuevos | ✅ |
| Seguridad | 5 contraseñas erradas → cuenta bloqueada | ✅ |
