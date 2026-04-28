class API {
    async buscarCanciones(query) {
        const url = `https://api.lyrics.ovh/suggest/${query}`;
        const res = await fetch(url);
        return await res.json();
    }

    async obtenerLetra(artista, cancion) {
        const url = `https://api.lyrics.ovh/v1/${artista}/${cancion}`;
        const res = await fetch(url);
        return await res.json();
    }

    async obtenerIP() {
        const res = await fetch("https://api.ipify.org?format=json");
        return await res.json();
    }
}

class UI {
    constructor() {
        this.cancionSeleccionada = null;
    }

    mostrarResultados(canciones) {
        const lista = document.getElementById("lista");
        lista.innerHTML = "";

        if (!canciones) return;

        canciones.slice(0, 10).forEach(c => {
            const item = document.createElement("div");
            item.className = "list-group-item list-group-item-dark";
            item.textContent = `${c.title} - ${c.artist.name}`;

            item.onclick = () => {
                document.getElementById("busqueda").value = c.title;
                this.cancionSeleccionada = {
                    artista: c.artist.name,
                    titulo: c.title
                };
                lista.innerHTML = "";
            };

            lista.appendChild(item);
        });
    }

    mostrarLetra(data) {
        const contenedor = document.getElementById("resultado");

        if (data.lyrics) {
            contenedor.innerHTML = `
                <div class="card p-4 bg-dark text-white shadow">
                    <h4 class="text-success">Letra</h4>
                    <p>${data.lyrics}</p>
                </div>
            `;
        } else {
            contenedor.innerHTML = "<p>No se encontró la letra</p>";
        }
    }

    mostrarIP(ip) {
        document.getElementById("ip").textContent = `Tu IP: ${ip}`;
    }
}

const api = new API();
const ui = new UI();

let timeout = null;

// 🔍 BUSCADOR (desde 1 letra)
document.getElementById("busqueda").addEventListener("input", (e) => {
    clearTimeout(timeout);

    const query = e.target.value.trim();

    if (query.length < 1) {
        document.getElementById("lista").innerHTML = "";
        return;
    }

    timeout = setTimeout(async () => {
        const data = await api.buscarCanciones(query);
        ui.mostrarResultados(data.data);
    }, 400);
});

// 🎵 BOTÓN
document.getElementById("buscar").addEventListener("click", async () => {
    if (!ui.cancionSeleccionada) {
        alert("Selecciona una canción de la lista");
        return;
    }

    const { artista, titulo } = ui.cancionSeleccionada;

    const data = await api.obtenerLetra(artista, titulo);
    ui.mostrarLetra(data);
});

// 🌐 IP
document.addEventListener("DOMContentLoaded", async () => {
    const ipData = await api.obtenerIP();
    ui.mostrarIP(ipData.ip);
});