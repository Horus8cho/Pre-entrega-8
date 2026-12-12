// Cada objeto tiene un identificador único, aunque se repita el nombre.
const clave = "incordia.inventario";
const iniciales = [
    { id: 1, nombre: "Poción de vida", precio: 50 },
    { id: 2, nombre: "Mapa del reino", precio: 120 },
    { id: 3, nombre: "Amuleto lunar", precio: 300 }
];


const formulario = document.querySelector("#formulario");
const nombre = document.querySelector("#nombre");
const precio = document.querySelector("#precio");
const buscar = document.querySelector("#buscar");
const lista = document.querySelector("#lista");
const mensaje = document.querySelector("#mensaje");
const total = document.querySelector("#total");

// Un array vacío también es un inventario válido.
function cargarInventario() {
    try {
        const datos = JSON.parse(localStorage.getItem(clave)) ?? iniciales;
        const valido = Array.isArray(datos) && datos.every(item =>
            Number.isSafeInteger(item?.id) && typeof item.nombre === "string"
            && Number.isInteger(item.precio) && item.precio > 0
        );
        if (valido) return datos;
    } catch {
        mensaje.textContent = "No se pudo leer el inventario guardado.";
        return iniciales;
    }
    mensaje.textContent = "Los datos guardados tienen un formato incorrecto.";
    return iniciales;
}

const objetos = cargarInventario();
let siguienteId = objetos.reduce((maximo, { id }) => Math.max(maximo, id), 0) + 1;

// Guardamos el array completo después de cada cambio.
function guardarYMostrar(aviso) {
    try {
        localStorage.setItem(clave, JSON.stringify(objetos));
        mensaje.textContent = aviso;
    } catch {
        mensaje.textContent = "Cambio visible solo en esta página. No se pudo guardar.";
    }
    renderizar();
}

function renderizar() {
    const texto = buscar.value.trim().toLowerCase();
    const visibles = objetos.filter(objeto => objeto.nombre.toLowerCase().includes(texto));
    lista.innerHTML = "";

    visibles.forEach(objeto => {
        const fila = document.createElement("li");
        fila.innerHTML = `
            <div>
                <h3></h3>
                <p>⛁ ${objeto.precio} de oro</p>
            </div>
            <button type="button">Eliminar</button>
        `;
        // El nombre ingresado se muestra como texto, incluso si contiene etiquetas.
        fila.querySelector("h3").textContent = objeto.nombre;
        const boton = fila.querySelector("button");
        boton.setAttribute("aria-label", "Eliminar " + objeto.nombre);
        boton.addEventListener("click", () => eliminar(objeto));
        lista.appendChild(fila);
    });

    if (visibles.length === 0) {
        lista.innerHTML = objetos.length === 0
            ? "<li>El inventario está vacío.</li>"
            : "<li>No hay coincidencias.</li>";
    }

    const suma = objetos.reduce((acumulado, objeto) => acumulado + objeto.precio, 0);
    total.textContent = `Valor total: ${suma} de oro`;
}

function eliminar({ id, nombre }) {
    const indice = objetos.findIndex(item => item.id === id);
    objetos.splice(indice, 1);
    guardarYMostrar(`Se eliminó ${nombre} del inventario.`);
}

// El evento submit funciona tanto al hacer clic como al presionar Enter.
formulario.addEventListener("submit", evento => {
    evento.preventDefault();
    const nombreLimpio = nombre.value.trim();
    if (nombreLimpio === "") {
        mensaje.textContent = "Escribí un nombre que no sea solo espacios.";
        nombre.focus();
        return;
    }

    const nuevo = { id: siguienteId, nombre: nombreLimpio, precio: Number(precio.value) };
    objetos.push(nuevo);
    siguienteId++;
    formulario.reset();
    buscar.value = "";
    guardarYMostrar(`Se agregó ${nuevo.nombre} por ${nuevo.precio} de oro.`);
    nombre.focus();
});

buscar.addEventListener("input", renderizar);
buscar.addEventListener("keydown", evento => {
    if (evento.key === "Escape") {
        buscar.value = "";
        renderizar();
    }
});

renderizar();
