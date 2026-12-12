// 🔌 PLUGINS EXTRA - APIs gratuitas sin clave
(function() {
    console.log("🔌 Plugins extra cargados.");

    // 1. Wikipedia API (definiciones y biografías)
    async function buscarWikipedia(tema) {
        try {
            // 1. Primero buscamos el ID de la página
            const searchUrl = `https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(tema)}&format=json&origin=*`;
            const searchResp = await fetch(searchUrl);
            const searchData = await searchResp.json();
            
            if (!searchData.query?.search?.length) {
                throw new Error('No se encontraron resultados');
            }
            
            const pageId = searchData.query.search[0].pageid;
            
            // 2. Ahora obtenemos el extracto con el ID
            const extractUrl = `https://es.wikipedia.org/w/api.php?action=query&prop=extracts&pageids=${pageId}&format=json&origin=*&explaintext=1`;
            const extractResp = await fetch(extractUrl);
            const extractData = await extractResp.json();
            
            const pages = extractData.query.pages;
            const extracto = pages[pageId]?.extract || '';
            
            // 3. Limitar el extracto a 1000 caracteres
            return extracto.substring(0, 1000) + (extracto.length > 1000 ? '...' : '');
        } catch (e) {
            console.warn("Wikipedia no disponible:", e.message);
            return '';
        }
    }

    // 2. Datamuse API (sinónimos, antónimos y rimas)
    async function buscarDatamuse(palabra, tipo = 'syn') {
        try {
            const url = `https://api.datamuse.com/words?rel_${tipo}=${encodeURIComponent(palabra)}&max=10`;
            const resp = await fetch(url);
            const data = await resp.json();
            return data.map(w => w.word);
        } catch (e) {
            console.warn("Datamuse no disponible:", e.message);
            return [];
        }
    }

    // 3. LanguageTool API (corrección gramatical ampliada)
    async function corregirTexto(texto) {
        try {
            const formData = new URLSearchParams();
            formData.append('text', texto.substring(0, 2000));
            formData.append('language', 'es');
            const url = 'https://api.languagetool.org/v2/check';
            const resp = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: formData.toString()
            });
            const data = await resp.json();
            return data.matches || [];
        } catch (e) {
            console.warn("LanguageTool no disponible:", e.message);
            return [];
        }
    }

    // 4. ZenQuotes API (citas estoicas y filosóficas)
    async function buscarCitaEstoica() {
        try {
            const url = 'https://zenquotes.io/api/random';
            const resp = await fetch(url);
            const data = await resp.json();
            return { texto: data[0].q, autor: data[0].a };
        } catch (e) {
            console.warn("ZenQuotes no disponible:", e.message);
            return null;
        }
    }

    // 5. HackerNews API (noticias tecnológicas)
    async function buscarNoticiasTech() {
        try {
            const url = 'https://hacker-news.firebaseio.com/v0/topstories.json';
            const resp = await fetch(url);
            const ids = await resp.json();
            const noticias = await Promise.all(
                ids.slice(0, 3).map(id => 
                    fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)
                    .then(r => r.json())
                )
            );
            return noticias.map(n => ({ titulo: n.title, url: n.url }));
        } catch (e) {
            console.warn("HackerNews no disponible:", e.message);
            return [];
        }
    }

    // Exponer globalmente
    window.PluginsExtra = {
        buscarWikipedia,
        buscarDatamuse,
        corregirTexto,
        buscarCitaEstoica,
        buscarNoticiasTech
    };

    // Ejemplo: cada 2 minutos, obtener una noticia tecnológica
    setInterval(async () => {
        const noticias = await buscarNoticiasTech();
        if (noticias.length > 0) {
            console.log(`📰 Noticia Tech: "${noticias[0].titulo}" — ${noticias[0].url}`);
        }
    }, 120000);
})();
