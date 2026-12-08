// 🧬 NÚCLEO GLOBAL V5.0 (Sincronización Perfecta y Compatibilidad Total)
(function() {
    console.log("🧬 Núcleo Global V5.0 cargado.");

    window.SetunCore = {
        inferencia: function(datos) {
            const citas = datos.citas || 0;
            const filosofos = datos.filosofos || 0;
            const resultado = (citas + filosofos) > 50 ? 1 : ((citas + filosofos) < 20 ? -1 : 0);
            
            let decision = "MANTENER (0)", color = "#f59e0b";
            if (resultado === 1) { decision = "POSITIVO (1)"; color = "#10b981"; }
            else if (resultado === -1) { decision = "NEGATIVO (-1)"; color = "#ef4444"; }
            
            return { valor: resultado, decision, color, senales: [resultado, resultado, resultado, resultado] };
        },
        // ✅ RESTAURADO: Función que el HTML original necesitaba
        evaluarAnalisis: function(datos) {
            return this.inferencia(datos);
        }
    };

    window.BitNetCore = {
        evaluar: function(datos) {
            const citas = datos.citas || 0;
            const clase = citas > 50 ? "ÉLITE" : "DESCARTE";
            const nivel = citas > 50 ? 5 : 1;
            const color = citas > 50 ? "#10b981" : "#ef4444";
            const input = [ (citas>50?1:-1), (citas>50?1:-1), (citas>50?1:-1), (citas>50?1:-1) ];
            return { clase, color, nivel, suma: 0, input };
        }
    };

    function obtenerDatosDelDOM() {
        const count = (selector) => document.querySelectorAll(selector).length;
        return {
            citas: Math.min(100, count('blockquote, .quote') * 15),
            filosofos: Math.min(100, count('li, .filosofo') * 3),
            longitud: 50, imagenes: 50
        };
    }

    function actualizarUI() {
        const datos = obtenerDatosDelDOM();
        const setun = window.SetunCore.inferencia(datos);
        const bitnet = window.BitNetCore.evaluar(datos);

        // Buscar los textos exactos dentro de los paneles y reemplazarlos
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
        let node;
        while (node = walker.nextNode()) {
            let text = node.nodeValue;
            // SETUN
            if (text.includes('NEGATIVO (-1)') || text.includes('POSITIVO (1)') || text.includes('MANTENER (0)')) {
                node.nodeValue = text.replace(/(NEGATIVO|POSITIVO|MANTENER) \([-10]\)/, setun.decision);
            }
            if (text.includes('[-1 | -1 | -1 | -1]') || text.includes('[1 | 1 | 1 | 1]')) {
                node.nodeValue = text.replace(/\[.*?\]/, `[${setun.senales.join(' | ')}]`);
            }
            // BITNET
            if (text.includes('DESCARTE (Nivel 1)') || text.includes('ÉLITE (Nivel 5)')) {
                node.nodeValue = text.replace(/(DESCARTE|ÉLITE) \(Nivel [1-5]\)/, `${bitnet.clase} (Nivel ${bitnet.nivel})`);
            }
            if (text.includes('[-1 | -1 | -1 | -1]') || text.includes('[1 | 1 | 1 | 1]')) {
                node.nodeValue = text.replace(/\[.*?\]/, `[${bitnet.input.join(' | ')}]`);
            }
        }
        console.log("🧬 Setun/BitNet UI actualizada dinámicamente.");
    }

    document.addEventListener('DOMContentLoaded', function() {
        setTimeout(actualizarUI, 1000);
        setInterval(actualizarUI, 10000); 
    });
})();
