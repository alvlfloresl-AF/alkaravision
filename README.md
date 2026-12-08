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
