const precioBase = 150.0;
const recargoExceso = 50.0;
const limiteEquipaje = 23.0;

const asientos = [
  {id: 1, nombre: "asiento 1", precio: 150 },
  {id: 2, nombre: "asiento 2", precio: 150 },
  {id: 3, nombre: "asiento 3", precio: 150 },
  {id: 4, nombre: "asiento 4", precio: 150 },
  {id: 5, nombre: "asiento 5", precio: 150 },
  {id: 6, nombre: "asiento 6", precio: 150 },
  {id: 7, nombre: "asiento 7", precio: 150 },
  {id: 8, nombre: "asiento 8", precio: 150 },
]
let carrito=[]
let asientoSeleccionado = null
const contenedorAsientos = document.getElementById("pasajeros-container")
const formPasajero = document.getElementById("form-pasajero")
const inputPrecio = document.getElementById("precio")
const labelAsiento = document.getElementById("label-asiento-seleccionado")
const listaCarrito = document.getElementById("carrito-lista")
const spanTotal = document.getElementById("carrito-total")
const botonAgregar = document.getElementById("AgregarCarro")
const inputPesoEquipaje = document.getElementById("peso-equipaje")
const inputExcesoEquipaje = document.getElementById("exceso-equipaje")
const botonConfirmar = document.getElementById("confirmar-reserva")
const selectCuotas = document.getElementById("cuotas")
const mensajeForm = document.getElementById("edicion-pasajeros")
const feedbackCarrito = document.getElementById("feedback-carrito")

function mostrarFeedback(contenedor, texto, tipo = "error") {
  contenedor.innerHTML = `<p class="feedback-${tipo}">${texto}</p>`
  setTimeout(() => {
    contenedor.innerHTML = ""
  }, 4000)
}

function renderizarAsientos(listaAsientos) {
  contenedorAsientos.innerHTML = ""

  listaAsientos.forEach((asiento) => {
    const tarjeta = document.createElement("div")
    tarjeta.classList.add("tarjeta-asiento")
    tarjeta.dataset.id = asiento.id

    const titulo = document.createElement("h3")
    titulo.textContent = asiento.nombre

    const precioTexto = document.createElement("p")
    precioTexto.textContent = `Precio: $${asiento.precio}`

    const botonSeleccionar = document.createElement("button")
    botonSeleccionar.type = "button"
    
    if (asiento.ocupado) {
      // Asiento ya agregado al carrito: botón grisado
      botonSeleccionar.textContent = "Ocupado"
      botonSeleccionar.disabled = true
      tarjeta.classList.add("asiento-comprado")
    } else {
      botonSeleccionar.textContent = "Seleccionar"
      botonSeleccionar.addEventListener("click", () => seleccionarAsiento(asiento))
      if (asientoSeleccionado && asientoSeleccionado.id === asiento.id) {
        tarjeta.classList.add("asiento-seleccionado")
      }
    }
    tarjeta.append(titulo, precioTexto, botonSeleccionar)
    contenedorAsientos.append(tarjeta)
  })
}

function seleccionarAsiento(asiento) {
  asientoSeleccionado = asiento

  labelAsiento.textContent = `Asiento seleccionado: N° ${asiento.id} (${asiento.nombre}) - $${asiento.precio}`
  labelAsiento.style.fontWeight = "bold"
  labelAsiento.style.color = "#1d4ed8"

  inputPrecio.value = asiento.precio
  renderizarAsientos(asientos)
}

// ------------------------------------------------------------
// Carrito
// ------------------------------------------------------------


const excedePeso = (peso, limite) => peso > limite;

function calcularRecargo(pesoMaleta) {
    if (excedePeso(pesoMaleta, limiteEquipaje)) {
        return recargoExceso;
    }
    return 0;
}

function actualizarExcesoEquipaje() {
  const peso = Number(inputPesoEquipaje.value)
  inputExcesoEquipaje.value = calcularRecargo(peso)
}

inputPesoEquipaje.addEventListener("input", actualizarExcesoEquipaje)

function datosFormularioValidos(nombre, dni, email, peso) {
  if (!asientoSeleccionado) {
    mostrarFeedback(mensajeForm, "Primero seleccioná un asiento", "error")
    return false
  }
  if (nombre === "" || dni === "") {
    mostrarFeedback(mensajeForm, "Completá nombre y DNI", "error")
    return false
  }
  if (!email.includes("@")) {
    mostrarFeedback(mensajeForm, "Ingresá un correo electrónico válido", "error")
    return false
  }
  if (isNaN(peso) || peso <= 0) {
    mostrarFeedback(mensajeForm, "El peso del equipaje debe ser mayor a 0", "error")
    return false
  }
  if (carrito.some((item) => item.dni === dni)) {
    mostrarFeedback(mensajeForm, "Ya existe un pasaje cargado con ese DNI", "error")
    return false
  }
  return true
}

function agregarAlCarrito() {
  const nombre = document.getElementById("nombre-pasajero").value.trim().toUpperCase()
  const dni = document.getElementById("dni-pasajero").value.trim()
  const email = document.getElementById("email-pasajero").value.trim()
  const peso = Number(document.getElementById("peso-equipaje").value)

  if (!datosFormularioValidos(nombre, dni, email, peso)) {
    return
  }
  const precioBase = Number(inputPrecio.value) || asientoSeleccionado.precio
  const recargo = Number(inputExcesoEquipaje.value) || calcularRecargo(peso)
  const totalPasaje = precioBase + recargo
  const item = {
    asientoId: asientoSeleccionado.id,
    asiento: asientoSeleccionado.nombre,
    pasajero: nombre,
    dni: dni,
    email: email,
    pesoEquipaje: peso,
    recargo:recargo ,
    total: totalPasaje ,
  }

  carrito.push(item)

  // Marca el asiento como ocupado para grisear su botón
  asientoSeleccionado.ocupado = true
  mostrarFeedback(mensajeForm, `Pasaje para ${item.pasajero} agregado al carrito.`, "exito")
  console.log("Pasaje agregado:", item)

  limpiarFormulario()
  renderizarAsientos(asientos)
  renderizarCarrito()
}

function quitarDelCarrito(asientoId) {
  // filter: deja todos los pasajes menos el que se quita
  carrito = carrito.filter((item) => item.asientoId !== asientoId)

  // find: libera el asiento para poder elegirlo otra vez
  const asiento = asientos.find((a) => a.id === asientoId)
  if (asiento) {
    asiento.ocupado = false
  }
  mostrarFeedback(feedbackCarrito, `Se quitó el asiento N° ${asientoId} del carrito.`, "error")
  console.log("Pasaje quitado del asiento:", asiento.nombre)
  renderizarAsientos(asientos)
  renderizarCarrito()
}

function renderizarCarrito() {
  listaCarrito.innerHTML = ""

  carrito.forEach((item) => {
    listaCarrito.innerHTML += `
      <li class="item-carrito">
        <span>
          Asiento N° ${item.asientoId} | ${item.pasajero} | $${item.total}
          ${item.recargo > 0 ? `(incluye recargo $${item.recargo})` : ""}
        </span>
        <button type="button" class="btn-quitar" onclick="quitarDelCarrito(${item.asientoId})">
          Quitar
        </button>
      </li>`
  })
  const totalCarrito = carrito.reduce((acum, item) => acum + item.total, 0)
  spanTotal.textContent = totalCarrito
  inputPrecio.value = totalCarrito > 0 ? totalCarrito : ""
}

listaCarrito.addEventListener("click", (e) => {const boton = e.target.closest(".btn-quitar")
  if (boton) quitarDelCarrito(Number(boton.dataset.id))
})

function limpiarFormulario() {
  formPasajero.reset()
  asientoSeleccionado = null
  inputExcesoEquipaje.value = 0
  labelAsiento.textContent = "Asiento seleccionado: Ninguno"
  labelAsiento.style.fontWeight = "normal"
  labelAsiento.style.color = "inherit"
}

function confirmarReserva() {
  if (carrito.length === 0) {
    mostrarFeedback(feedbackCarrito, "El carrito está vacío", "error")
    return
  }

  const totalIngresado = Number(inputPrecio.value)
  const totalCarrito = carrito.reduce((acum, item) => acum + item.total, 0)
  const totalFinal = totalIngresado > 0 ? totalIngresado : totalCarrito
  const numerosAsientos = carrito.map((item) => `N° ${item.asientoId}`)
  const cantidadCuotas = Number(selectCuotas.value)
  const valorCuota = (totalFinal / cantidadCuotas).toFixed(2)
  
  mostrarFeedback(feedbackCarrito,`¡Reserva confirmada! Asientos: ${numerosAsientos.join(", ")} | Total: $${totalFinal} (${cantidadCuotas} cuotas de $${valorCuota})`,"exito")
  // Limpia el carrito y actualiza la interfaz
  carrito = []
  renderizarCarrito()
  renderizarAsientos(asientos)
}

botonConfirmar.addEventListener("click", confirmarReserva)
botonAgregar.addEventListener("click", agregarAlCarrito)

renderizarAsientos(asientos)
renderizarCarrito()