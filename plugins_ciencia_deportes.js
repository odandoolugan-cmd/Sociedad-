// 🌍🔬🏆 PLUGINS DE GEOGRAFÍA, CIENCIA Y DEPORTES
(function() {
    console.log("🌍🔬🏆 Plugins de geografía, ciencia y deportes cargados.");

    // 1. REST Countries API (geografía mundial)
    async function obtenerPais(pais) {
        try {
            const url = `https://restcountries.com/v3.1/name/${encodeURIComponent(pais)}?fields=name,capital,region,population,flags,currencies,languages`;
            const resp = await fetch(url);
            const data = await resp.json();
            if (!data || data.length === 0) throw new Error('País no encontrado');
            const p = data[0];
            return {
                nombre: p.name.common,
                capital: p.capital?.[0] || 'N/A',
                region: p.region || 'N/A',
                poblacion: p.population || 0,
                bandera: p.flags?.png || null,
                moneda: Object.values(p.currencies || {})[0]?.name || 'N/A',
                idioma: Object.values(p.languages || {})[0] || 'N/A'
            };
        } catch (e) {
            console.warn("REST Countries no disponible:", e.message);
            return null;
        }
    }

    // 2. Open Notify API (astronomía y espacio)
    async function obtenerAstronautas() {
        try {
            const resp = await fetch('http://api.open-notify.org/astros.json');
            const data = await resp.json();
            return { numero: data.number, personas: data.people.map(p => p.name) };
        } catch (e) {
            console.warn("Open Notify no disponible:", e.message);
            return null;
        }
    }

    // 3. NASA API (imagen astronómica del día)
    async function obtenerImagenNASA() {
        try {
            // Usamos la DEMO_KEY de NASA (gratuita y sin límite estricto)
            const resp = await fetch('https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY');
            const data = await resp.json();
            return {
                titulo: data.title,
                descripcion: data.explanation.substring(0, 200) + '...',
                imagen: data.url,
                fecha: data.date
            };
        } catch (e) {
            console.warn("NASA no disponible:", e.message);
            return null;
        }
    }

    // 4. Open Trivia DB (trivia y ciencia)
    async function obtenerPreguntaCiencia() {
        try {
            const resp = await fetch('https://opentdb.com/api.php?amount=1&category=17&type=multiple');
            const data = await resp.json();
            if (data.response_code !== 0) throw new Error('Sin preguntas');
            const q = data.results[0];
            return {
                pregunta: q.question,
                respuestas: [...q.incorrect_answers, q.correct_answer].sort(() => Math.random() - 0.5),
                correcta: q.correct_answer
            };
        } catch (e) {
            console.warn("Open Trivia no disponible:", e.message);
            return null;
        }
    }

    // 5. Football Data API (deportes: fútbol)
    async function obtenerEquipoFutbol(nombre) {
        try {
            // TheSportsDB (API gratuita con clave "3" para pruebas)
            const url = `https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=${encodeURIComponent(nombre)}`;
            const resp = await fetch(url);
            const data = await resp.json();
            if (!data.teams || data.teams.length === 0) throw new Error('Equipo no encontrado');
            const t = data.teams[0];
            return {
                nombre: t.strTeam,
                liga: t.strLeague,
                estadio: t.strStadium,
                fundado: t.intFormedYear,
                escudo: t.strTeamBadge
            };
        } catch (e) {
            console.warn("TheSportsDB no disponible:", e.message);
            return null;
        }
    }

    // 6. API de Baloncesto (TheSportsDB)
    async function obtenerEquipoBaloncesto(nombre) {
        try {
            const url = `https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=${encodeURIComponent(nombre)}`;
            const resp = await fetch(url);
            const data = await resp.json();
            if (!data.teams || data.teams.length === 0) throw new Error('Equipo no encontrado');
            const t = data.teams[0];
            return {
                nombre: t.strTeam,
                liga: t.strLeague,
                estadio: t.strStadium,
                fundado: t.intFormedYear,
                escudo: t.strTeamBadge
            };
        } catch (e) {
            console.warn("TheSportsDB no disponible:", e.message);
            return null;
        }
    }

    // Exponer globalmente
    window.PluginsCienciaDeportes = {
        obtenerPais,
        obtenerAstronautas,
        obtenerImagenNASA,
        obtenerPreguntaCiencia,
        obtenerEquipoFutbol,
        obtenerEquipoBaloncesto
    };

    // Ejemplo: cada 10 minutos, mostrar la imagen de la NASA en la consola
    setInterval(async () => {
        const nasa = await obtenerImagenNASA();
        if (nasa) {
            console.log(`🚀 Imagen NASA del ${nasa.fecha}: "${nasa.titulo}" — ${nasa.imagen}`);
        }
    }, 600000);
})();
