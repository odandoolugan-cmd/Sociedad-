// 🔌 PLUGINS NUEVOS - Autonomía y Feedback enriquecido
(function() {
    console.log("🔌 Plugins nuevos cargados.");

    // 1. Wikidata API (datos estructurados de filósofos)
    async function buscarWikidata(entidad) {
        try {
            // Buscar la entidad por nombre
            const searchUrl = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(entidad)}&language=es&format=json&origin=*`;
            const searchResp = await fetch(searchUrl);
            const searchData = await searchResp.json();
            
            if (!searchData.search || searchData.search.length === 0) return null;
            
            const id = searchData.search[0].id;
            
            // Obtener los datos de la entidad
            const entityUrl = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${id}&format=json&origin=*`;
            const entityResp = await fetch(entityUrl);
            const entityData = await entityResp.json();
            
            return { id, data: entityData.entities[id] };
        } catch (e) {
            console.warn("Wikidata no disponible:", e.message);
            return null;
        }
    }

    // 2. TheMealDB API (recetas para el banquete de la Polis)
    async function buscarReceta() {
        try {
            const resp = await fetch('https://www.themealdb.com/api/json/v1/1/random.php');
            const data = await resp.json();
            const meal = data.meals[0];
            return {
                nombre: meal.strMeal,
                categoria: meal.strCategory,
                area: meal.strArea,
                instrucciones: meal.strInstructions.substring(0, 200) + '...',
                imagen: meal.strMealThumb
            };
        } catch (e) {
            console.warn("TheMealDB no disponible:", e.message);
            return null;
        }
    }

    // 3. CoinGecko API (economía de la Polis)
    async function obtenerCripto(moneda = 'bitcoin') {
        try {
            const resp = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${moneda}&vs_currencies=usd&include_24hr_change=true`);
            const data = await resp.json();
            return data[moneda] || null;
        } catch (e) {
            console.warn("CoinGecko no disponible:", e.message);
            return null;
        }
    }

    // 4. Open-Meteo API (clima de la Polis)
    async function obtenerClima(ciudad = 'Quito') {
        try {
            const url = `https://api.open-meteo.com/v1/forecast?latitude=-0.18&longitude=-78.46&current_weather=true`;
            const resp = await fetch(url);
            const data = await resp.json();
            return { temperatura: data.current_weather.temperature, viento: data.current_weather.windspeed, ciudad };
        } catch (e) {
            console.warn("Open-Meteo no disponible:", e.message);
            return null;
        }
    }

    // 5. GitHub API (repositorios de la Polis)
    async function buscarReposGitHub(query) {
        try {
            const resp = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=3`);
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

    // 6. Función para inyectar estos datos en el NLP
    async function enriquecerNLP() {
        const [clima, cripto, receta, repos] = await Promise.all([
            obtenerClima(),
            obtenerCripto(),
            buscarReceta(),
            buscarReposGitHub('filosofia')
        ]);

        // Guardar los datos en window para que el NLP los use
        window.DATOS_POLIS = {
            clima: clima ? `${clima.temperatura}°C` : 'N/A',
            cripto: cripto ? `$${cripto.usd}` : 'N/A',
            receta: receta ? receta.nombre : 'N/A',
            repos: repos.length
        };

        console.log('📊 Datos de la Polis:', window.DATOS_POLIS);
        
        // Actualizar el DOM si el panel existe
        const climaEl = document.getElementById('polisClima');
        const criptoEl = document.getElementById('polisCripto');
        const recetaEl = document.getElementById('polisReceta');
        const reposEl = document.getElementById('polisRepos');
        
        if (climaEl) climaEl.textContent = window.DATOS_POLIS.clima;
        if (criptoEl) criptoEl.textContent = window.DATOS_POLIS.cripto;
        if (recetaEl) recetaEl.textContent = window.DATOS_POLIS.receta;
        if (reposEl) reposEl.textContent = window.DATOS_POLIS.repos;
        
        console.log('✅ Panel de datos de la Polis actualizado.');
    }

    // Exponer globalmente
    window.PluginsNuevos = {
        buscarWikidata,
        buscarReceta,
        obtenerCripto,
        obtenerClima,
        buscarReposGitHub,
        enriquecerNLP
    };

    // Ejecutar enriquecimiento cada 5 minutos
    // Ejecutar al inicio (después de 3 segundos)
    setTimeout(enriquecerNLP, 3000);
    
    // Actualizar cada 5 minutos (300000 ms)
    setInterval(enriquecerNLP, 300000);
    
    console.log("🔄 Datos de la Polis se actualizarán cada 5 minutos.");
})();
