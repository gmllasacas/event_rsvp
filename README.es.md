# Plataforma de Invitaciones Corporativas y Gestión RSVP

**Idiomas / Languages:** [Español](README.es.md) | [English](README.md)

![React](https://img.shields.io/badge/React-19-20232A?style=flat&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-8.1+-777BB4?style=flat&logo=php&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=flat&logo=sqlite&logoColor=white)
![Apache](https://img.shields.io/badge/Apache-HTTP_Server-D22128?style=flat&logo=apache&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat&logo=nodedotjs&logoColor=white)

---

Aplicación web full-stack desarrollada para entregar invitaciones corporativas interactivas, gestionar confirmaciones de asistencia (RSVP) y centralizar el control administrativo del evento en tiempo real.

Combina una experiencia visual en 3D en el frontend con una API REST ligera en PHP sin dependencias externas y base de datos SQLite configurada en modo WAL.

![Vista previa del sobre interactivo 3D](public/event_project.png)

---

## Aspectos Destacados

* **Experiencia Interactiva en 3D:** Sobre interactivo con rotación en 360 grados y apertura con sello usando transformaciones CSS 3D (`preserve-3d`), partículas ambientales, confeti al confirmar y audio de fondo con pausa automática al cambiar de pestaña.
* **Soporte Bilingüe (ES / EN):** Sistema nativo de internacionalización mediante React Context, persistencia en `localStorage` y títulos dinámicos por ruta.
* **Panel de Administración (`/admin`):** Portal protegido por contraseña con métricas en vivo (confirmados, total de pases, rechazos, sugerencias para el DJ), búsqueda y filtros por estado, CRUD de invitados y exportación CSV saneada.
* **Backend PHP Nativo + SQLite WAL:** API REST portable basada en sentencias preparadas PDO, migración automática de esquema y Write-Ahead Logging (`WAL`) para soportar concurrencia de lectura y escritura.
* **Seguridad Aplicada:** Rate limiting por IP en login y verificación de documento, tokens HMAC con ventana temporal, neutralización de inyección de fórmulas en CSV, CORS restringido y bloqueo de archivos sensibles mediante `.htaccess`.
* **Empaquetado Automatizado:** El comando `npm run package` compila el frontend y genera `deploy_evento.zip` excluyendo credenciales `.env` privadas y la base de datos local.

---

## Arquitectura y Stack Tecnológico

```mermaid
flowchart LR
    Client["SPA React 19 + TypeScript"] -->|"HTTP / JSON"| Server["Apache / Proxy Vite"]
    Server -->|"API REST"| API["PHP 8 (Auth HMAC, Rate Limit)"]
    API -->|"PDO + WAL"| DB[("SQLite 3")]
```

| Capa | Tecnologías | Detalles |
|---|---|---|
| **Frontend** | React 19, TypeScript 5.7, Vite 6, Tailwind CSS 3.4 | Lucide React, Canvas Confetti, i18n nativo |
| **Backend** | PHP 8.1+ | Arquitectura REST nativa, sin dependencias |
| **Base de Datos** | SQLite 3 | Sentencias preparadas PDO, modo WAL, seed CSV |
| **Servidor** | Apache (`mod_rewrite`, `mod_headers`) | Laragon, XAMPP, Docker, VPS o cPanel |

---

## Rutas de la Aplicación

| Ruta | Descripción | Acceso |
|---|---|---|
| `/` | Sobre 3D interactivo, verificación de DNI y formulario RSVP | Público |
| `/history` | Historia de la marca y cronograma oficial del evento | Público |
| `/admin` | Métricas en vivo, gestión de invitados, canciones para DJ y CSV | Contraseña Admin |

---

## Inicio Rápido (Demo Local)

### Requisitos
* Node.js 18+ y npm
* PHP 8.1+ (`pdo_sqlite`, `sqlite3`, `mbstring`) ejecutándose bajo Apache/Laragon

### Configuración
1. **Instalar dependencias:**
   ```bash
   npm install
   ```
2. **Configurar variables de entorno:**
   ```bash
   cp api/.env.example api/.env
   ```
   Definir `ADMIN_PASSWORD` y `ADMIN_TOKEN_SALT` dentro de `api/.env`.
3. **Ejecutar el entorno de desarrollo:**
   ```bash
   npm run dev
   ```
   Vite inicia en `http://localhost:5173` y redirige las llamadas `/api` hacia la carpeta del proyecto en Apache local (puedes sobrescribir el destino con `VITE_API_URL`).

### Notas para Pruebas
* **Seed Automático:** En la primera petición a la API, SQLite crea `api/data/database.sqlite` y carga 15 invitados de ejemplo desde `api/data/invitados.csv`.
* **DNI de Prueba:** Puedes usar `10000001` (o cualquiera listado en `api/data/invitados.csv`) para abrir la invitación.
* **Fecha Límite (Deadline):** Se configura en [config/deadline.json](config/deadline.json). Si pruebas el proyecto después de la fecha configurada, actualiza `deadlineIso` a una fecha futura para habilitar el flujo RSVP (de lo contrario se mostrará el aviso de plazo cerrado).

---

## Estructura General

```text
evento/
├── src/                  # SPA en React 19 + TypeScript, escena 3D, locales, clientes API
├── api/                  # API REST en PHP 8 (verify, rsvp, admin, deadline, db) + data/
├── config/               # Configuración compartida de fecha límite (deadline.json)
├── public/               # Reglas rewrite SPA (.htaccess) y recursos estáticos
└── build_deploy.cjs      # Script de empaquetado para producción (deploy_evento.zip)
```

---

## Scripts Disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia servidor Vite (`http://localhost:5173`) con proxy hacia `/api` |
| `npm run build` | Ejecuta validación de tipos (`tsc`) y compila a `dist/` |
| `npm run package` | Compila y genera `deploy_evento.zip` (sin `.env` ni base de datos) |
| `npm run preview` | Previsualiza localmente el build compilado |
