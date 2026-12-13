// =========================================================
// LO DEL TINCHO · Módulo PENDIENTES
// Usa de otros archivos: pendientes, pedidos, guardarPendientes(), guardarPedidos(),
// diaLocal(), formatoPesos(), crearBoton() (main.js), NOMBRE_PAGO (resumenes.js)
// =========================================================

const contenedorPendientes = document.getElementById("lista-pendientes");
const enlaceNavPendientes = document.getElementById("nav-pendientes");

const TEXTO_TIPO = { mostrador: "Mostrador", retiro: "Retiro", delivery: "Delivery" };
const MINUTOS_DEMORA = 30;   // a partir de acá la tarjeta se marca en rojo

// ---------- 1) TIEMPO TRANSCURRIDO ----------
function minutosDesde(iso) {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 60000);   // 60000 ms = 1 minuto
}

function textoTranscurrido(minutos) {
  if (minutos < 1) return "recién ingresado";
  if (minutos < 60) return "hace " + minutos + " min";
  return "hace " + Math.floor(minutos / 60) + " h " + (minutos % 60) + " min";
}

// ---------- 2) DIBUJAR LAS TARJETAS ----------
function crearTexto(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  el.textContent = texto;
  return el;
}

function crearTarjetaPendiente(pedido) {
  const minutos = minutosDesde(pedido.fechaHora);

  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta-pendiente";
  if (minutos >= MINUTOS_DEMORA) tarjeta.classList.add("demorado");

  // Cabecera: número y tiempo
  const cabecera = document.createElement("div");   // (no <header>: ese tag ya tiene estilos de la cabecera principal)
  cabecera.className = "pend-cabecera";
  cabecera.append(
    crearTexto("span", "pend-numero", "N° " + pedido.numero),
    crearTexto("span", "pend-tiempo", textoTranscurrido(minutos))
  );

  // Etiquetas: tipo y medio de pago
  const etiquetas = document.createElement("div");
  etiquetas.className = "pend-etiquetas";
  etiquetas.append(
    crearTexto("span", "etiqueta", TEXTO_TIPO[pedido.tipo] || pedido.tipo),
    crearTexto("span", "etiqueta", NOMBRE_PAGO[pedido.pago] || pedido.pago)
  );

  // Productos
  const items = document.createElement("ul");
  items.className = "pend-items";
  for (const item of pedido.items) {
    items.append(crearTexto("li", "", item.cantidad + " × " + item.nombre));
  }

  tarjeta.append(cabecera, etiquetas);
  if (pedido.cliente) tarjeta.append(crearTexto("p", "pend-cliente", "Cliente: " + pedido.cliente));
  tarjeta.append(items);
  if (pedido.nota) tarjeta.append(crearTexto("p", "pend-nota", "Nota: " + pedido.nota));
  tarjeta.append(crearTexto("p", "pend-total", "Total: " + formatoPesos(pedido.total)));

  // Botones
  tarjeta.append(
    crearBoton("Pedido entregado", "btn-entregar", function () { entregarPedido(pedido.id); }),
    crearBoton("Cancelar pedido", "btn-peligro", function () { cancelarPedido(pedido.id); })
  );

  return tarjeta;
}

function dibujarPendientes() {
  contenedorPendientes.innerHTML = "";

  // Cantidad en el menú de navegación: "Pendientes (3)"
  enlaceNavPendientes.textContent = pendientes.length > 0
    ? "Pendientes (" + pendientes.length + ")"
    : "Pendientes";

  if (pendientes.length === 0) {
    contenedorPendientes.append(crearTexto("p", "sin-pendientes", "No hay pedidos pendientes. ¡Todo entregado!"));
    return;
  }

  // Los más viejos primero: son los que hay que entregar antes
  const ordenados = [...pendientes].sort(function (a, b) { return a.fechaHora.localeCompare(b.fechaHora); });
  for (const pedido of ordenados) {
    contenedorPendientes.append(crearTarjetaPendiente(pedido));
  }
}

// ---------- 3) ACCIONES ----------
function entregarPedido(id) {
  const pedido = pendientes.find(function (p) { return p.id === id; });
  if (!pedido) return;

  if (!confirm("¿Marcar el pedido n° " + pedido.numero + " (" + formatoPesos(pedido.total) + ") como entregado?")) return;

  const ahora = new Date();
  // Copiamos el pedido y le agregamos los datos de la entrega. La venta se anota en el día de ENTREGA.
  const entregado = { ...pedido, dia: diaLocal(ahora), entregadoEn: ahora.toISOString() };

  pedidos.push(entregado);
  pendientes = pendientes.filter(function (p) { return p.id !== id; });

  guardarPedidos();      // primero la venta; si algo fallara en el medio, mejor repetido que perdido
  guardarPendientes();
}

function cancelarPedido(id) {
  const pedido = pendientes.find(function (p) { return p.id === id; });
  if (!pedido) return;

  if (!confirm("¿Cancelar el pedido n° " + pedido.numero + "? No se va a registrar como venta.")) return;

  pendientes = pendientes.filter(function (p) { return p.id !== id; });
  guardarPendientes();
}

// ---------- 4) EVENTOS Y ARRANQUE ----------
document.addEventListener("pendientes-cambiados", dibujarPendientes);

// Cada minuto se redibuja para actualizar los "hace X min"
setInterval(dibujarPendientes, 60000);

dibujarPendientes();