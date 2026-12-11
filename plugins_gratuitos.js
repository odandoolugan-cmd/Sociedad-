// 🔌 PLUGINS GRATUITOS PARA POTENCIAR LA POLIS
(function() {
    console.log("🔌 Plugins gratuitos cargados.");

    // 1. Hugging Face Inference (análisis de sentimiento)
    async function analizarSentimientoHF(texto) {
        try {
            // Usamos un modelo pequeño y gratuito
            const response = await fetch('https://api-inference.huggingface.co/models/finiteautomata/beto-sentiment-analysis', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ inputs: texto.substring(0, 500) })
            });
            if (!response.ok) return null;
            const data = await response.json();
            return data;
        } catch (e) {
            console.warn("Hugging Face no disponible:", e.message);
            return null;
        }
    }

    // 2. Quotable API (citas de filósofos)
    async function obtenerCitaAleatoria() {
        try {
            const response = await fetch('https://api.quotable.io/random?tags=philosophy');
            const data = await response.json();
            return { texto: data.content, autor: data.author };
        } catch (e) {
            console.warn("Quotable no disponible:", e.message);
            return null;
        }
    }

    // 3. Datamuse ampliado (sinónimos + antónimos)
    async function obtenerSinonimosAntonimos(palabra) {
        try {
            const [sin, ant] = await Promise.all([
                fetch(`https://api.datamuse.com/words?rel_syn=${palabra}&max=5`).then(r => r.json()),
                fetch(`https://api.datamuse.com/words?rel_ant=${palabra}&max=5`).then(r => r.json())
            ]);
            return {
                sinonimos: sin.map(w => w.word),
                antonimos: ant.map(w => w.word)
            };
        } catch (e) {
            return { sinonimos: [], antonimos: [] };
        }
    }

    // Exponer globalmente
    window.Plugins = {
        analizarSentimientoHF,
        obtenerCitaAleatoria,
        obtenerSinonimosAntonimos
    };

    // Ejemplo de uso: cada 60 segundos, actualizar una cita en la consola
    setInterval(async () => {
        const cita = await obtenerCitaAleatoria();
        if (cita) {
            console.log(`💭 Cita filosófica: "${cita.texto}" — ${cita.autor}`);
        }
    }, 60000);
})();
