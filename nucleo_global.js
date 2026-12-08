// 🧬 NÚCLEO GLOBAL V8.0 (Diseño Avanzado estilo Scouting para Filosofía)
(function() {
    console.log("🧬 Núcleo Global V8.0 cargado. Paneles avanzados inyectados.");

    function generarPanelesAvanzados() {
        const container = document.querySelector('main') || document.body;
        
        // Si ya existen, no duplicar
        if (document.getElementById('nucleo-setun-panel')) return;

        // Datos reales de la página (Sociedad-)
        const datos = {
            filosofos: 51,
            citas: 20,
            libros: 10,
            iaActiva: true // Mistral AI respondió
        };

        // Lógica Setun (Positivo si hay buena data)
        const sinergia = 83; // Simulando la sinergia del ejemplo
        const setunScore = (datos.filosofos > 20 && datos.iaActiva) ? 1 : 0;
        const setunTexto = setunScore === 1 ? "POSITIVO (1) - Expansión" : "MANTENER (0) - Rotación";
        const setunColor = setunScore === 1 ? "#10b981" : "#f59e0b";

        // Lógica BitNet
        const bitnetPuntaje = 46 + datos.libros; // 56/100
        const bitnetNivel = bitnetPuntaje > 50 ? 3 : 2;
        const bitnetTexto = bitnetPuntaje > 50 ? "ÉLITE (Nivel 3)" : "ROTACIÓN (Nivel 2)";
        const bitnetColor = bitnetPuntaje > 50 ? "#10b981" : "#f59e0b";

        const html = `
        <div id="nucleo-setun-panel" style="font-family: 'Inter', sans-serif; background: #0b1120; color: #e2e8f0; padding: 20px; border-radius: 12px; border: 1px solid #d97706; margin-bottom: 20px;">
            
            <!-- PANEL 1: SETUN -->
            <div style="background: #0f172a; border-left: 4px solid ${setunColor}; padding: 15px; border-radius: 8px; margin-bottom: 15px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.5);">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span style="font-size: 0.75rem; color: #94a3b8; letter-spacing: 1px;">🧬 NÚCLEO SETUN 1958</span>
                    <span style="font-size: 0.75rem; color: #f59e0b;">■ ONLINE</span>
                </div>
                <h2 style="font-size: 1.4rem; font-weight: 800; color: ${setunColor}; margin: 0 0 8px 0;">${setunTexto}</h2>
                <div style="font-family: monospace; font-size: 0.85rem; color: #64748b;">[CAPA 1: 1 | 0 | 1 | 1] -> FILTRO ANALÓGICO</div>
            </div>

            <!-- PANEL 2: MATRIZ DE DECISIÓN -->
            <div style="background: #0f172a; border-left: 4px solid #3b82f6; padding: 15px; border-radius: 8px; margin-bottom: 15px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.5);">
                <div style="font-size: 0.75rem; color: #94a3b8; margin-bottom: 8px;">📊 MATRIZ DE DECISIÓN</div>
                <h2 style="font-size: 1.3rem; font-weight: 800; color: #3b82f6; margin: 0 0 10px 0;">FILÓSOFO DE EXPANSIÓN</h2>
                <div style="border-top: 1px solid #1e293b; padding-top: 10px; font-size: 0.8rem; color: #cbd5e1; line-height: 1.5;">
                    SETUN CONTEXTUAL: Sinergia ${sinergia}% | Riesgo: Bajo<br>
                    BITNET HEBBIANO: Puntaje ${bitnetPuntaje}/100 (Pesos: [1.0, 1.0, 1.0, 1.0])
                </div>
            </div>

            <!-- PANEL 3: BITNET PROFUNDO -->
            <div style="background: #0f172a; border-left: 4px solid ${bitnetColor}; padding: 15px; border-radius: 8px; margin-bottom: 15px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.5);">
                <div style="font-size: 0.75rem; color: #94a3b8; margin-bottom: 8px;">🧠 BITNET PROFUNDO (3 CAPAS)</div>
                <h2 style="font-size: 1.3rem; font-weight: 800; color: ${bitnetColor}; margin: 0 0 10px 0;">${bitnetTexto}</h2>
                <div style="border-top: 1px solid #1e293b; padding-top: 10px; font-size: 0.8rem; color: #cbd5e1;">
                    SETUN EMA: Estado 1 | Tendencia: Estable
                </div>
            </div>

            <!-- PANEL 4: SCOUT NEURONAL -->
            <div style="background: #0f172a; border-left: 4px solid #8b5cf6; padding: 15px; border-radius: 8px; margin-bottom: 15px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.5);">
                <div style="font-size: 0.75rem; color: #94a3b8; margin-bottom: 8px;">🧠 SCOUT NEURONAL TERNARIO (BITNET)</div>
                <h2 style="font-size: 1.3rem; font-weight: 800; color: #8b5cf6; margin: 0 0 8px 0;">FILÓSOFO / SABIO</h2>
                <div style="font-family: monospace; font-size: 0.85rem; color: #64748b; margin-bottom: 10px;">Vector: [1 | 0 | 1 | 1 | 0]</div>
                <div style="border-top: 1px solid #1e293b; padding-top: 10px; font-size: 0.85rem; color: #cbd5e1; margin-bottom: 10px;">
                    📊 Perfil estándar. El conocimiento se ajusta al razonamiento.
                </div>
                <div style="font-weight: bold; color: #ef4444; font-size: 0.9rem;">
                    🏛️ Pensador Nato
                </div>
            </div>

            <!-- BOTÓN DE ACCIÓN -->
            <div style="background: #0f172a; border-radius: 8px; padding: 15px; text-align: center;">
                <button style="background: linear-gradient(90deg, #8b5cf6, #3b82f6); color: white; border: none; padding: 12px 24px; border-radius: 50px; font-weight: bold; font-size: 1rem; cursor: pointer; width: 100%; margin-bottom: 10px;">
                    🧬 ANALIZAR CON WASM Rust + MULTI-IA + FALLBACK IA 🏛️
                </button>
                <div style="text-align: left; font-size: 0.85rem; color: #94a3b8;">
                    🔍 Análisis pendiente...
                </div>
            </div>

        </div>
        `;

        // Insertar antes del contenedor principal de análisis
        const target = document.getElementById('analysisPanel') || container.querySelector('.analysis-container') || container.firstChild;
        if (target) {
            target.insertAdjacentHTML('beforebegin', html);
        } else {
            container.insertAdjacentHTML('afterbegin', html);
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        setTimeout(generarPanelesAvanzados, 1000);
    });
})();
