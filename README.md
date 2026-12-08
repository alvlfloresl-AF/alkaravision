# Alkaravision

Sitio web de Alkaravision (internet y televisión por cable) – Grupo D.

**Stack:** Vite (MPA) · Handlebars (parciales Header/Footer) · LESS · JavaScript ES Modules.

## Desarrollo
```bash
npm install
npm run dev      # servidor local
npm run build    # genera /dist
```

## Despliegue
Cada push a `main` ejecuta `.github/workflows/deploy.yml` y publica `dist/` en GitHub Pages.
En el repositorio: **Settings → Pages → Source: GitHub Actions**.

## Estructura
- `*.html` páginas · `src/components` parciales · `src/less` estilos · `src/js` lógica (menú, login, contacto)

## Roles y accesos (demostración sin backend)
Los datos se guardan en `localStorage` del navegador y las contraseñas con hash SHA-256.

| Rol | Acceso | Qué puede hacer |
|---|---|---|
| Cliente | Se registra en `registro.html` | Ver su plan, estado y pago; enviar solicitudes de ayuda |
| Empleado | Usuario `AlessAgur` / `Admin123!` (por defecto) | Ver y atender solicitudes de ayuda (sin acceso a pagos ni clientes) |
| Administrador | Usuario `admin` / `Admin2026!` | Clientes activos, pagos, solicitudes y crear/eliminar empleados |

Las cuentas por defecto se definen en `src/js/auth.js` (`CUENTAS_POR_DEFECTO`).
En el panel de administración, el botón "Cargar datos de ejemplo" agrega clientes de prueba.

## Checklist de entrega
- [ ] Repositorio en GitHub (público) → enlace
- [ ] GitHub Pages con Source = GitHub Actions (workflow `.github/workflows/deploy.yml`) → enlace
- [ ] Video explicativo en YouTube/Vimeo (público o no listado) → enlace
