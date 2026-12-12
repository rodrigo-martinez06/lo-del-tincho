// =========================================================
// LO DEL TINCHO · Hito 5: módulo RESÚMENES
// Usa de otros archivos: pedidos, productos, guardarPedidos(), diaLocal(), calcularTotal()
// =========================================================

// ---------- 1) ELEMENTOS DE LA PÁGINA ----------
const formResumen = document.getElementById("form-resumen");
const selectTipoResumen = document.getElementById("res-tipo");
const inputDesde = document.getElementById("res-desde");
const inputHasta = document.getElementById("res-hasta");
const tituloPeriodo = document.getElementById("res-periodo");
const spanResTotal = document.getElementById("res-total");
const spanResCantidad = document.getElementById("res-cantidad");
const spanResPromedio = document.getElementById("res-promedio");
const listaTop = document.getElementById("res-top");
const listaPagos = document.getElementById("res-pagos");
const listaDias = document.getElementById("res-dias");

const NOMBRE_PAGO = {
  efectivo: "Efectivo",
  transferencia: "Transferencia",
  mercadopago: "Mercado Pago",
  tarjeta: "Tarjeta"
};

// ---------- 2) FECHAS ----------
// TRAMPA: new Date("2026-12-12") interpreta el texto como hora UTC, y en Argentina
// mostraría el 11. Por eso armamos la fecha a mano con año, mes y día locales.
function textoADia(texto) {
  const partes = texto.split("-").map(Number);          // "2026-12-12" -> [2026, 12, 12]
  return new Date(partes[0], partes[1] - 1, partes[2]); // los meses van de 0 a 11
}

function sumarDias(fecha, cantidad) {
  const resultado = new Date(fecha);
  resultado.setDate(resultado.getDate() + cantidad);
  return resultado;
}

function formatoFecha(textoDia, opciones) {
  return textoADia(textoDia).toLocaleDateString("es-AR", opciones);
}

// Según el tipo elegido, completa los campos de fecha y devuelve el período.
// Truco: los textos "2026-12-12" se pueden comparar con <= y >= como si fueran números,
// porque año-mes-día ordenado alfabéticamente coincide con el orden cronológico.
function sincronizarCampos() {
  const tipo = selectTipoResumen.value;
  const base = inputDesde.value ? textoADia(inputDesde.value) : new Date();
  let desde = base;
  let hasta = base;

  if (tipo === "finde") {
    // Fin de semana más reciente hasta la fecha elegida: sábado y domingo.
    // getDay(): domingo=0 ... sábado=6.  (dia + 1) % 7 = cuántos días pasaron desde el último sábado.
    desde = sumarDias(base, -((base.getDay() + 1) % 7));
    hasta = sumarDias(desde, 1);
  } else if (tipo === "rango") {
    hasta = inputHasta.value ? textoADia(inputHasta.value) : base;
  }

  inputDesde.value = diaLocal(desde);
  inputHasta.value = diaLocal(hasta);
  inputHasta.disabled = (tipo !== "rango");   // solo se edita "Hasta" en modo rango

  return { desde: diaLocal(desde), hasta: diaLocal(hasta) };
}

// ---------- 3) CALCULAR Y MOSTRAR ----------
function llenarLista(lista, textos) {
  lista.innerHTML = "";
  if (textos.length === 0) textos = ["Sin datos en este período."];
  for (const texto of textos) {
    const li = document.createElement("li");
    li.textContent = texto;
    lista.append(li);
  }
}

function mostrarResumen() {
  const periodo = sincronizarCampos();

  if (periodo.desde > periodo.hasta) {
    tituloPeriodo.textContent = "La fecha 'Desde' no puede ser posterior a 'Hasta'.";
    spanResTotal.textContent = "0";
    spanResCantidad.textContent = "0";
    spanResPromedio.textContent = "0";
    llenarLista(listaTop, []);
    llenarLista(listaPagos, []);
    llenarLista(listaDias, []);
    return;
  }

  const largo = { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" };
  tituloPeriodo.textContent = (periodo.desde === periodo.hasta)
    ? formatoFecha(periodo.desde, largo)
    : "Del " + formatoFecha(periodo.desde, largo) + " al " + formatoFecha(periodo.hasta, largo);

  // Filtrar: nos quedamos con los pedidos cuyo día cae dentro del período
  const delPeriodo = pedidos.filter(function (p) {
    return p.dia >= periodo.desde && p.dia <= periodo.hasta;
  });

  // Acumuladores: objetos usados como "diccionarios" { clave: {datos} }
  let total = 0;
  const porProducto = {};
  const porPago = {};
  const porDia = {};

  for (const pedido of delPeriodo) {
    total += pedido.total;

    if (!porPago[pedido.pago]) porPago[pedido.pago] = { pedidos: 0, monto: 0 };
    porPago[pedido.pago].pedidos++;
    porPago[pedido.pago].monto += pedido.total;

    if (!porDia[pedido.dia]) porDia[pedido.dia] = { pedidos: 0, monto: 0 };
    porDia[pedido.dia].pedidos++;
    porDia[pedido.dia].monto += pedido.total;

    for (const item of pedido.items) {
      if (!porProducto[item.nombre]) porProducto[item.nombre] = { nombre: item.nombre, unidades: 0, monto: 0 };
      porProducto[item.nombre].unidades += item.cantidad;
      porProducto[item.nombre].monto += item.precio * item.cantidad;
    }
  }

  const cantidad = delPeriodo.length;
  const promedio = cantidad > 0 ? Math.round(total / cantidad) : 0;

  spanResTotal.textContent = total.toLocaleString("es-AR");
  spanResCantidad.textContent = cantidad;
  spanResPromedio.textContent = promedio.toLocaleString("es-AR");

  // Top de productos: pasamos el diccionario a array, ordenamos de mayor a menor y cortamos en 10
  const top = Object.values(porProducto)
    .sort(function (a, b) { return b.unidades - a.unidades; })
    .slice(0, 10)
    .map(function (x) {
      return x.nombre + ": " + x.unidades + " u. (" + formatoPesos(x.monto) + ")";
    });
  llenarLista(listaTop, top);

  const pagos = Object.keys(porPago).map(function (clave) {
    const x = porPago[clave];
    return (NOMBRE_PAGO[clave] || clave) + ": " + formatoPesos(x.monto) + " (" + x.pedidos + " pedidos)";
  });
  llenarLista(listaPagos, pagos);

  const corto = { weekday: "short", day: "2-digit", month: "2-digit" };
  const dias = Object.keys(porDia).sort().map(function (dia) {
    const x = porDia[dia];
    return formatoFecha(dia, corto) + ": " + formatoPesos(x.monto) + " (" + x.pedidos + " pedidos)";
  });
  llenarLista(listaDias, dias);
}

// ---------- 4) DATOS DE PRUEBA ----------
// Sirven para ver los resúmenes con información de varios días. Quedan marcados con
// prueba: true para poder borrarlos después sin tocar los pedidos reales.
function azar(minimo, maximo) {
  return Math.floor(Math.random() * (maximo - minimo + 1)) + minimo;
}

function generarPedidosDePrueba() {
  const activos = productos.filter(function (p) { return p.activo; });
  if (activos.length === 0) {
    alert("Primero cargá productos en el Menú.");
    return;
  }
  if (!confirm("Se van a agregar pedidos inventados de los últimos 14 días. ¿Seguir?")) return;

  const pagos = ["efectivo", "transferencia", "mercadopago", "tarjeta"];
  const tipos = ["mostrador", "retiro", "delivery"];
  const hoy = new Date();
  let idSiguiente = Date.now();

  for (let atras = 13; atras >= 0; atras--) {
    const cantidadPedidos = azar(4, 12);
    for (let n = 1; n <= cantidadPedidos; n++) {
      const fecha = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - atras, azar(12, 22), azar(0, 59));

      const items = [];
      const lineas = azar(1, 3);
      for (let k = 0; k < lineas; k++) {
        const p = activos[azar(0, activos.length - 1)];
        const existente = items.find(function (i) { return i.productoId === p.id; });
        if (existente) {
          existente.cantidad++;
        } else {
          items.push({ productoId: p.id, nombre: p.nombre, precio: p.precio, cantidad: azar(1, 3) });
        }
      }

      pedidos.push({
        id: idSiguiente++,
        numero: n,
        fechaHora: fecha.toISOString(),
        dia: diaLocal(fecha),
        cliente: "",
        tipo: tipos[azar(0, tipos.length - 1)],
        pago: pagos[azar(0, pagos.length - 1)],
        nota: "",
        items: items,
        total: calcularTotal(items),
        prueba: true
      });
    }
  }
  guardarPedidos();   // también dispara la actualización del resumen
}

function borrarPedidosDePrueba() {
  const cantidad = pedidos.filter(function (p) { return p.prueba; }).length;
  if (cantidad === 0) {
    alert("No hay datos de prueba para borrar.");
    return;
  }
  if (!confirm("Se van a borrar " + cantidad + " pedidos de prueba. Los pedidos reales no se tocan. ¿Seguir?")) return;
  pedidos = pedidos.filter(function (p) { return !p.prueba; });
  guardarPedidos();
}

// ---------- 5) EVENTOS Y ARRANQUE ----------
formResumen.addEventListener("change", mostrarResumen);   // se actualiza al cambiar cualquier campo
formResumen.addEventListener("submit", function (evento) {
  evento.preventDefault();
  mostrarResumen();
});

document.getElementById("btn-datos-prueba").addEventListener("click", generarPedidosDePrueba);
document.getElementById("btn-borrar-prueba").addEventListener("click", borrarPedidosDePrueba);

// pedidos.js avisa con este evento cada vez que se guarda un pedido
document.addEventListener("pedidos-cambiados", mostrarResumen);

mostrarResumen();