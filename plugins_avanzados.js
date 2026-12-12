// 🔌 PLUGINS AVANZADOS - APIs gratuitas para potenciar la Polis
(function() {
    console.log("🔌 Plugins avanzados cargados.");

    // 1. OpenLibrary API (libros y autores)
    async function buscarLibrosOpenLibrary(query) {
        try {
            // 1. Buscamos libros con más campos
            const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=5&fields=key,title,author_name,first_publish_year,cover_i,edition_count,subject,ia,ebook_access`;
            const resp = await fetch(url);
            const data = await resp.json();
            
            if (!data.docs || data.docs.length === 0) {
                throw new Error('No se encontraron libros');
            }

            // 2. Mapeamos los resultados con datos enriquecidos
            const libros = data.docs.map(l => ({
                titulo: l.title || 'Sin título',
                autores: l.author_name?.join(', ') || 'Anónimo',
                año: l.first_publish_year || 'N/A',
                // Portada (si existe)
                portada: l.cover_i ? `https://covers.openlibrary.org/b/id/${l.cover_i}-M.jpg` : null,
                // Número de ediciones
                ediciones: l.edition_count || 0,
                // Temas principales
                temas: (l.subject || []).slice(0, 3),
                // Acceso al libro (si está en Internet Archive)
                urlLectura: l.ia?.[0] ? `https://archive.org/details/${l.ia[0]}` : null,
                // Clave de OpenLibrary para más info
                key: l.key
            }));

            return libros;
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


    // 📚 Renderizar libros en un panel flotante
    function mostrarLibrosEnPanel(libros) {
        if (!libros || libros.length === 0) return;

        // Eliminar panel anterior si existe
        const panelViejo = document.getElementById('panel-libros');
        if (panelViejo) panelViejo.remove();

        // Crear el panel
        const panel = document.createElement('div');
        panel.id = 'panel-libros';
        panel.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 90%;
            max-width: 600px;
            max-height: 80vh;
            overflow-y: auto;
            background: #0f172a;
            border: 2px solid #c9a53b;
            border-radius: 12px;
            padding: 20px;
            z-index: 10001;
            box-shadow: 0 0 30px rgba(201, 165, 59, 0.5);
            color: #e2e8f0;
            font-family: 'Inter', sans-serif;
        `;

        let html = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                <h2 style="margin: 0; color: #c9a53b;">📚 Biblioteca de Open Library</h2>
                <button id="cerrarPanelLibros" style="background: #ef4444; color: white; border: none; border-radius: 50%; width: 30px; height: 30px; cursor: pointer; font-size: 1rem;">✕</button>
            </div>
            <p style="color: #94a3b8; font-size: 0.85rem; margin-bottom: 15px;">Resultados de la búsqueda. Haz clic en un libro para ver más detalles.</p>
        `;

        libros.forEach(libro => {
            html += `
                <div style="background: #1e293b; border-radius: 8px; padding: 12px; margin-bottom: 10px; display: flex; gap: 12px; align-items: flex-start; border-left: 4px solid #3b82f6;">
                    ${libro.portada ? `<img src="${libro.portada}" alt="Portada" style="width: 60px; height: 90px; object-fit: cover; border-radius: 4px;">` : '<div style="width: 60px; height: 90px; background: #334155; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #64748b;">📖</div>'}
                    <div style="flex: 1;">
                        <h3 style="margin: 0 0 5px 0; font-size: 1rem; color: #e2e8f0;">${libro.titulo}</h3>
                        <p style="margin: 0; font-size: 0.8rem; color: #94a3b8;">✍️ ${libro.autores} · 📅 ${libro.año}</p>
                        ${libro.temas.length > 0 ? `<p style="margin: 5px 0 0 0; font-size: 0.75rem; color: #c9a53b;">🏷️ ${libro.temas.join(', ')}</p>` : ''}
                        ${libro.urlLectura ? `<a href="${libro.urlLectura}" target="_blank" style="color: #10b981; font-size: 0.75rem; text-decoration: none;">📖 Leer en Archive.org</a>` : ''}
                    </div>
                </div>
            `;
        });

        panel.innerHTML = html;
        document.body.appendChild(panel);

        // Evento para cerrar
        document.getElementById('cerrarPanelLibros').onclick = () => panel.remove();
    }

    // Exponer globalmente
    window.PluginsAvanzados = {
        buscarLibrosOpenLibrary,
        buscarPapersCrossref,
        buscarReposGitHub,
        buscarUsuarioGitHub,
        obtenerClima,
        mostrarLibrosEnPanel
    };

    // Ejemplo: cada 5 minutos, mostrar el clima actual en la consola
    setInterval(async () => {
        const clima = await obtenerClima();
        if (clima) {
            console.log(`🌡️ Clima en ${clima.ciudad}: ${clima.temperatura}°C, viento ${clima.viento} km/h`);
        }
    }, 300000);
})();
