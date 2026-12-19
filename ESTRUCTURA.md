# Mi Banca: estructura

| Archivo | Para qué sirve |
|---|---|
| `core.js` | Núcleo sin pantalla: datos, cálculos, validación, almacenamiento, cortes semanales y CSV. |
| `catalog.js` | Equipos (NBA, NFL, NHL, MLB y clubes grandes de fútbol), alias, ligas y mercados de Player Props. Sin red. |
| `media.js` | Fotos de jugadores en IndexedDB. |
| `ui.js` | Pantallas, hojas, formularios, ajustes y eventos. Usa el núcleo. |
| `motion.js` | Animaciones, gestos, háptica y actualización en segundo plano. |
| `i18n.js` | Idioma inglés. |
| `style.css` | Estilos. |
| `sw.js` | Funcionamiento sin conexión (sube el número de versión al cambiar archivos). |
| `tests.js` | Pruebas del núcleo: `node tests.js` (opcional, no se usa en la app). |

Orden de carga (index.html): core, catalog, media, ui, motion, i18n.
Puntos de enganche oficiales: `MiBanca.alert`, `MiBanca.confirm`, `MiBanca.onChange` y `MiBanca.afterRender`.
