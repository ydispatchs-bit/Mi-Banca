# Mi Banca 2.0 — refinamiento Apple

Esta versión conserva la estructura, las funciones, los cálculos y el formato de datos de la versión recibida.

## Cambios
- Refinamiento de superficies, bordes y sombras para una apariencia más cercana a las interfaces de Apple.
- Efecto Liquid Glass selectivo en navegación, ajustes y hoja modal, con alternativa sólida si el navegador no admite desenfoque.
- Respuesta táctil más rápida y coherente en botones, filtros y tarjetas.
- Animaciones de entrada más suaves al cambiar de sección y filtrar apuestas.
- Mejor comportamiento de desplazamiento en Safari móvil y respeto por `prefers-reduced-motion`.
- Actualización de caché del Service Worker a `mi-banca-v10` para que los archivos nuevos puedan instalarse.

## Compatibilidad y datos
- No se cambió `app.js`: se mantienen la lógica de apuestas, cálculos y almacenamiento.
- No se cambió el esquema JSON ni la clave `localStorage`.
- Antes de publicar la actualización, exporta una copia JSON desde Ajustes > Datos como precaución.
- Después de subir los archivos, abre la app desde Safari con conexión. Si sigue apareciendo la versión anterior, cierra la app instalada, abre Safari y recarga dos veces.
