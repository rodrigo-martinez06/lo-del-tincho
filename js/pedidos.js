// =========================================================
// LO DEL TINCHO · Módulo PEDIDOS (versión con pendientes)
// Usa el array `productos` que está definido en main.js
// =========================================================

// ---------- 1) DATOS ----------
const CLAVE_PEDIDOS = "tincho_pedidos";       // pedidos ENTREGADOS (son las ventas)
const CLAVE_PENDIENTES = "tincho_pendientes"; // pedidos tomados que todavía no se entregaron

let pedidos = cargarLista(CLAVE_PEDIDOS);
let pendientes = cargarLista(CLAVE_PENDIENTES);
let carrito = [];   // el pedido que se está armando ahora: [{productoId, nombre, precio, cantidad}]

// Una sola función sirve para leer cualquier lista guardada
function cargarLista(clave) {
  try {
    const texto = localStorage.getItem(clave);
    return texto ? JSON.parse(texto) : [];
  } catch (error) {
    console.error("No se pudo leer '" + clave + "':", error);
    return [];
  }
}

function guardarPedidos() {
  localStorage.setItem(CLAVE_PEDIDOS, JSON.stringify(pedidos));
  document.dispatchEvent(new Event("pedidos-cambiados"));
}

function guardarPendientes() {
  localStorage.setItem(CLAVE_PENDIENTES, JSON.stringify(pendientes));
  document.dispatchEvent(new Event("pendientes-cambiados"));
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

// Devuelve la fecha LOCAL como "2026-12-12" (toISOString daría la fecha en UTC, que en
// Argentina cambia de día a las 21:00).
function diaLocal(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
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
  boton.setAttribute("aria-label", etiqueta);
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

// ---------- 6) CONFIRMAR EL PEDIDO (ahora va a PENDIENTES) ----------
formPedido.addEventListener("submit", function (evento) {
  evento.preventDefault();

  if (carrito.length === 0) {
    mostrarMensaje("Agregá al menos un producto al pedido.", true);
    return;
  }

  const ahora = new Date();
  const hoy = diaLocal(ahora);

  // Número del pedido = el más alto del día + 1, mirando pendientes Y entregados.
  // (Con "cantidad + 1" se podían repetir números al cancelar un pedido.)
  // Los pedidos viejos no tienen diaToma, por eso usamos (diaToma || dia).
  const numerosDeHoy = pendientes
    .filter(function (p) { return p.diaToma === hoy; })
    .concat(pedidos.filter(function (p) { return (p.diaToma || p.dia) === hoy; }))
    .map(function (p) { return p.numero; });
  const numero = Math.max(0, ...numerosDeHoy) + 1;

  const pedido = {
    id: Date.now(),
    numero: numero,
    fechaHora: ahora.toISOString(),     // cuándo se TOMÓ el pedido
    diaToma: hoy,
    cliente: formPedido.elements.cliente.value.trim(),
    tipo: formPedido.elements.tipo.value,
    pago: formPedido.elements.pago.value,
    nota: formPedido.elements.nota.value.trim(),
    items: carrito.map(function (i) { return { ...i }; }),
    total: calcularTotal(carrito)
    // "dia" y "entregadoEn" se agregan recién al marcarlo como entregado (pendientes.js)
  };

  pendientes.push(pedido);
  guardarPendientes();

  carrito = [];
  formPedido.reset();
  dibujarTicket();
  mostrarMensaje("Pedido n° " + pedido.numero + " enviado a Pendientes ✔ (" + formatoPesos(pedido.total) + ")", false);
});

// ---------- 7) ARRANQUE ----------
document.addEventListener("menu-cambiado", dibujarProductosDisponibles);

dibujarProductosDisponibles();
dibujarTicket();
console.log("Lo del Tincho: " + pedidos.length + " entregados, " + pendientes.length + " pendientes ✔");