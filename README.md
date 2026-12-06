# VetCita 🐾

Sistema web para reservar citas en la **Clínica Veterinaria Huellitas**. Proyecto simulado del ciclo de vida de desarrollo de software (SDLC) aplicando **Scrum**.

**Autor:** Cristian Calderón · Instituto Tecnológico Superior Quito Metropolitano · Desarrollo de Software

## Problema

La clínica agenda las citas por teléfono y en un cuaderno. Esto provoca turnos duplicados, clientes que olvidan su cita (inasistencias cercanas al 20 %) y llamadas perdidas.

## Solución

Una aplicación web donde:

| Rol | Puede |
|---|---|
| Cliente | Crear su cuenta, registrar mascotas, ver turnos libres, reservar, cancelar o reprogramar citas y ver sus notificaciones |
| Veterinario | Consultar su agenda del día |
| Administrador | Configurar los horarios de cada veterinario y ver todas las citas |

## Cómo usarla

Abrir la versión publicada en GitHub Pages o ejecutarla en local:

```bash
npm test        # pruebas unitarias (17 casos)
npm start       # servidor local en http://localhost:3000
```

También se puede abrir con cualquier servidor estático apuntando a la carpeta `src/` (por ejemplo, la extensión *Live Server* de VS Code).

**Cuentas de prueba**

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@vetcita.ec | admin123 |
| Veterinaria | paula@vetcita.ec | vet12345 |
| Veterinario | marco@vetcita.ec | vet12345 |

Los clientes se crean desde la pantalla de registro. Los datos se guardan en el navegador (`localStorage`) y los correos se simulan en la sección *Notificaciones*.

## Estructura

```
vetcita/
├── src/
│   ├── index.html      # interfaz
│   ├── styles.css      # estilos
│   ├── app.js          # vistas y eventos
│   └── core.js         # lógica de negocio (probada)
├── tests/
│   └── core.test.js    # pruebas unitarias (node:test)
├── docs/               # artefactos Scrum y documentación SDLC
└── .github/
    ├── workflows/      # CI (pruebas) y CD (GitHub Pages)
    └── ISSUE_TEMPLATE/ # plantillas de historia y de error
```

## Documentación del proyecto

| Fase del SDLC | Documento |
|---|---|
| Análisis de requerimientos | [docs/01-requerimientos.md](docs/01-requerimientos.md) |
| Diseño | [docs/02-diseno.md](docs/02-diseno.md) |
| Planificación Scrum y Sprints | [docs/03-sprints.md](docs/03-sprints.md) |
| Pruebas | [docs/04-pruebas.md](docs/04-pruebas.md) |
| Despliegue y mantenimiento | [docs/05-despliegue-mantenimiento.md](docs/05-despliegue-mantenimiento.md) |

## Flujo de trabajo con Git

- `main`: versión estable y publicada.
- `develop`: integración del Sprint en curso.
- `feature/HUxx-…`: una rama por historia de usuario, integrada a `develop` con *pull request*.
- Cada Sprint termina con una etiqueta (`v0.1.0`, `v1.0.0`).

Mensajes de commit con el formato `tipo(HUxx): descripción` (`feat`, `fix`, `test`, `docs`, `ci`, `chore`).

## Licencia

MIT
