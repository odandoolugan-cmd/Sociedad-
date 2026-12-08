// 🧬 NÚCLEO GLOBAL V4.1 (Sincronización Real por Texto)
(function() {
    console.log("🧬 Núcleo Global V4.1 cargado. Sincronización activa.");

    window.SetunCore = {
        inferencia: function(datos) {
            // Simulación basada en los datos del DOM
            const citas = datos.citas || 0;
            const filosofos = datos.filosofos || 0;
            const resultado = (citas + filosofos) > 50 ? 1 : ((citas + filosofos) < 20 ? -1 : 0);
            
            let decision = "MANTENER (0)", color = "#f59e0b";
            if (resultado === 1) { decision = "POSITIVO (1)"; color = "#10b981"; }
            else if (resultado === -1) { decision = "NEGATIVO (-1)"; color = "#ef4444"; }
            
            return { valor: resultado, decision, color, senales: [resultado, resultado, resultado, resultado] };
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

        // Buscar los paneles por su contenido de texto
        const allDivs = document.querySelectorAll('div');
        allDivs.forEach(div => {
            // Actualizar SETUN
            if (div.innerHTML.includes('SETUN (TERNARIO)') && div.innerHTML.includes('Señales:')) {
                div.innerHTML = div.innerHTML.replace(/(NEGATIVO|POSITIVO|MANTENER) \([-10]\)/, `<span style="color:${setun.color}">${setun.decision}</span>`);
                div.innerHTML = div.innerHTML.replace(/\[[-10] \| [-10] \| [-10] \| [-10]\]/, `[${setun.senales.join(' | ')}]`);
            }
            // Actualizar BITNET
            if (div.innerHTML.includes('BITNET (RED NEURONAL)') && div.innerHTML.includes('Vector:')) {
                div.innerHTML = div.innerHTML.replace(/(DESCARTE|ÉLITE|NEUTRO|RIESGO) \(Nivel [1-5]\)/, `<span style="color:${bitnet.color}">${bitnet.clase} (Nivel ${bitnet.nivel})</span>`);
                div.innerHTML = div.innerHTML.replace(/\[[-10] \| [-10] \| [-10] \| [-10]\]/, `[${bitnet.input.join(' | ')}]`);
            }
        });
        console.log("🧬 Setun/Bitnet Sincronizados:", setun.decision, bitnet.clase);
    }

    document.addEventListener('DOMContentLoaded', function() {
        setTimeout(actualizarUI, 1500);
        setInterval(actualizarUI, 10000); 
    });
})();
