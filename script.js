const formTarea = document.getElementById("form-tarea");
const inputTarea = document.getElementById("input-tarea");
const listaTareas = document.getElementById("lista-tareas");
const contador = document.getElementById("contador");
const mensajeError = document.getElementById("mensaje-error");
const btnLimpiar = document.getElementById("btn-limpiar");

// Estado: única fuente de verdad. El DOM se pinta a partir de esto
let tareas = [];


// --- Utilidades ---

// El id no depende de la posición en el array, así sigue siendo válido al eliminar
const generarId = () => Date.now() + "-" + Math.floor(Math.random() * 1000);

const guardar = () => {
  try {
    localStorage.setItem("tareas", JSON.stringify(tareas));
  } catch (error) {
    console.warn("No se pudieron guardar las tareas:", error.message);
  }
};

const cargar = () => {
  try {
    const datos = JSON.parse(localStorage.getItem("tareas"));
    return Array.isArray(datos) ? datos : [];
  } catch (error) {
    console.warn("No se pudieron cargar las tareas:", error.message);
    return [];
  }
};


// --- Renderizado ---

const crearElementoTarea = ({ id, texto, completada }) => {
  const li = document.createElement("li");
  li.classList.add("tarea");
  li.classList.toggle("completada", completada);
  li.dataset.id = id; // el id viaja en el DOM para identificar la tarea al hacer clic

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.classList.add("checkbox-tarea");
  checkbox.checked = completada;
  checkbox.dataset.accion = "alternar";

  const span = document.createElement("span");
  span.classList.add("texto-tarea");
  span.textContent = texto; // textContent no interpreta HTML: evita XSS

  const botonEliminar = document.createElement("button");
  botonEliminar.type = "button";
  botonEliminar.classList.add("btn-eliminar");
  botonEliminar.dataset.accion = "eliminar";
  botonEliminar.textContent = "×";
  botonEliminar.setAttribute("aria-label", `Eliminar la tarea: ${texto}`);

  li.append(checkbox, span, botonEliminar);
  return li;
};

const actualizarContador = () => {
  // reduce saca total y completadas en una sola pasada
  const stats = tareas.reduce(
    (acumulador, tarea) => {
      acumulador.total++;
      if (tarea.completada) {
        acumulador.completadas++;
      }
      return acumulador;
    },
    { total: 0, completadas: 0 }
  );

  const porcentaje = stats.total === 0
    ? 0
    : Math.round((stats.completadas / stats.total) * 100);

  contador.textContent = stats.total === 0
    ? "No hay tareas todavía"
    : `${stats.completadas} de ${stats.total} completadas · ${porcentaje}%`;

  btnLimpiar.hidden = stats.completadas === 0;
};

// Vacía la lista y la repinta entera desde el estado
const render = () => {
  listaTareas.innerHTML = "";

  tareas.forEach((tarea) => {
    listaTareas.appendChild(crearElementoTarea(tarea));
  });

  actualizarContador();
};


// --- Funciones que modifican el estado ---
// Todas siguen el mismo patrón: cambian el array, guardan y repintan

const crearTarea = (texto) => ({ id: generarId(), texto, completada: false });

const agregarTarea = (texto) => {
  tareas = [...tareas, crearTarea(texto)];
  guardar();
  render();
};

const alternarTarea = (id) => {
  tareas = tareas.map((tarea) =>
    tarea.id === id ? { ...tarea, completada: !tarea.completada } : tarea
  );
  guardar();
  render();
};

const eliminarTarea = (id) => {
  tareas = tareas.filter((tarea) => tarea.id !== id);
  guardar();
  render();
};

const limpiarCompletadas = () => {
  tareas = tareas.filter((tarea) => !tarea.completada);
  guardar();
  render();
};


// --- Listeners ---

// Se escucha submit y no click para que también funcione el Enter
formTarea.addEventListener("submit", (event) => {
  event.preventDefault(); // sin esto la página se recarga

  const texto = inputTarea.value.trim(); // trim detecta las entradas de solo espacios

  if (texto === "") {
    mensajeError.textContent = "La tarea no puede estar vacía";
    inputTarea.focus();
    return;
  }

  mensajeError.textContent = "";
  agregarTarea(texto);

  inputTarea.value = "";
  inputTarea.focus();
});

// Delegación de eventos: un solo listener en el <ul> sirve para las tareas futuras
listaTareas.addEventListener("click", (event) => {
  const li = event.target.closest(".tarea"); // sube del elemento clicado hasta el <li>
  if (!li) return;

  const id = li.dataset.id;
  const accion = event.target.dataset.accion;

  if (accion === "eliminar") {
    eliminarTarea(id);
  } else {
    alternarTarea(id);
  }
});

btnLimpiar.addEventListener("click", limpiarCompletadas);


// --- Arranque ---

tareas = cargar();
render();