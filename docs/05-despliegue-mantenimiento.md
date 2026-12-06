# 5. Despliegue y mantenimiento

## Despliegue continuo

Cada integración en `main` ejecuta `.github/workflows/deploy.yml`:

1. Corre las pruebas unitarias.
2. Si pasan, publica la carpeta `src/` en GitHub Pages.

**Activar GitHub Pages (una sola vez):** *Settings → Pages → Build and deployment → Source: GitHub Actions*.

La aplicación queda disponible en `https://<usuario>.github.io/vetcita/`.

## Versiones

| Versión | Sprint | Contenido |
|---|---|---|
| v0.1.0 | S1 | Registro, inicio de sesión, mascotas, horarios y disponibilidad |
| v1.0.0 | S2 | Reservas, cancelación, reprogramación, notificaciones y agenda |

## Mantenimiento

| Tipo | Cómo se gestiona en el proyecto |
|---|---|
| Correctivo | Se abre un *issue* con la plantilla **Reporte de error**, se corrige en una rama `fix/…` y se publica una versión de parche (v1.0.x) |
| Adaptativo | Cambios por nuevos requisitos (por ejemplo, migrar `localStorage` a una base de datos en la nube) entran como historias al Product Backlog |
| Perfectivo | Mejoras pedidas en la Sprint Review (recordatorios HU07, reportes HU11) |
| Preventivo | CI en cada cambio, revisión de *pull requests* y actualización de dependencias de GitHub Actions |

## Próximos pasos (Backlog)

- HU07 Recordatorios 24 h antes.
- HU10 Historial clínico básico.
- Persistencia en la nube y autenticación real.
- Pruebas automáticas de interfaz (E2E).
