// 👉 Conectar con el servidor
const socket = io();

// 👉 Audio global
let adminAudio;

function initAdminAudio() {
  adminAudio = new Audio("/sonido-timbre.mp3");
  adminAudio.preload = "auto";
}

// 👉 Evento en tiempo real: nuevo timbre
socket.on("nuevo-timbre", (data) => {
  // Alerta visual inmediata
  const alerta = document.createElement("div");
  alerta.className = "alerta-timbre";
  alerta.innerHTML = `
    🔔 ¡Están llamando! Usuario: <strong>${data.usuario}</strong>
  `;
  document.body.prepend(alerta);

  // 🔊 Reproducir sonido si está habilitado
  if (localStorage.getItem("sonidoHabilitadoAdmin") === "true") {
    adminAudio.currentTime = 0;
    adminAudio.play().catch(() => {});
  }

  // Refrescar lista de pendientes automáticamente
  cargarPendientes();

  // Quitar alerta después de unos segundos
  setTimeout(() => alerta.remove(), 5000);
});

// 👉 Cargar timbres pendientes
async function cargarPendientes() {
  const res = await fetch("/pendientes");
  const timbres = await res.json();

  const contenedor = document.getElementById("pendientes");
  contenedor.innerHTML = "";

  if (timbres.length === 0) {
    contenedor.innerHTML = "<p>No hay timbres pendientes ✅</p>";
    return;
  }

  timbres.forEach(t => {
    const card = document.createElement("div");
    card.className = "timbre-card";
    card.innerHTML = `
      <div>
        <strong>${t.usuario}</strong><br/>
        🕒 ${new Date(t.fecha).toLocaleString("es-AR")}
      </div>
      <button class="btn">Atender</button>
    `;
    card.querySelector("button").onclick = async () => {
      await fetch(`/atender/${t.id}`, { method: "PUT" });
      await cargarPendientes();
    };
    contenedor.appendChild(card);
  });
}

// 👉 Cargar configuración de timbres
async function cargarConfig() {
  const res = await fetch("/config-timbres");
  const timbres = await res.json();

  const contenedor = document.getElementById("config");
  contenedor.innerHTML = "";

  timbres.forEach(t => {
    const card = document.createElement("div");
    card.className = "timbre-card";
    card.innerHTML = `
      <div>
        <strong>${t.nombre}</strong> 
        <span>Estado: ${t.activo ? "✅ Activo" : "❌ Inactivo"}</span>
      </div>
      <button class="btn">${t.activo ? "Desactivar" : "Activar"}</button>
      <button class="btn" style="background:#e53935">Eliminar</button>
    `;

    // Activar/Desactivar
    card.querySelectorAll("button")[0].onclick = async () => {
      await fetch(`/config-timbres/${t.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activo: !t.activo })
      });
      await cargarConfig();
    };

    // Eliminar
    card.querySelectorAll("button")[1].onclick = async () => {
      await fetch(`/config-timbres/${t.id}`, { method: "DELETE" });
      await cargarConfig();
    };

    contenedor.appendChild(card);
  });

  // Formulario para agregar nuevo timbre
  const form = document.createElement("div");
  form.innerHTML = `
    <input id="nuevoTimbre" placeholder="Nombre del timbre" />
    <button class="btn">Agregar</button>
  `;
  form.querySelector("button").onclick = async () => {
    const nombre = document.getElementById("nuevoTimbre").value;
    if (!nombre) return;
    await fetch("/config-timbres", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre })
    });
    await cargarConfig();
  };
  contenedor.appendChild(form);
}

// 👉 Inicialización al cargar la página
window.addEventListener("DOMContentLoaded", () => {
  initAdminAudio();
  cargarPendientes();
  cargarConfig();

const btn = document.getElementById("habilitarSonidoAdmin");
if (btn) {
  btn.addEventListener("click", async () => {
    const habilitado = localStorage.getItem("sonidoHabilitadoAdmin") === "true";

    if (habilitado) {
      // 🔇 Desactivar sonido
      localStorage.setItem("sonidoHabilitadoAdmin", "false");
      btn.textContent = "🔇 Sonido deshabilitado";
      btn.classList.remove("activo");
    } else {
      // 🔊 Habilitar sonido
      try {
        await adminAudio.play();
        adminAudio.pause();
        adminAudio.currentTime = 0;
        localStorage.setItem("sonidoHabilitadoAdmin", "true");
        btn.textContent = "✅ Sonido habilitado";
        btn.classList.add("activo");
      } catch {
        console.warn("El navegador bloqueó el sonido. Tocá el botón de nuevo.");
      }
    }
  });

  // Estado inicial según localStorage
  if (localStorage.getItem("sonidoHabilitadoAdmin") === "true") {
    btn.textContent = "✅ Sonido habilitado";
    btn.classList.add("activo");
  } else {
    btn.textContent = "🔇 Sonido deshabilitado"; 
  } 
} 
});