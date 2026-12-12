// 🔌 PLUGINS AVANZADOS - APIs gratuitas para potenciar la Polis
(function() {
    console.log("🔌 Plugins avanzados cargados.");

    // 1. OpenLibrary API (libros y autores)
    async function buscarLibrosOpenLibrary(query) {
        try {
            const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=5`;
            const resp = await fetch(url);
            const data = await resp.json();
            return (data.docs || []).map(l => ({
                titulo: l.title,
                autores: l.author_name?.join(', ') || 'Anónimo',
                año: l.first_publish_year || 'N/A'
            }));
        } catch (e) {
            console.warn("OpenLibrary no disponible:", e.message);
            return [];
        }
    }

    // 2. Crossref API (papers académicos)
    async function buscarPapersCrossref(query) {
        try {
            const url = `https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=5`;
            const resp = await fetch(url);
            const data = await resp.json();
            return (data.message?.items || []).map(p => ({
                titulo: p.title?.[0] || 'Sin título',
                doi: p.DOI || 'N/A',
                año: p.published?.['date-parts']?.[0]?.[0] || 'N/A'
            }));
        } catch (e) {
            console.warn("Crossref no disponible:", e.message);
            return [];
        }
    }

    // 3. GitHub API (repositorios)
    async function buscarReposGitHub(query) {
        try {
            const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=5`;
            const resp = await fetch(url);
            const data = await resp.json();
            return (data.items || []).map(r => ({
                nombre: r.full_name,
                estrellas: r.stargazers_count,
                url: r.html_url
            }));
        } catch (e) {
            console.warn("GitHub no disponible:", e.message);
            return [];
        }
    }

    // 4. GitHub API (usuarios)
    async function buscarUsuarioGitHub(username) {
        try {
            const url = `https://api.github.com/users/${encodeURIComponent(username)}`;
            const resp = await fetch(url);
            if (!resp.ok) return null;
            const data = await resp.json();
            return {
                nombre: data.name || data.login,
                bio: data.bio || 'Sin biografía',
                seguidores: data.followers,
                repos: data.public_repos
            };
        } catch (e) {
            console.warn("GitHub API no disponible:", e.message);
            return null;
        }
    }

    // 5. Open-Meteo API (clima actual en la Polis)
    async function obtenerClima(ciudad = 'Quito') {
        try {
            // Coordenadas aproximadas de Quito: -0.18, -78.46
            const url = `https://api.open-meteo.com/v1/forecast?latitude=-0.18&longitude=-78.46&current_weather=true&hourly=temperature_2m,relative_humidity_2m`;
            const resp = await fetch(url);
            const data = await resp.json();
            const cw = data.current_weather;
            return {
                temperatura: cw.temperature,
                viento: cw.windspeed,
                clima: cw.weathercode,
                ciudad
            };
        } catch (e) {
            console.warn("Open-Meteo no disponible:", e.message);
            return null;
        }
    }

    // Exponer globalmente
    window.PluginsAvanzados = {
        buscarLibrosOpenLibrary,
        buscarPapersCrossref,
        buscarReposGitHub,
        buscarUsuarioGitHub,
        obtenerClima
    };

    // Ejemplo: cada 5 minutos, mostrar el clima actual en la consola
    setInterval(async () => {
        const clima = await obtenerClima();
        if (clima) {
            console.log(`🌡️ Clima en ${clima.ciudad}: ${clima.temperatura}°C, viento ${clima.viento} km/h`);
        }
    }, 300000);
})();
