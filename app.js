// =========================================================
// DATOS BASE DE BIBLIO RED (Sedes, Salas y Catálogo)
// =========================================================
const SEDES_DATA = {
  central: {
    nombre: "Sede Central - Centro Histórico",
    horario: "08:00 - 20:00 hrs",
    condiciones: "Préstamo a domicilio hasta 14 días. Máximo 3 ejemplares.",
    salas: [
      { id: "c1", nombre: "Sala Silenciosa A", capacidad: 6, ocupados: 2, maxTiempo: "2 horas" },
      { id: "c2", nombre: "Mesa Grupal Roble", capacidad: 8, ocupados: 8, maxTiempo: "3 horas" }
    ]
  },
  norte: {
    nombre: "Sede Norte - Parque Los Olivos",
    horario: "09:00 - 19:00 hrs",
    condiciones: "Préstamo a domicilio hasta 10 días. Renovación en línea.",
    salas: [
      { id: "n1", nombre: "Sala Colaborativa 1", capacidad: 5, ocupados: 1, maxTiempo: "2 horas" },
      { id: "n2", nombre: "Cabina Estudio 2", capacidad: 4, ocupados: 0, maxTiempo: "2 horas" }
    ]
  },
  sur: {
    nombre: "Sede Sur - Centro Cultural",
    horario: "08:30 - 19:30 hrs",
    condiciones: "Préstamo a domicilio hasta 14 días. Sala infantil libre.",
    salas: [
      { id: "s1", nombre: "Mesa Lectura Sur", capacidad: 6, ocupados: 3, maxTiempo: "3 horas" }
    ]
  }
};

const CATALOGO_LIBROS = [
  {
    id: 101,
    titulo: "Como agua para chocolate",
    autor: "Laura Esquivel",
    genero: "Romance",
    sede: "Sede Central",
    disponibles: 3,
    sinopsis: "Historia de amor y gastronomía ambientada en la Revolución Mexicana."
  },
  {
    id: 102,
    titulo: "El resplandor",
    autor: "Stephen King",
    genero: "Terror",
    sede: "Sede Norte",
    disponibles: 2,
    sinopsis: "Un hotel aislado en invierno desata fuerzas sobrenaturales sobre una familia."
  },
  {
    id: 103,
    titulo: "Dune",
    autor: "Frank Herbert",
    genero: "Ciencia Ficción",
    sede: "Sede Central",
    disponibles: 1,
    sinopsis: "Intriga política y ecología en el planeta desértico Arrakis."
  },
  {
    id: 104,
    titulo: "Sapiens: De animales a dioses",
    autor: "Yuval Noah Harari",
    genero: "Historia",
    sede: "Sede Sur",
    disponibles: 4,
    sinopsis: "Breve recorrido por la evolución y el impacto de la humanidad."
  },
  {
    id: 105,
    titulo: "Orgullo y prejuicio",
    autor: "Jane Austen",
    genero: "Romance",
    sede: "Sede Sur",
    disponibles: 2,
    sinopsis: "Clásico sobre malentendidos sociales y afectos en la Inglaterra rural."
  },
  {
    id: 106,
    titulo: "Cuentos de amor de locura y de muerte",
    autor: "Horacio Quiroga",
    genero: "Terror",
    sede: "Sede Central",
    disponibles: 5,
    sinopsis: "Relatos inquietantes ambientados en la selva misionera."
  }
];

// =========================================================
// ESTADO DE SESIÓN Y ALMACENAMIENTO POR USUARIO
// =========================================================
let currentUser = localStorage.getItem("bibliored_active_user") || "Invitado";
let currentFontSize = 16;

function getUserStorageKey(suffix) {
  return `bibliored_${currentUser}_${suffix}`;
}

function getUserReservations() {
  const raw = localStorage.getItem(getUserStorageKey("reservas"));
  return raw ? JSON.parse(raw) : [];
}

function saveUserReservations(list) {
  localStorage.setItem(getUserStorageKey("reservas"), JSON.stringify(list));
}

// =========================================================
// INICIALIZACIÓN DE LA INTERFAZ
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
  initNavigationAndAccessibility();
  initAccountSystem();
  initReadingTracker();
  initSedesAndSpaces();
  initCatalogAndSearch();
  initAIDetection();
  initInquiries();
  renderUserReservations();
});

// 1. Menú Hamburguesa y Escalado de Texto HCI
function initNavigationAndAccessibility() {
  const hamburgerBtn = document.getElementById("hamburger-btn");
  const mainNav = document.getElementById("main-nav");

  hamburgerBtn.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    hamburgerBtn.setAttribute("aria-expanded", isOpen);
  });

  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
      document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
      link.classList.add("active");
      mainNav.classList.remove("open");
    });
  });

  const applyFont = () => {
    document.documentElement.style.setProperty("--base-font-size", `${currentFontSize}px`);
  };

  document.getElementById("font-increase").addEventListener("click", () => {
    if (currentFontSize < 24) { currentFontSize += 2; applyFont(); }
  });

  document.getElementById("font-decrease").addEventListener("click", () => {
    if (currentFontSize > 12) { currentFontSize -= 2; applyFont(); }
  });

  document.getElementById("font-reset").addEventListener("click", () => {
    currentFontSize = 16;
    applyFont();
  });
}

// 2. Sistema de Cuentas (Dispositivos Compartidos)
function initAccountSystem() {
  const userLabel = document.getElementById("current-user-label");
  const authModal = document.getElementById("auth-modal");
  const authForm = document.getElementById("auth-form");

  const updateAccountUI = () => {
    userLabel.textContent = currentUser === "Invitado"
      ? "Invitado (Modo Público)"
      : `Usuario: ${currentUser}`;
    loadReadingProgress();
    renderUserReservations();
  };

  document.getElementById("btn-open-auth").addEventListener("click", () => authModal.showModal());
  document.getElementById("btn-close-auth").addEventListener("click", () => authModal.close());

  authForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = document.getElementById("username-input").value.trim();
    if (val) {
      currentUser = val;
      localStorage.setItem("bibliored_active_user", currentUser);
      updateAccountUI();
      authModal.close();
      authForm.reset();
    }
  });

  document.getElementById("btn-logout").addEventListener("click", () => {
    currentUser = "Invitado";
    localStorage.setItem("bibliored_active_user", currentUser);
    updateAccountUI();
    authModal.close();
  });

  updateAccountUI();
}

// 3. Continuar Lectura (Guardado Automático y Manual)
function loadReadingProgress() {
  const savedPage = localStorage.getItem(getUserStorageKey("reading_page")) || 42;
  document.getElementById("reading-page").value = savedPage;
}

function initReadingTracker() {
  const pageInput = document.getElementById("reading-page");
  const statusBadge = document.getElementById("save-status");

  const persistProgress = (mode) => {
    localStorage.setItem(getUserStorageKey("reading_page"), pageInput.value);
    statusBadge.textContent = `Guardado (${mode}) - Pág. ${pageInput.value}`;
  };

  // Guardado automático al cambiar valor
  pageInput.addEventListener("input", () => persistProgress("Automático"));

  // Guardado manual explícito
  document.getElementById("btn-manual-save").addEventListener("click", () => {
    persistProgress("Manual");
  });
}

// 4. Sedes y Reserva de Espacios Grupales
function initSedesAndSpaces() {
  const sedeSelect = document.getElementById("sede-select");
  const detailsContainer = document.getElementById("sede-details");
  const roomSelect = document.getElementById("space-room");
  const bookingForm = document.getElementById("space-booking-form");

  // Fecha mínima hoy
  document.getElementById("space-date").valueAsDate = new Date();

  const renderSedeInfo = () => {
    const sede = SEDES_DATA[sedeSelect.value];
    roomSelect.innerHTML = "";

    let salasHtml = "";
    sede.salas.forEach(sala => {
      const libres = sala.capacidad - sala.ocupados;
      const estado = libres > 0 ? `${libres} cupos libres` : "COMPLETO";
      salasHtml += `
        <div class="info-pill">
          <strong>${sala.nombre}</strong><br/>
          Estado: <strong>${estado}</strong> (${sala.ocupados}/${sala.capacidad})<br/>
          Tiempo máx. permitido: <strong>${sala.maxTiempo}</strong>
        </div>
      `;

      if (libres > 0) {
        const opt = document.createElement("option");
        opt.value = sala.nombre;
        opt.textContent = `${sala.nombre} (${libres} espacios libres - Máx ${sala.maxTiempo})`;
        roomSelect.appendChild(opt);
      }
    });

    detailsContainer.innerHTML = `
      <div class="info-pill">
        <strong>Horario de Sede:</strong><br/>${sede.horario}
      </div>
      <div class="info-pill">
        <strong>Condiciones de Préstamo:</strong><br/>${sede.condiciones}
      </div>
      ${salasHtml}
    `;
  };

  sedeSelect.addEventListener("change", renderSedeInfo);
  renderSedeInfo();

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!roomSelect.value) {
      alert("No hay salas disponibles en esta sede en este momento.");
      return;
    }

    const sedeNombre = SEDES_DATA[sedeSelect.value].nombre;
    const nuevaReserva = {
      tipo: "Sala de Lectura",
      titulo: `${roomSelect.value} (${document.getElementById("space-group-size").value} personas)`,
      sede: sedeNombre,
      fechaReserva: document.getElementById("space-date").value,
      fechaEntrega: `Duración: ${document.getElementById("space-duration").value}`
    };

    const lista = getUserReservations();
    lista.push(nuevaReserva);
    saveUserReservations(lista);
    renderUserReservations();
    alert("¡Espacio de lectura reservado con éxito!");
  });
}

// 5. Catálogo con Etiquetas de Género y Buscador
function initCatalogAndSearch() {
  const catalogGrid = document.getElementById("catalog-grid");
  const searchInput = document.getElementById("search-input");
  const searchResults = document.getElementById("search-results");

  const createBookCard = (libro) => {
    const div = document.createElement("div");
    div.className = "book-card";
    div.innerHTML = `
      <div>
        <span class="tag-badge">${libro.genero}</span>
        <h3>${libro.titulo}</h3>
        <p><strong>Autor:</strong> ${libro.autor}</p>
        <p><small>${libro.sinopsis}</small></p>
      </div>
      <div>
        <p><strong>Sede:</strong> ${libro.sede} (${libro.disponibles} disp.)</p>
        <button type="button" class="btn-accent reserve-book-btn" data-id="${libro.id}">
          Reservar Ejemplar
        </button>
      </div>
    `;
    return div;
  };

  const renderBooks = (container, list) => {
    container.innerHTML = "";
    list.forEach(libro => container.appendChild(createBookCard(libro)));
  };

  renderBooks(catalogGrid, CATALOGO_LIBROS);

  // Filtros de género
  document.querySelectorAll(".genre-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".genre-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const genre = btn.dataset.genre;
      const filtered = genre === "todos"
        ? CATALOGO_LIBROS
        : CATALOGO_LIBROS.filter(b => b.genero === genre);
      renderBooks(catalogGrid, filtered);
    });
  });

  // Buscador en vivo
  searchInput.addEventListener("input", () => {
    const q = searchInput.value.toLowerCase().trim();
    if (!q) {
      searchResults.innerHTML = "";
      return;
    }
    const matches = CATALOGO_LIBROS.filter(b =>
      b.titulo.toLowerCase().includes(q) ||
      b.autor.toLowerCase().includes(q) ||
      b.genero.toLowerCase().includes(q)
    );
    renderBooks(searchResults, matches);
  });

  // Delegación de eventos para reservar libro
  document.body.addEventListener("click", (e) => {
    if (e.target.classList.contains("reserve-book-btn")) {
      const bookId = Number(e.target.dataset.id);
      const book = CATALOGO_LIBROS.find(b => b.id === bookId);
      if (book) {
        const hoy = new Date();
        const entrega = new Date();
        entrega.setDate(hoy.getDate() + 14);

        const lista = getUserReservations();
        lista.push({
          tipo: "Libro",
          titulo: `${book.titulo} [${book.genero}]`,
          sede: book.sede,
          fechaReserva: hoy.toISOString().split("T")[0],
          fechaEntrega: entrega.toISOString().split("T")[0]
        });
        saveUserReservations(lista);
        renderUserReservations();
        alert(`Libro "${book.titulo}" reservado en ${book.sede}.`);
      }
    }
  });
}

// 6. Detección IA por Cámara o Galería
function initAIDetection() {
  const previewBox = document.getElementById("ai-preview-container");
  const previewImg = document.getElementById("ai-preview-img");
  const output = document.getElementById("ai-analysis-output");

  const handleImageFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      previewImg.src = ev.target.result;
      previewBox.classList.remove("hidden");

      // Simulación de análisis visual IA sobre el catálogo real
      const detected = CATALOGO_LIBROS[Math.floor(Math.random() * CATALOGO_LIBROS.length)];
      output.innerHTML = `
        <span class="tag-badge">IA Detectada · ${detected.genero}</span>
        <h3>${detected.titulo}</h3>
        <p><strong>Autor:</strong> ${detected.autor}</p>
        <p>${detected.sinopsis}</p>
        <p><strong>Disponibilidad confirmada:</strong> ${detected.sede} (${detected.disponibles} ejemplares)</p>
        <button type="button" class="btn-accent reserve-book-btn" data-id="${detected.id}">
          Reservar este libro ahora
        </button>
      `;
    };
    reader.readAsDataURL(file);
  };

  document.getElementById("ai-gallery-input").addEventListener("change", (e) => handleImageFile(e.target.files[0]));
  document.getElementById("ai-camera-input").addEventListener("change", (e) => handleImageFile(e.target.files[0]));
}

// 7. Renderizado de Reservas del Usuario y Consultas
function renderUserReservations() {
  const container = document.getElementById("user-reservations-list");
  const list = getUserReservations();

  if (list.length === 0) {
    container.innerHTML = `<p>No tienes reservas registradas bajo la cuenta <strong>${currentUser}</strong>.</p>`;
    return;
  }

  container.innerHTML = list.map((item, idx) => `
    <div class="reservation-item">
      <span class="tag-badge">${item.tipo}</span>
      <h4>${item.titulo}</h4>
      <p><strong>Sede:</strong> ${item.sede}</p>
      <p><strong>Fecha de reserva:</strong> ${item.fechaReserva}</p>
      <p><strong>Fecha de entrega / límite:</strong> ${item.fechaEntrega}</p>
      <button type="button" class="btn-secondary" onclick="cancelReservation(${idx})">Cancelar</button>
    </div>
  `).join("");
}

window.cancelReservation = function(index) {
  const list = getUserReservations();
  list.splice(index, 1);
  saveUserReservations(list);
  renderUserReservations();
};

function initInquiries() {
  const form = document.getElementById("inquiry-form");
  const feedback = document.getElementById("inquiry-feedback");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const sede = document.getElementById("inquiry-sede").value;
    feedback.textContent = `✓ Consulta enviada a ${sede} a nombre de ${currentUser}. Tiempo estimado de respuesta: 15 min.`;
    form.reset();
  });
}
