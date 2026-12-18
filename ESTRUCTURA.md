# Mi Banca: estructura

| Archivo | Para qué sirve |
|---|---|
| `core.js` | Núcleo sin pantalla: datos, cálculos, validación, almacenamiento, cortes semanales y CSV. |
| `ui.js` | Pantallas, hojas, formularios, ajustes y eventos. Usa el núcleo. |
| `motion.js` | Animaciones, gestos, háptica y actualización en segundo plano. |
| `i18n.js` | Idioma inglés. |
| `style.css` | Estilos. |
| `sw.js` | Funcionamiento sin conexión (sube el número de versión al cambiar archivos). |
| `tests.js` | Pruebas del núcleo: `node tests.js` (opcional, no se usa en la app). |

Orden de carga (index.html): core, ui, motion, i18n.
Puntos de enganche oficiales: `MiBanca.alert`, `MiBanca.confirm`, `MiBanca.onChange` y `MiBanca.afterRender`.
