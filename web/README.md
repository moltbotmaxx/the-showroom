# The Showroom

Sitio estatico de acceso privado para The Showroom, construido con Next.js y preparado para GitHub Pages.

## Desarrollo local

```bash
npm install
npm run dev
```

El sitio queda disponible en `http://localhost:3000`.

## Build

```bash
npm run build
```

La configuracion exporta paginas estaticas a `out/` para publicarlas con GitHub Pages.

## Firebase

La app usa Firebase Auth y Firestore desde el cliente. La configuracion incluida corresponde a claves publicas del proyecto web.

## Publicacion

El workflow `.github/workflows/deploy-gh-pages.yml` compila el sitio y lo publica con GitHub Pages en cada push a `main`.
