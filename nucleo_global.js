// 🧬 NÚCLEO GLOBAL V4.0 (Sincronizado con la UI)
(function() {
    console.log("🧬 Núcleo Global V4.0 cargado. Sincronización y Radar activos.");

    // 1. LÓGICA TERNARIA (SETUN 1958)
    window.SetunCore = {
        ternario: function(valor, bajo, alto) {
            if (valor <= bajo) return -1;
            if (valor >= alto) return 1;
            return 0;
        },
        filtroAnalogico: function(signals) {
            if (!signals || signals.length === 0) return 0;
            const avg = signals.reduce((a, b) => a + b, 0) / signals.length;
            if (avg > 0.33) return 1;
            if (avg < -0.33) return -1;
            return 0;
        },
        inferencia: function(datos) {
            let capa1 = [];
            Object.values(datos).forEach(v => {
                if (typeof v === 'number') capa1.push(this.ternario(v, 30, 70));
            });
            if (capa1.length === 0) return { valor: 0, decision: "SIN DATOS", color: "#64748b", senales: [] };

            const resultado = this.filtroAnalogico(capa1);
            let decision = "MANTENER (0)", color = "#f59e0b";
            if (resultado === 1) { decision = "POSITIVO (1)"; color = "#10b981"; }
            else if (resultado === -1) { decision = "NEGATIVO (-1)"; color = "#ef4444"; }

            return { valor: resultado, decision, color, senales: capa1 };
        }
    };

    // 2. RED NEURONAL (BITNET)
    window.BitNetCore = {
        evaluar: function(datos) {
            let input = [];
            Object.values(datos).forEach(v => {
                if (typeof v === 'number') {
                    input.push(v > 80 ? 1 : (v < 50 ? -1 : 0));
                }
            });
            if (input.length === 0) return { clase: "SIN DATOS", color: "#64748b", nivel: 0, suma: 0, input: [] };

            const suma = input.reduce((a, b) => a + b, 0);
            let clase = "NEUTRO", color = "#f59e0b", nivel = 3;
            if (suma >= 3) { clase = "ÉLITE"; color = "#10b981"; nivel = 5; }
            else if (suma >= 1) { clase = "DESTACADO"; color = "#3b82f6"; nivel = 4; }
            else if (suma <= -3) { clase = "DESCARTE"; color = "#ef4444"; nivel = 1; }
            else if (suma <= -1) { clase = "RIESGO"; color = "#f97316"; nivel = 2; }

            return { clase, color, nivel, suma, input };
        }
    };

    // 3. SINCRONIZACIÓN CON EL DOM
    function obtenerDatosDelDOM() {
        const count = (selector) => document.querySelectorAll(selector).length;
        const wordCount = (selector = 'body') => {
            const el = document.querySelector(selector);
            if (!el) return 0;
            return (el.innerText.match(/\b\w+\b/g) || []).length;
        };

        return {
            datos: { 
                citas: Math.min(100, count('blockquote, .quote') * 15), 
                filosofos: Math.min(100, count('li, .filosofo') * 3), 
                longitud: Math.min(100, Math.floor(wordCount() / 50)), 
                imagenes: Math.min(100, count('img') * 5) 
            },
            fuente: "Análisis social (DOM)"
        };
    }

    // 4. ACTUALIZACIÓN DIRECTA DE LA UI EXISTENTE
    function actualizarUI() {
        const { datos, fuente } = obtenerDatosDelDOM();
        const setun = window.SetunCore.inferencia(datos);
        const bitnet = window.BitNetCore.evaluar(datos);

        // Buscar los contenedores que ya existen en el HTML
        const setunText = document.querySelector('.setun-valor') || document.getElementById('setunValor');
        const bitnetText = document.querySelector('.bitnet-valor') || document.getElementById('bitnetValor');

        // Si no existen (porque el HTML usa otras clases), intentamos buscarlos por contenido
        const panels = document.querySelectorAll('div');
        panels.forEach(p => {
            if (p.innerText.includes('NEGATIVO (-1)') && p.innerText.includes('Señales')) {
                p.innerHTML = p.innerHTML.replace(/NEGATIVO \(-1\)|POSITIVO \(1\)|MANTENER \(0\)/, `<span style="color:${setun.color}">${setun.decision}</span>`);
                p.innerHTML = p.innerHTML.replace(/\[\-?1 \| \-?1 \| \-?1 \| \-?1\]/, `[${setun.senales.join(' | ')}]`);
            }
            if (p.innerText.includes('DESCARTE (Nivel 1)') || p.innerText.includes('ÉLITE (Nivel 5)')) {
                p.innerHTML = p.innerHTML.replace(/DESCARTE \(Nivel 1\)|ÉLITE \(Nivel 5\)|NEUTRO \(Nivel 3\)|RIESGO \(Nivel 2\)|DESTACADO \(Nivel 4\)/, `<span style="color:${bitnet.color}">${bitnet.clase} (Nivel ${bitnet.nivel})</span>`);
                p.innerHTML = p.innerHTML.replace(/\[\-?1 \| \-?1 \| \-?1 \| \-?1\]/, `[${bitnet.input.join(' | ')}]`);
            }
        });

        console.log("🧬 UI Sincronizada:", { setun: setun.decision, bitnet: bitnet.clase });
    }

    // Ejecutar al cargar y cada 10 segundos para mantener viva la sincronización
    document.addEventListener('DOMContentLoaded', function() {
        setTimeout(actualizarUI, 2000); // Esperar a que la página cargue
        setInterval(actualizarUI, 10000); 
    });
})();
