import WebApiServices from "../ApiServices/ApiServices.js";
const api = new WebApiServices();

// 🌐 Proteger home
const token = localStorage.getItem("token");
if (!token) {
  alert("Inicia sesión primero");
  window.location.href = "login.html";
}

document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("modalProyecto");
  const btnNuevoProyecto = document.getElementById("btnNuevoProyecto");
  const btnCancelar = document.getElementById("btnCancelar");
  const formProyecto = document.getElementById("formProyecto");
  const contenedorProyectos = document.getElementById("contenedorProyectos");
  const modalTitulo = document.getElementById("modalTitulo");
  const inputTitle = document.getElementById("nombreProyecto");
  const inputDesc = document.getElementById("descripcionProyecto");
  const btnCerrarSesion = document.getElementById("btnCerrarSesion");

  let editId = null;
  const proyectosSesion = [];

  // Persistir sessionId en localStorage
  let sessionId = localStorage.getItem("sessionId");
  if (!sessionId) {
    sessionId = 's_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    localStorage.setItem("sessionId", sessionId);
  }

  // Función para crear tarjetas de proyecto
  function crearCardProyecto(p) {
    const card = document.createElement("div");
    card.classList.add("card");
    card.innerHTML = `
      <h3>${p.title}</h3>
      <p>${p.description}</p>
      <div class="card-buttons">
        <button class="btn-primary" data-edit-id="${p.id}" data-title="${p.title.replace(/'/g,"\\'")}" data-desc="${p.description.replace(/'/g,"\\'")}">Editar</button>
        <button class="btn-danger" data-delete-id="${p.id}">Eliminar</button>
      </div>
    `;
    contenedorProyectos.appendChild(card);
  }

  function cargarProyectos() {
    contenedorProyectos.innerHTML = "";

    if (proyectosSesion.length === 0) {
      contenedorProyectos.innerHTML = "<p>No hay proyectos creados aún</p>";
      return;
    }

    proyectosSesion.forEach(p => crearCardProyecto(p));
  }

  // =========================
  // EVENTOS
  // =========================

  btnNuevoProyecto.addEventListener("click", () => {
    editId = null;
    modalTitulo.innerText = "Nuevo Proyecto";
    inputTitle.value = "";
    inputDesc.value = "";
    modal.classList.remove("hidden");
  });

  btnCancelar.addEventListener("click", () => modal.classList.add("hidden"));

  contenedorProyectos.addEventListener("click", e => {
    const editBtn = e.target.closest("button[data-edit-id]");
    const deleteBtn = e.target.closest("button[data-delete-id]");

    if (editBtn) {
      editId = editBtn.dataset.editId;
      modalTitulo.innerText = "Editar Proyecto";
      inputTitle.value = editBtn.dataset.title;
      inputDesc.value = editBtn.dataset.desc;
      modal.classList.remove("hidden");
    }

    if (deleteBtn) {
      const id = deleteBtn.dataset.deleteId;
      if (!confirm("¿Eliminar proyecto?")) return;

      const index = proyectosSesion.findIndex(p => p.id === id);
      if (index !== -1) {
        proyectosSesion.splice(index, 1);
        cargarProyectos();
        alert("Proyecto eliminado correctamente");
      }
    }
  });

  formProyecto.addEventListener("submit", async e => {
    e.preventDefault();

    const title = inputTitle.value.trim();
    const description = inputDesc.value.trim();
    if (!title || !description) {
      alert("Completa todos los campos");
      return;
    }

    if (editId === null) {
      // Crear proyecto
      try {
        const res = await api.createProject(token, title, description);
        const proyectoCreado = res._id
          ? { id: res._id, title: res.title, description: res.description, sessionId }
          : { id: 's_' + Date.now(), title, description, sessionId };

        proyectosSesion.push(proyectoCreado);
        modal.classList.add("hidden");
        cargarProyectos();
        alert("Proyecto creado correctamente");
      } catch (error) {
        alert("Error al crear proyecto: " + error.message);
      }

    } else {
      // Editar proyecto
      const index = proyectosSesion.findIndex(p => p.id === editId);
      if (index !== -1) {
        proyectosSesion[index].title = title;
        proyectosSesion[index].description = description;
        modal.classList.add("hidden");
        cargarProyectos();
        alert("Proyecto actualizado correctamente");
      }
    }
  });

  // Cerrar sesión
  if (btnCerrarSesion) {
    btnCerrarSesion.addEventListener("click", () => {
      localStorage.removeItem("token");
      localStorage.removeItem("sessionId"); // Opcional: limpiar sessionId al cerrar sesión
      window.location.href = "login.html";
    });
  }

  // =========================
  // INICIO
  // =========================
  cargarProyectos();
});
