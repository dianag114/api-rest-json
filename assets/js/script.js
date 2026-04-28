class API {
    async buscarCanciones(query) {
        // proxy para evitar CORS
        const url = `https://cors-anywhere.herokuapp.com/https://api.deezer.com/search?q=${query}`;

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

    mostrarResultados(canciones, query) {
        const lista = document.getElementById("lista");
        lista.innerHTML = "";

        if (!canciones || canciones.length === 0) {
            lista.innerHTML = "<div class='list-group-item'>No hay resultados</div>";
            return;
        }

        canciones.slice(0, 15).forEach(cancion => {
            const item = document.createElement("div");
            item.className = "list-group-item list-group-item-dark";

            item.textContent = `${cancion.title} - ${cancion.artist.name}`;

            item.onclick = () => {
                document.getElementById("busqueda").value = cancion.title;
                this.cancionSeleccionada = cancion;
                lista.innerHTML = "";
            };

            lista.appendChild(item);
        });
    }

    mostrarCancion(cancion) {
        const contenedor = document.getElementById("resultado");

        contenedor.innerHTML = `
            <div class="card p-4 bg-dark text-white shadow">
                <h4 class="text-success">${cancion.title}</h4>
                <p>${cancion.artist.name}</p>

                <img src="${cancion.album.cover_medium}" class="img-fluid mb-3">

                <audio controls>
                    <source src="${cancion.preview}" type="audio/mpeg">
                </audio>
            </div>
        `;
    }

    mostrarIP(ip) {
        document.getElementById("ip").textContent = `Tu IP: ${ip}`;
    }
}

const api = new API();
const ui = new UI();

let timeout = null;

// 🔍 AUTOCOMPLETE DESDE 1 LETRA
document.getElementById("busqueda").addEventListener("input", (e) => {
    clearTimeout(timeout);

    const query = e.target.value.trim().toLowerCase();
    const lista = document.getElementById("lista");

    if (query.length < 1) {
        lista.innerHTML = "";
        return;
    }

    timeout = setTimeout(async () => {
        try {
            const data = await api.buscarCanciones(query);

            console.log(data);

            // 🔥 FILTRAR por inicio de palabra
            const filtradas = data.data.filter(cancion =>
                cancion.title.toLowerCase().startsWith(query)
            );

            ui.mostrarResultados(filtradas, query);

        } catch (error) {
            console.error("Error:", error);
        }
    }, 400);
});

// 🎵 BOTÓN
document.getElementById("buscar").addEventListener("click", () => {
    if (!ui.cancionSeleccionada) {
        alert("Selecciona una canción de la lista");
        return;
    }

    ui.mostrarCancion(ui.cancionSeleccionada);
});

// 🌐 IP
document.addEventListener("DOMContentLoaded", async () => {
    const ipData = await api.obtenerIP();
    ui.mostrarIP(ipData.ip);
});