# Lo del Tincho · Sistema de pedidos

## Objetivo
Web para una casa de comidas rápidas: cargar el menú, tomar pedidos y ver resúmenes
por día y por fin de semana. Uso desde computadora. Datos en localStorage del navegador
(con exportar/importar backup en JSON y exportar CSV más adelante).

## Stack
HTML + CSS + JavaScript puro. Sin librerías. Sin backend.

## Identidad visual
- Logo: capibara con sombrero de pescador celeste y anteojos, fondo naranja (img/logo.png)
- Estilo: fast food contundente (referencia McDonald's) pero con personalidad propia
  a partir de la mascota. Botones grandes, mucho contraste, esquinas redondeadas.

### Paleta (revisar con el cuentagotas de DevTools los valores marcados con ~)
- Naranja Tincho: #ff9a02   (principal, fondos de color, botones de acción)
- Celeste sombrero: ~#6fc1d3 (acento secundario, estados, detalles)
- Marrón capibara: ~#c48b55  (detalles, bordes suaves)
- Negro: #111111             (texto y contornos, como en el logo)
- Blanco: #ffffff            (superficies de trabajo)

### Tipografías (Google Fonts)
- Títulos: Anton (pesada y condensada, parecida a la del logo)
- Texto y precios: Barlow

### Idea de layout (escritorio)
- Cabecera naranja con logo y navegación.
- Pedidos en 2 columnas: grilla de productos grandes a la izquierda,
  "ticket" del pedido actual a la derecha (elemento distintivo del diseño).

## Modelo de datos
Producto: { id, nombre, precio, categoria, activo }
Pedido:   { id, fechaHora, tipo, pago, cliente, nota, total,
            items: [ { productoId, nombre, precio, cantidad } ] }
(Cada ítem copia nombre y precio al momento de la venta.)

## Estructura
index.html · css/styles.css · js/main.js · img/logo.png

## Estado
- [x] Hito 0: entorno
- [x] Hito 1: esqueleto HTML
- [ ] Hito 2: estilos
- [ ] Hito 3: JS del menú
- [ ] Hito 4: JS de pedidos
- [ ] Hito 5: resúmenes
- [ ] Hito 6: backup, CSV y publicación

direccion: https://rodrigo-martinez06.github.io/lo-del-tincho/
