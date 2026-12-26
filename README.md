# HnWiki, la página

Enciclopedia escrita por estudiantes. Esta es la parte que ve la gente. Los datos los entrega la API
[Wiki_UnitecH](https://github.com/PaulBastidasCas/Wiki_UnitecH).

Hecha con React 19, React Router 7, Vite 8 y axios.

## Usarla en tu computadora

Necesitas Node 22 y la API funcionando en `http://localhost:8080`.

```bash
npm install
npm run dev
```

Se abre en http://localhost:5173. Si la API está en otra dirección, copia `.env.example` como `.env` y
cámbiala ahí. La API también debe conocer la dirección de esta página, en `CORS_ALLOWED_ORIGINS`.

## Antes de subir cambios

```bash
npm run lint
npm test
npm run build
```

GitHub hace lo mismo con cada subida a `main`.

## Publicarla en Render o Vercel

- `VITE_API_URL` es obligatoria: la dirección pública de la API terminada en `/api`. Vite la copia dentro
  de la página al construirla, así que después de cambiarla hay que volver a desplegar.
- En la API, `APP_FRONTEND_URL` debe ser la dirección de esta página, sin barra al final. De ahí salen el permiso
  de CORS y los enlaces de los correos.
- En Render hace falta una regla de tipo Rewrite de `/*` a `/index.html`, para que al recargar un artículo no
  aparezca un 404. En Vercel ya la trae `vercel.json`.

## Dónde está cada cosa

- `src/lib`: todo lo que no dibuja. Llamadas a la API, sesión, fechas, validaciones y el árbol de secciones.
- `src/context`: quién inició sesión, los avisos y las confirmaciones.
- `src/components`: piezas que se usan en varias pantallas.
- `src/content/history.js`: la historia de Honduras y de la universidad que aparece en el inicio, con sus fuentes.
- `src/pages`: una por dirección. La lista completa está en `src/router.jsx`.
- `src/styles`: los colores y las letras están al principio de `base.css`. Cambiar uno ahí lo cambia en todo
  el sitio, en modo claro y oscuro.

## Quién puede hacer qué

- Cualquiera lee, busca y descarga artículos en PDF.
- Un editor crea artículos y edita los que firma.
- Un administrador edita todos los artículos y administra las cuentas.

La página solo oculta lo que no corresponde. El permiso de verdad lo decide siempre la API.
