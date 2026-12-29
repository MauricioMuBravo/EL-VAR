# Mesa VAR amateur

App web para revisar jugadas de futbol amateur: varias cámaras, cuadro por cuadro,
fuera de juego y acta de revisiones. Funciona en computadora, tableta y celular,
se instala como app y abre sin internet.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Estructura de la página |
| `estilos.css` | Apariencia; al final están los diseños de celular y tableta |
| `mesa.js` | Comportamiento: video, marcas, medición y acta |
| `manifest.webmanifest` | Nombre, colores e íconos de la app instalada |
| `sw.js` | Guarda la app para usarla sin internet |
| `iconos/` | Íconos de la app |
| `tests/` | Pruebas de Playwright |

## Probar en tu computadora

```
npm install
npx playwright install chromium
npm test              # corre las pruebas
npm run test:ui       # ventana de Playwright
npm run servidor      # abre la app en http://localhost:8000
```

Con doble clic en `index.html` también abre, pero sin modo sin conexión ni instalación:
eso solo funciona desde `http://localhost` o desde internet con `https`.

## Publicar gratis en GitHub Pages

1. Crea una cuenta en https://github.com.
2. Arriba a la derecha: **+ → New repository**. Nombre: `mesa-var`. Déjalo **Public** y crea el repositorio.
3. En el repositorio: **Add file → Upload files**. Arrastra todo el contenido de esta carpeta
   **excepto** `node_modules`, `test-results` y `playwright-report`. Luego **Commit changes**.
4. Ve a **Settings → Pages**. En *Source* elige **Deploy from a branch**, rama **main**, carpeta **/ (root)**, y **Save**.
5. Espera uno o dos minutos. Tu app queda en `https://TU-USUARIO.github.io/mesa-var/`.

El código queda público; los videos no, porque nunca salen del dispositivo de quien usa la app.

## Instalarla

- **iPhone o iPad:** abre el link en Safari → botón Compartir → **Agregar a inicio**.
- **Android:** abre el link en Chrome → menú ⋮ → **Instalar app**.
- **Computadora:** en Chrome o Edge, el ícono de instalar al final de la barra de direcciones.

## Publicar cambios

1. Cambia lo que necesites y corre `npm test`.
2. En `sw.js`, sube la versión: `mesa-var-v1` → `mesa-var-v2`. Si no lo haces, quienes ya la instalaron seguirán viendo la versión vieja.
3. Sube los archivos cambiados a GitHub igual que en el paso 3.

## Pendientes conocidos

- El acta acepta minutos fuera de 0 a 130 (la prueba "no acepta el minuto 500" falla a propósito).
- El avance cuadro por cuadro usa los cuadros por segundo que eliges, no los reales del video.
- La medición no está validada en cancha: haz la prueba de los conos antes de confiar en ella.
