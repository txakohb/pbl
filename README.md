# PBL

Prototipo en React + Ant Design 6 de las dos vistas de PBL en PCT, a partir de un diseño de Figma (kit Ant Design 6.3):

- **PBL** (principal): cabecera con buscador y menú, chips de filtro, tabla de enlaces con ordenación, copiado del enlace y paginación.
- **PBL - Detalle**: migas, URL copiable, acciones (parámetros de URL, código QR), dos bloques de detalle y tabla de operaciones vinculadas.

Demo: <https://txakohb.github.io/pbl/>

## Datos

Todo es maqueta con **datos de ejemplo** generados de forma determinista (`src/data/sampleData.ts`): 85 enlaces y 8 operaciones por enlace. No hay backend.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173/pbl/
npm run build    # typecheck + build de produccion en dist/
```

Requisitos: Node 22+ (en CI usa la LTS), React 19 y Ant Design 6.

## Despliegue

Cada push a `main` compila y publica en GitHub Pages mediante `.github/workflows/deploy.yml` (plantilla oficial de Vite). El `base` de Vite es `/pbl/` porque es un site de proyecto.

## Estructura

```
src/
  components/   cabecera, barra de filtros, marca Apple Pay
  data/         modelo de datos y datos de ejemplo
  lib/          formato de fechas/importes y portapapeles
  pages/        LinksPage (principal) y LinkDetailPage (detalle)
```

## Diferencias conocidas respecto al diseño

- Tipografía: el kit usa SF Pro Text; en web se usa la pila del sistema (San Francisco en macOS, Segoe UI en Windows).
- Los filtros (chips) son visuales; no filtran porque no hay backend.
- El logo de PCT y la marca Apple Pay se dibujan en SVG aproximado, a la espera de los assets oficiales.
- Los campos de los dos bloques «Detalle» del diseño son marcadores («Label: Value»); aquí llevan etiquetas y valores de ejemplo.
- La navegación usa `HashRouter` para funcionar en GitHub Pages sin reglas de servidor.
