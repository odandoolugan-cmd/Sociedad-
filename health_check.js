// 🩺 HEALTH CHECK: Monitoreo silencioso de CDNs en segundo plano
(function() {
    console.log("🩺 Health Check iniciado. Monitoreando CDNs en segundo plano.");

    const cdnUrls = {
        'WikiQ': 'https://es.wikiquote.org/w/api.php?action=query&format=json&meta=siteinfo',
        'OpenLib': 'https://openlibrary.org/search.json?q=philosophy&limit=1',
        'Stanford': 'https://es.wikipedia.org/w/api.php?action=query&format=json&meta=siteinfo',
        'Semantic': 'https://api.semanticscholar.org/graph/v1/paper/search?query=philosophy&limit=1',
        'Wikipedia': 'https://es.wikipedia.org/w/api.php?action=query&format=json&meta=siteinfo',
        'Wikidata': 'https://www.wikidata.org/w/api.php?action=wbgetentities&ids=Q42&format=json',
        'Gutendex': 'https://gutendex.com/books?search=philosophy',
        'OpenAlex': 'https://api.openalex.org/works?search=philosophy&per-page=1',
        'Crossref': 'https://api.crossref.org/works?query=philosophy&rows=1',
        'PhilPapers': 'https://philpapers.org/',
        'SEP': 'https://plato.stanford.edu/',
        'IEP': 'https://iep.utm.edu/',
        'Archive': 'https://archive.org/advancedsearch.php?q=philosophy&output=json&rows=1',
        'PubMed': 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=philosophy&retmode=json',
        'ArXiv': 'https://export.arxiv.org/api/query?search_query=all:philosophy&max_results=1'
    };

    async function checkHealth() {
        for (const [nombre, url] of Object.entries(cdnUrls)) {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 5000);
                const resp = await fetch(url, { signal: controller.signal, mode: 'no-cors' });
                clearTimeout(timeoutId);
                // Si llega aquí sin error, el CDN está activo
                actualizarColorCDN(nombre, true);
            } catch (e) {
                // Si falla, se pone en rojo
                actualizarColorCDN(nombre, false);
            }
        }
    }

    function actualizarColorCDN(nombre, activo) {
        // Buscamos los spans que contengan el nombre del CDN en el panel de Red de Conocimiento
        const spans = Array.from(document.querySelectorAll('span')).filter(s => 
            s.innerText.includes(nombre) && s.innerText.length < 20
        );
        
        spans.forEach(span => {
            if (activo) {
                span.style.color = '#10b981'; // Verde
                span.style.background = 'rgba(16,185,129,0.1)';
            } else {
                span.style.color = '#ef4444'; // Rojo
                span.style.background = 'rgba(239,68,68,0.1)';
                span.innerText = span.innerText.replace('✅', '❌');
            }
        });
    }

    // Ejecutamos el chequeo cada 5 minutos (300000 ms)
    setInterval(checkHealth, 300000);
    
    // Hacemos un primer chequeo a los 10 segundos de cargar
    setTimeout(checkHealth, 10000);
})();
