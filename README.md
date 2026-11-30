# Sistema Interactivo de Reserva de Vuelos

## Descripción del problema

Una aerolínea necesita un sistema simple, que funcione desde el navegador,
para que un operador registre reservas de vuelo de manera interactiva.
El sistema muestra los asientos disponibles, calcula el costo de cada pasaje
según el peso del equipaje, arma un carrito con los pasajes cargados y calcula
el valor de las cuotas al confirmar la reserva.

Toda la interacción se hace **mediante el DOM**: ya no se usan `prompt`, `alert`
ni la consola para operar. Los datos se ingresan en un formulario, la información
se dibuja en pantalla y cada acción del operador recibe un mensaje visual.

## Estructura del proyecto

```
/
├── index.html
├── css/
│   └── style.css
└── js/
    └── main.js
```

## Funcionamiento

La pantalla se divide en tres columnas:

### Columna 1 - Asientos disponibles
- Muestra 8 tarjetas de asiento generadas dinámicamente desde el array `asientos`.
- Cada tarjeta tiene un botón **Seleccionar**. El asiento elegido se resalta.
- Los asientos ya agregados al carrito se marcan como **Ocupado** y su botón queda deshabilitado.
- **Filtro por teclado:** el campo "Filtrar asientos" actualiza la lista mientras se
  escribe (evento `keyup`). Se puede buscar por número, nombre o estado
  (por ejemplo `3` u `ocupado`). Si nada coincide, se muestra un aviso.

### Columna 2 - Datos del pasajero
1. Se elige un asiento (se muestra como "Asiento seleccionado").
2. Se completan nombre y apellido, DNI / pasaporte, correo electrónico y peso del equipaje.
3. El campo **Exceso de equipaje** se calcula solo al escribir el peso:
   - **Precio base:** $150 (precio del asiento).
   - **Recargo:** +$50 si el equipaje supera los 23 kg.
4. Al presionar **Sumar al carro** se validan los datos:
   - Debe haber un asiento seleccionado.
   - Nombre y DNI no pueden quedar vacíos.
   - El correo debe contener `@`.
   - El peso debe ser un número válido (0 o más).
   - No puede repetirse el DNI dentro del carrito.
5. Si todo es correcto, el pasaje se agrega al carrito, el asiento pasa a ocupado
   y el formulario se limpia. Si hay un error, se informa en pantalla sin recargar la página.

### Columna 3 - Carrito de compras
- Lista cada pasaje con asiento, pasajero, total y, si corresponde, el recargo incluido.
- El pasaje recién agregado se **resalta con una animación**.
- Cada ítem tiene un botón **Quitar**: lo elimina del carrito y libera el asiento.
- Muestra el **total acumulado**, que también completa el campo de precio a financiar.
- Se elige la cantidad de cuotas (6 o 12) y se presiona **Confirmar reserva**, que informa
  los asientos reservados, el total y el valor de cada cuota. Después vacía el carrito.
- El precio a financiar se puede editar a mano; si queda vacío se usa el total del carrito.

## Feedback visual

Cada acción muestra un mensaje en pantalla durante 4 segundos
(función `mostrarFeedback`):

| Situación | Mensaje | Estilo |
|---|---|---|
| Pasaje agregado | "Pasaje para ... agregado al carrito." | verde |
| Pasaje quitado | "Se quitó el asiento N° ... del carrito." | rojo |
| Datos inválidos | Mensaje según el error | rojo |
| Reserva confirmada | Asientos, total y cuotas | verde |
| Carrito vacío al confirmar | "El carrito está vacío" | rojo |

## Estructura de datos: array de objetos

**Asientos** (`asientos`): se define al inicio y se renderiza en pantalla.

```javascript
{ id: 1, nombre: "asiento 1", precio: 150, ocupado: false }
```

**Carrito** (`carrito`): comienza vacío (`[]`) y se completa con `.push()`.
Cada pasaje agregado es un objeto:

```javascript
{
  asientoId: 1,
  asiento: "asiento 1",
  pasajero: "ANA GÓMEZ",
  dni: "23841290",
  email: "ana@gmail.com",
  pesoEquipaje: 25,
  recargo: 50,
  total: 200
}
```

## Renderizado dinámico

Cada vez que cambia un array se vuelve a dibujar la vista:

- `renderizarAsientos(lista)`: recorre el array con `map` y arma las tarjetas con
  `innerHTML` y template literals (backticks).
- `renderizarCarrito()`: dibuja los pasajes del carrito y recalcula el total.
- `refrescarAsientos()`: aplica el filtro actual y llama a `renderizarAsientos`.

## Métodos de arrays utilizados

- **filter():** `asientosFiltrados` selecciona los asientos que coinciden con el texto
  escrito; `quitarDelCarrito` deja todos los pasajes menos el quitado.
- **map():** transforma cada asiento o pasaje en su HTML y arma la lista de asientos
  reservados en el mensaje de confirmación.
- **reduce():** acumula el total del carrito.
- **find():** busca un asiento por `id`.
- **some():** controla que el DNI no esté repetido en el carrito.

## Eventos utilizados

| Evento | Elemento | Acción |
|---|---|---|
| `click` | botones "Seleccionar" (delegado en el contenedor) | elige el asiento |
| `click` | botón "Sumar al carro" | valida y agrega el pasaje |
| `click` | botones "Quitar" (delegado en la lista) | quita el pasaje |
| `click` | botón "Confirmar reserva" | confirma y calcula cuotas |
| `input` | peso de equipaje | calcula el exceso |
| `keyup` | filtro de asientos | filtra la lista mientras se escribe |

Los botones se generan dinámicamente, por lo que se usa **delegación de eventos**:
un único listener en el contenedor detecta el botón presionado con `closest`.

## Tipos de funciones aplicadas

- **Función flecha:** `excedePeso`, que compara el peso de la maleta con el límite
  permitido, y `escapar`, que evita insertar HTML del usuario.
- **Funciones de validación:** `datosFormularioValidos`.
- **Funciones de procesamiento:** `calcularRecargo`.
- **Funciones de renderizado:** `renderizarAsientos`, `renderizarCarrito`, `refrescarAsientos`.
- **Funciones de interacción:** `seleccionarAsiento`, `agregarAlCarrito`,
  `quitarDelCarrito`, `limpiarFormulario`, `confirmarReserva`.
- **Función de feedback:** `mostrarFeedback`.
- **Función de filtrado:** `asientosFiltrados`, basada en `filter`.

## Ámbito de las variables (Scope)

- **Variables globales:** `recargoExceso`, `limiteEquipaje`, los arrays `asientos` y
  `carrito`, `asientoSeleccionado`, `ultimoAgregado` y las referencias a los
  elementos del DOM. Mantienen el estado de la aplicación.
- **Variables locales:** las declaradas dentro de las funciones (`nombre`, `dni`,
  `email`, `peso`, `recargo`, `item`, `totalCarrito`, `valorCuota`, etc.).

## Datos iniciales

| Variable | Valor |
|---|---|
| Asientos disponibles | 8 |
| Precio por asiento | $150 |
| Recargo por exceso | $50 |
| Límite de equipaje | 23 kg |
| Cuotas disponibles | 6 o 12 |

## Ejecución

Abrir `index.html` en un navegador (con `css/style.css` y `js/main.js` en sus
carpetas) y operar desde la pantalla. No requiere instalación ni servidor.