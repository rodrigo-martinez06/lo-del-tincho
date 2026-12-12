// =========================================================
// LO DEL TINCHO · Hito 3: módulo MENÚ (alta, baja, modificación)
// =========================================================

// ---------- 1) DATOS ----------
// localStorage solo guarda TEXTO, así que convertimos el array a JSON al guardar
// y de JSON a array al leer. Es como escribir/leer el archivo en Pascal.

const CLAVE_PRODUCTOS = "tincho_productos";

let productos = cargarProductos();   // array de objetos {id, nombre, precio, categoria, activo}
let idEditando = null;               // null = estamos creando; con un id = estamos editando ese producto

function cargarProductos() {
  try {
    const texto = localStorage.getItem(CLAVE_PRODUCTOS);
    return texto ? JSON.parse(texto) : [];
  } catch (error) {
    console.error("No se pudo leer el menú guardado:", error);
    return [];
  }
}
function guardarProductos() {
  localStorage.setItem(CLAVE_PRODUCTOS, JSON.stringify(productos));
  // Avisa a los demás archivos que el menú cambió (pedidos.js escucha este evento)
  document.dispatchEvent(new Event("menu-cambiado"));
}

// ---------- 2) ELEMENTOS DE LA PÁGINA ----------
// Buscamos cada elemento UNA vez, por su id, y lo guardamos en una constante.

const formProducto = document.getElementById("form-producto");
const inputNombre = document.getElementById("prod-nombre");
const inputPrecio = document.getElementById("prod-precio");
const inputCategoria = document.getElementById("prod-categoria");
const inputActivo = document.getElementById("prod-activo");
const botonGuardar = formProducto.querySelector('button[type="submit"]');
const botonCancelar = document.getElementById("cancelar-edicion");
const cuerpoTabla = document.querySelector("#tabla-menu tbody");

// ---------- 3) DIBUJAR LA TABLA ----------
// Regla de oro: los datos viven en el array. La tabla es solo un "dibujo" del array.
// Cada vez que el array cambia, se borra la tabla y se vuelve a dibujar.

function dibujarTabla() {
  cuerpoTabla.innerHTML = "";   // vaciar

  if (productos.length === 0) {
    const fila = document.createElement("tr");
    const celda = crearCelda("Todavía no cargaste productos.");
    celda.colSpan = 5;          // ocupa las 5 columnas
    fila.append(celda);
    cuerpoTabla.append(fila);
    return;
  }

  // Copia del array ordenada por categoría y después por nombre
  const ordenados = [...productos].sort(function (a, b) {
    return a.categoria.localeCompare(b.categoria) || a.nombre.localeCompare(b.nombre);
  });

  for (const p of ordenados) {
    const fila = document.createElement("tr");
    if (!p.activo) fila.classList.add("fila-inactiva");

    fila.append(
      crearCelda(p.nombre),
      crearCelda(p.categoria),
      crearCelda("$" + p.precio.toLocaleString("es-AR")),
      crearCelda(p.activo ? "Sí" : "No"),
      crearCeldaAcciones(p)
    );
    cuerpoTabla.append(fila);
  }
}

function crearCelda(texto) {
  const td = document.createElement("td");
  td.textContent = texto;       // textContent trata todo como texto plano (más seguro que innerHTML)
  return td;
}

function crearCeldaAcciones(producto) {
  const td = document.createElement("td");
  const contenedor = document.createElement("div");
  contenedor.className = "acciones";

  contenedor.append(
    crearBoton("Editar", "", () => editarProducto(producto.id)),
    crearBoton(producto.activo ? "Desactivar" : "Activar", "", () => alternarActivo(producto.id)),
    crearBoton("Borrar", "btn-peligro", () => borrarProducto(producto.id))
  );
  td.append(contenedor);
  return td;
}

// "() => ..." es una función corta sin nombre. Cada botón "recuerda" el producto
// para el que fue creado, y la ejecuta recién cuando alguien hace clic.
function crearBoton(texto, claseExtra, alHacerClic) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.textContent = texto;
  boton.className = ("btn-tabla " + claseExtra).trim();
  boton.addEventListener("click", alHacerClic);
  return boton;
}

// ---------- 4) ACCIONES SOBRE LOS PRODUCTOS ----------

function editarProducto(id) {
  const p = productos.find(function (x) { return x.id === id; });
  if (!p) return;

  idEditando = id;
  inputNombre.value = p.nombre;
  inputPrecio.value = p.precio;
  inputCategoria.value = p.categoria;
  inputActivo.checked = p.activo;

  botonGuardar.textContent = "Actualizar producto";
  botonCancelar.hidden = false;
  formProducto.scrollIntoView({ behavior: "smooth", block: "center" });
  inputNombre.focus();
}

function alternarActivo(id) {
  const p = productos.find(function (x) { return x.id === id; });
  if (!p) return;
  p.activo = !p.activo;          // true -> false, false -> true
  guardarProductos();
  dibujarTabla();
}

function borrarProducto(id) {
  const p = productos.find(function (x) { return x.id === id; });
  if (!p) return;
  if (!confirm('¿Borrar "' + p.nombre + '" del menú?')) return;

  // filter se queda con todos los productos EXCEPTO el que tiene ese id
  productos = productos.filter(function (x) { return x.id !== id; });
  if (idEditando === id) salirDeModoEdicion();
  guardarProductos();
  dibujarTabla();
}

function salirDeModoEdicion() {
  idEditando = null;
  formProducto.reset();
  inputActivo.checked = true;    // reset() lo dejaría según el HTML, lo reafirmamos
  botonGuardar.textContent = "Guardar producto";
  botonCancelar.hidden = true;
}

// ---------- 5) EVENTOS DEL FORMULARIO ----------

formProducto.addEventListener("submit", function (evento) {
  evento.preventDefault();       // evita que el navegador recargue la página al enviar

  const nombre = inputNombre.value.trim();
  const categoria = inputCategoria.value.trim();
  const precio = Number(inputPrecio.value);   // los inputs devuelven texto: lo pasamos a número
  const activo = inputActivo.checked;

  if (nombre === "" || categoria === "" || isNaN(precio) || precio < 0) {
    alert("Revisá los datos: nombre, categoría y un precio válido.");
    return;
  }

  if (idEditando === null) {
    // ALTA: agregamos un registro nuevo al array
    productos.push({ id: Date.now(), nombre, precio, categoria, activo });
  } else {
    // MODIFICACIÓN: buscamos el producto y pisamos sus campos
    const p = productos.find(function (x) { return x.id === idEditando; });
    p.nombre = nombre;
    p.precio = precio;
    p.categoria = categoria;
    p.activo = activo;
  }

  guardarProductos();
  dibujarTabla();
  salirDeModoEdicion();
  inputNombre.focus();           // listo para cargar el siguiente
});

botonCancelar.addEventListener("click", salirDeModoEdicion);

// ---------- 6) ARRANQUE ----------
dibujarTabla();
console.log("Lo del Tincho: menú cargado con " + productos.length + " productos ✔");