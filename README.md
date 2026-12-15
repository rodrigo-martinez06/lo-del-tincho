# Lo del Tincho · Sistema de pedidos

Aplicación web para la gestión diaria de una casa de comidas rápidas: administración del menú, toma de pedidos con ticket en vivo, seguimiento de pedidos pendientes, resúmenes de ventas y copias de seguridad locales.

🌐 **Demo en línea:** https://rodrigo-martinez06.github.io/lo-del-tincho/

## Funcionalidades

- **Nuevo pedido:** grilla de productos disponibles para armar el pedido con ticket en tiempo real, cálculo automático de total, nombre de cliente, tipo de entrega (`Mostrador`, `Retiro`, `Delivery`), medio de pago (`Efectivo`, `Transferencia`) y notas.
- **Pedidos pendientes:** listado de pedidos en preparación con tiempo transcurrido desde su ingreso y alerta visual cuando superan los 30 minutos de demora.
- **Menú:** alta, edición, activación/desactivación y eliminación de productos organizados por categoría (`Sándwiches`, `Minutas`, `Empanadas`, `Bebidas`, `Postres` o categorías personalizadas).
- **Resúmenes:** consulta de ventas por día, fin de semana o rango de fechas, incluyendo total vendido, cantidad de pedidos, ticket promedio, productos más vendidos, totales por medio de pago y por día. Incluye herramientas para cargar y borrar datos de prueba.
- **Datos y respaldos:** descarga y restauración de copias de seguridad en formato `.json` y exportación de pedidos a `.csv` (para abrir en Excel) por período o historial completo.

## Tecnologías

- **HTML5, CSS3 y JavaScript puro (Vanilla JS):** sin frameworks, sin dependencias externas y sin backend.
- **Persistencia:** almacenamiento local en el navegador mediante `localStorage` (`tincho_productos`, `tincho_pedidos`, `tincho_pendientes`, `tincho_ultimo_backup`).
- **Tipografías:** [Anton](https://fonts.google.com/specimen/Anton) y [Barlow](https://fonts.google.com/specimen/Barlow) desde Google Fonts.

## Estructura del proyecto

```text
lo-del-tincho/
├── index.html          # Estructura principal de la aplicación
├── CONTEXTO.md         # Notas de diseño, paleta y modelo de datos
├── css/
│   └── styles.css      # Estilos e identidad visual
├── img/
│   └── logo.png        # Logo de Lo del Tincho
└── js/
    ├── main.js         # Módulo de menú (CRUD de productos)
    ├── pedidos.js      # Toma de pedidos y manejo del carrito/ticket
    ├── pendientes.js   # Gestión de pedidos pendientes y demoras
    ├── resumenes.js    # Cálculo de métricas, filtros por fecha y datos de prueba
    └── backup.js       # Exportación/importación JSON y exportación CSV
```

## Cómo ejecutarlo localmente

No requiere instalación ni pasos de compilación:

1. Cloná o descargá el repositorio.
2. Abrí `index.html` directamente en tu navegador, o levantá un servidor estático local desde la carpeta del proyecto:
   ```bash
   python3 -m http.server 8000
   ```
   y visitá `http://localhost:8000`.
