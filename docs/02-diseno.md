# 2. Diseño

## Arquitectura

Aplicación web de una sola página (SPA) sin dependencias externas, separada en dos capas para poder probar la lógica sin la interfaz.

```mermaid
flowchart LR
  U[Usuario] --> UI[index.html + app.js<br/>Vistas y eventos]
  UI --> C[core.js<br/>Reglas de negocio]
  UI --> LS[(localStorage<br/>Persistencia)]
  T[tests/core.test.js] --> C
  GH[GitHub Actions] --> T
  GH --> P[GitHub Pages]
```

| Capa | Archivo | Responsabilidad |
|---|---|---|
| Presentación | `src/index.html`, `src/styles.css`, `src/app.js` | Pantallas por rol, formularios, mensajes |
| Negocio | `src/core.js` | Validaciones, turnos, reservas, bloqueo de cuenta, notificaciones |
| Datos | `localStorage` | Guarda el estado como JSON en el navegador |

## Modelo de datos

```mermaid
erDiagram
  USUARIO ||--o{ MASCOTA : "es dueño de"
  USUARIO ||--o{ CITA : "reserva (cliente)"
  USUARIO ||--o{ CITA : "atiende (vet)"
  USUARIO ||--o| HORARIO : "tiene (vet)"
  MASCOTA ||--o{ CITA : "asiste a"
  USUARIO { string id string nombre string email string clave string rol int intentos }
  MASCOTA { string id string duenoId string nombre string especie string raza date nacimiento }
  HORARIO { string vetId list dias time inicio time fin int duracion }
  CITA { string id string clienteId string mascotaId string vetId date fecha time hora string motivo string estado }
```

## Flujo principal: reservar una cita

```mermaid
sequenceDiagram
  actor Cliente
  participant UI as app.js
  participant Core as core.js
  Cliente->>UI: Elige mascota, veterinario y fecha
  UI->>Core: turnosDisponibles(vet, fecha)
  Core-->>UI: Turnos libres
  Cliente->>UI: Selecciona turno y confirma
  UI->>Core: reservarCita(datos)
  Core->>Core: Valida dueño y turno libre
  Core-->>UI: Cita creada + notificación
  UI-->>Cliente: "Cita reservada"
```

## Pantallas

| Rol | Pantallas |
|---|---|
| Público | Iniciar sesión · Crear cuenta |
| Cliente | Mis mascotas · Reservar cita · Mis citas · Notificaciones |
| Veterinario | Mi agenda |
| Administrador | Horarios · Todas las citas |

## Decisiones de diseño

- **Sin frameworks:** HTML, CSS y JavaScript nativo para que el proyecto sea fácil de revisar y desplegar.
- **Lógica separada de la interfaz:** permite pruebas unitarias con `node:test` sin navegador.
- **localStorage:** suficiente para la simulación; en una versión real se reemplaza por una base de datos en la nube (por ejemplo Firebase) sin cambiar `core.js`.
- **Correos simulados:** las notificaciones se guardan y se muestran en la aplicación.
