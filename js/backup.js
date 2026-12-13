// =========================================================
// LO DEL TINCHO · Hito 6: BACKUP y EXPORTACIÓN
// Usa de otros archivos: productos, pedidos, guardarProductos(), guardarPedidos(),
// dibujarTabla(), dibujarTicket(), salirDeModoEdicion(), diaLocal(), inputDesde, inputHasta
// =========================================================

const CLAVE_ULTIMO_BACKUP = "tincho_ultimo_backup";

const textoEstadoBackup = document.getElementById("estado-backup");
const inputArchivoBackup = document.getElementById("archivo-backup");

// Le pide al navegador que no borre estos datos por falta de espacio (puede ignorarlo)
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist();
}

// ---------- 1) UTILIDADES ----------
// Truco estándar para "descargar" texto: crear un archivo en memoria (Blob),
// un enlace invisible apuntando a él, y hacerle clic por código.
function descargarArchivo(nombre, contenido, tipo) {
  const blob = new Blob([contenido], { type: tipo });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
}

function mostrarEstadoBackup() {
  const ultimo = localStorage.getItem(CLAVE_ULTIMO_BACKUP);
  textoEstadoBackup.className = "";
  if (!ultimo) {
    textoEstadoBackup.textContent = "⚠ Todavía no descargaste ningún backup.";
    textoEstadoBackup.classList.add("alerta");
    return;
  }
  const dias = Math.floor((Date.now() - new Date(ultimo).getTime()) / 86400000);   // ms en un día
  const cuando = new Date(ultimo).toLocaleString("es-AR");
  if (dias >= 7) {
    textoEstadoBackup.textContent = "⚠ Último backup: " + cuando + " (hace " + dias + " días). Conviene hacer uno nuevo.";
    textoEstadoBackup.classList.add("alerta");
  } else {
    textoEstadoBackup.textContent = "Último backup: " + cuando;
  }
}

// ---------- 2) BACKUP (JSON) ----------
function descargarBackup() {
  const paquete = {
    version: 2,
    exportado: new Date().toISOString(),
    productos: productos,
    pedidos: pedidos,
    pendientes: pendientes
};
  descargarArchivo(
    "backup-tincho-" + diaLocal(new Date()) + ".json",
    JSON.stringify(paquete, null, 2),   // null, 2 = con sangría, legible
    "application/json"
  );
  localStorage.setItem(CLAVE_ULTIMO_BACKUP, new Date().toISOString());
  mostrarEstadoBackup();
}

function restaurarBackup(archivo) {
  if (!archivo) return;

  archivo.text().then(function (texto) {
    let datos;
    try {
      datos = JSON.parse(texto);
    } catch (error) {
      alert("Ese archivo no es un backup válido (no se pudo leer).");
      return;
    }

    if (!datos || !Array.isArray(datos.productos) || !Array.isArray(datos.pedidos)) {
      alert("Ese archivo no tiene el formato de un backup de Lo del Tincho.");
      return;
    }

    const cantidadPendientes = Array.isArray(datos.pendientes) ? datos.pendientes.length : 0;
    const aviso = "El backup tiene " + datos.productos.length + " productos, " + datos.pedidos.length +
      " pedidos entregados y " + cantidadPendientes + " pendientes.\n\nEsto REEMPLAZA todo lo que hay ahora en este navegador. ¿Seguir?";
    if (!confirm(aviso)) return;

    productos = datos.productos;
    pedidos = datos.pedidos;
    pendientes = Array.isArray(datos.pendientes) ? datos.pendientes : [];   // los backups viejos no traen pendientes
    carrito = [];
    guardarProductos();
    guardarPedidos();
    guardarPendientes();
    salirDeModoEdicion();
    dibujarTabla();
    dibujarTicket();
    alert("Backup restaurado ✔");
  });
}

// ---------- 3) EXPORTAR A EXCEL (CSV) ----------
// Una fila por pedido. Separador ";" y BOM al inicio: así Excel en español
// abre bien las columnas y los acentos.
function celdaCSV(valor) {
  let texto = String(valor === undefined || valor === null ? "" : valor);
  // Si empieza con = + - @ Excel podría tratarlo como fórmula: lo neutralizamos
  if (/^[=+\-@]/.test(texto)) texto = "'" + texto;
  return '"' + texto.replace(/"/g, '""') + '"';   // comillas dobles escapadas duplicándolas
}

function fechaDDMMAAAA(dia) {            // "2026-12-12" -> "12/12/2026"
  const p = dia.split("-");
  return p[2] + "/" + p[1] + "/" + p[0];
}

function exportarCSV(lista, nombreArchivo) {
  if (lista.length === 0) {
    alert("No hay pedidos para exportar en ese período.");
    return;
  }

  const filas = [["Fecha", "Hora", "N°", "Cliente", "Tipo", "Pago", "Detalle", "Total", "Nota"]];

    const ordenados = [...lista].sort(function (a, b) {
        return (a.entregadoEn || a.fechaHora).localeCompare(b.entregadoEn || b.fechaHora);
    });
    for (const p of ordenados) {
        const detalle = p.items.map(function (i) { return i.cantidad + "x " + i.nombre; }).join(" + ");
        const hora = new Date(p.entregadoEn || p.fechaHora).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
        filas.push([fechaDDMMAAAA(p.dia), hora, p.numero, p.cliente, p.tipo, p.pago, detalle, p.total, p.nota]);
    }

  const texto = filas.map(function (fila) { return fila.map(celdaCSV).join(";"); }).join("\r\n");
  descargarArchivo(nombreArchivo, "\uFEFF" + texto, "text/csv;charset=utf-8");
}

function exportarCSVDelPeriodo() {
  const desde = inputDesde.value;     // son los campos de fecha de la sección Resúmenes
  const hasta = inputHasta.value;
  const lista = pedidos.filter(function (p) { return p.dia >= desde && p.dia <= hasta; });
  exportarCSV(lista, "pedidos_" + desde + "_a_" + hasta + ".csv");
}

function exportarCSVTodos() {
  exportarCSV(pedidos, "pedidos_todos_" + diaLocal(new Date()) + ".csv");
}

// ---------- 4) EVENTOS Y ARRANQUE ----------
document.getElementById("btn-exportar-backup").addEventListener("click", descargarBackup);
document.getElementById("btn-importar-backup").addEventListener("click", function () {
  inputArchivoBackup.click();         // abre el selector de archivos
});
inputArchivoBackup.addEventListener("change", function () {
  restaurarBackup(inputArchivoBackup.files[0]);
  inputArchivoBackup.value = "";      // permite volver a elegir el mismo archivo después
});
document.getElementById("btn-csv-periodo").addEventListener("click", exportarCSVDelPeriodo);
document.getElementById("btn-csv-todos").addEventListener("click", exportarCSVTodos);

mostrarEstadoBackup();