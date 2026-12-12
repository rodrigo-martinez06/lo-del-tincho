// =========================================================
// LO DEL TINCHO · Hito 4: módulo PEDIDOS
// Usa el array `productos` que está definido en main.js
// =========================================================

// ---------- 1) DATOS ----------
const CLAVE_PEDIDOS = "tincho_pedidos";

let pedidos = cargarPedidos();   // todos los pedidos confirmados (se guardan)
let carrito = [];                // el pedido en curso: [{productoId, nombre, precio, cantidad}] (no se guarda)

function cargarPedidos() {
  try {
    const texto = localStorage.getItem(CLAVE_PEDIDOS);
    return texto ? JSON.parse(texto) : [];
  } catch (error) {
    console.error("No se pudieron leer los pedidos guardados:", error);
    return [];
  }
}

function guardarPedidos() {
  localStorage.setItem(CLAVE_PEDIDOS, JSON.stringify(pedidos));
  document.dispatchEvent(new Event("pedidos-cambiados"));
}

// ---------- 2) ELEMENTOS DE LA PÁGINA ----------
const contenedorProductos = document.getElementById("productos-disponibles");
const listaItems = document.getElementById("lista-items");
const spanTotal = document.getElementById("total");
const formPedido = document.getElementById("form-pedido");
const mensajePedido = document.getElementById("mensaje-pedido");

// ---------- 3) UTILIDADES ----------
function formatoPesos(numero) {
  return "$" + numero.toLocaleString("es-AR");
}

// Devuelve la fecha LOCAL como "2026-12-12".
// OJO: new Date().toISOString() da la fecha en horario UTC (Greenwich). En Argentina
// (UTC-3), un pedido a las 22:00 ya figuraría como "mañana". Por eso armamos el día a mano.
function diaLocal(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");   // los meses van de 0 a 11
  const dia = String(fecha.getDate()).padStart(2, "0");
  return anio + "-" + mes + "-" + dia;
}

function calcularTotal(items) {
  let total = 0;
  for (const item of items) {
    total += item.precio * item.cantidad;
  }
  return total;
}

// ---------- 4) PRODUCTOS DISPONIBLES (columna izquierda) ----------
function dibujarProductosDisponibles() {
  contenedorProductos.innerHTML = "";

  const activos = productos.filter(function (p) { return p.activo; });
  if (activos.length === 0) {
    const aviso = document.createElement("p");
    aviso.textContent = "No hay productos disponibles. Cargalos en la sección Menú.";
    contenedorProductos.append(aviso);
    return;
  }

  // Agrupar por categoría: { "Sándwiches": [..], "Bebidas": [..] }
  const porCategoria = {};
  for (const p of activos) {
    if (!porCategoria[p.categoria]) porCategoria[p.categoria] = [];
    porCategoria[p.categoria].push(p);
  }

  const categorias = Object.keys(porCategoria).sort(function (a, b) { return a.localeCompare(b); });

  for (const categoria of categorias) {
    const titulo = document.createElement("h3");
    titulo.textContent = categoria;

    const grilla = document.createElement("div");
    grilla.className = "grilla-productos";

    const lista = porCategoria[categoria].sort(function (a, b) { return a.nombre.localeCompare(b.nombre); });
    for (const p of lista) {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "producto";

      const nombre = document.createElement("span");
      nombre.textContent = p.nombre;
      const precio = document.createElement("span");
      precio.className = "precio";
      precio.textContent = formatoPesos(p.precio);

      boton.append(nombre, precio);
      boton.addEventListener("click", function () { agregarAlCarrito(p); });
      grilla.append(boton);
    }
    contenedorProductos.append(titulo, grilla);
  }
}

// ---------- 5) CARRITO (columna derecha) ----------
function agregarAlCarrito(producto) {
  const existente = carrito.find(function (i) { return i.productoId === producto.id; });
  if (existente) {
    existente.cantidad++;
  } else {
    // Copiamos nombre y precio AHORA: si mañana cambia el precio, este pedido no se altera
    carrito.push({
      productoId: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: 1
    });
  }
  mensajePedido.textContent = "";
  dibujarTicket();
}

function cambiarCantidad(productoId, cambio) {
  const item = carrito.find(function (i) { return i.productoId === productoId; });
  if (!item) return;
  item.cantidad += cambio;
  if (item.cantidad <= 0) {
    carrito = carrito.filter(function (i) { return i.productoId !== productoId; });
  }
  dibujarTicket();
}

function crearBotonCantidad(texto, etiqueta, alHacerClic) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "btn-cant";
  boton.textContent = texto;
  boton.setAttribute("aria-label", etiqueta);   // para lectores de pantalla
  boton.addEventListener("click", alHacerClic);
  return boton;
}

function dibujarTicket() {
  listaItems.innerHTML = "";

  if (carrito.length === 0) {
    const vacio = document.createElement("li");
    vacio.className = "ticket-vacio";
    vacio.textContent = "Tocá un producto para agregarlo.";
    listaItems.append(vacio);
  }

  for (const item of carrito) {
    const fila = document.createElement("li");

    const nombre = document.createElement("span");
    nombre.className = "item-nombre";
    nombre.textContent = item.nombre;

    const cantidad = document.createElement("span");
    cantidad.textContent = item.cantidad;

    const controles = document.createElement("div");
    controles.className = "item-controles";
    controles.append(
      crearBotonCantidad("−", "Quitar uno de " + item.nombre, function () { cambiarCantidad(item.productoId, -1); }),
      cantidad,
      crearBotonCantidad("+", "Agregar uno de " + item.nombre, function () { cambiarCantidad(item.productoId, 1); })
    );

    const subtotal = document.createElement("span");
    subtotal.className = "item-subtotal";
    subtotal.textContent = formatoPesos(item.precio * item.cantidad);

    fila.append(nombre, controles, subtotal);
    listaItems.append(fila);
  }

  spanTotal.textContent = calcularTotal(carrito).toLocaleString("es-AR");
}

function mostrarMensaje(texto, esError) {
  mensajePedido.textContent = texto;
  mensajePedido.className = esError ? "error" : "ok";
}

// ---------- 6) CONFIRMAR EL PEDIDO ----------
formPedido.addEventListener("submit", function (evento) {
  evento.preventDefault();

  if (carrito.length === 0) {
    mostrarMensaje("Agregá al menos un producto al pedido.", true);
    return;
  }

  const ahora = new Date();
  const hoy = diaLocal(ahora);
  const pedidosDeHoy = pedidos.filter(function (p) { return p.dia === hoy; });

  const pedido = {
    id: Date.now(),
    numero: pedidosDeHoy.length + 1,              // n° de pedido dentro del día
    fechaHora: ahora.toISOString(),               // momento exacto
    dia: hoy,                                     // "2026-12-12": facilita los resúmenes
    cliente: formPedido.elements.cliente.value.trim(),   // se accede por el atributo name del campo
    tipo: formPedido.elements.tipo.value,
    pago: formPedido.elements.pago.value,
    nota: formPedido.elements.nota.value.trim(),
    items: carrito.map(function (i) { return { ...i }; }),   // copia de cada ítem
    total: calcularTotal(carrito)
  };

  pedidos.push(pedido);
  guardarPedidos();

  carrito = [];
  formPedido.reset();
  dibujarTicket();
  mostrarMensaje("Pedido n° " + pedido.numero + " guardado ✔ (" + formatoPesos(pedido.total) + ")", false);
});

// ---------- 7) ARRANQUE ----------
// main.js avisa con el evento "menu-cambiado" cada vez que el menú se modifica
document.addEventListener("menu-cambiado", dibujarProductosDisponibles);

dibujarProductosDisponibles();
dibujarTicket();
console.log("Lo del Tincho: " + pedidos.length + " pedidos guardados ✔");