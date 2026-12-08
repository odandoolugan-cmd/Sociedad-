// 🧬 NÚCLEO GLOBAL V6.0 (Restauración visual y compatibilidad total)
(function() {
    console.log("🧬 Núcleo Global V6.0 cargado.");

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
        evaluarAnalisis: function(datos) { return this.inferencia(datos); }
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

    function inyectarPanelVisual() {
        // Busca si el panel ya existe en el HTML
        if (document.getElementById('nucleo-global-panel')) return;

        const datos = obtenerDatosDelDOM();
        const setun = window.SetunCore.inferencia(datos);
        const bitnet = window.BitNetCore.evaluar(datos);

        // Crea el panel visual exacto de la foto
        const panel = document.createElement('div');
        panel.id = 'nucleo-global-panel';
        panel.style.cssText = `margin:20px auto;max-width:800px;padding:15px;border-radius:10px;background:rgba(15,23,42,0.95);border:2px solid #8b5cf6;font-family:'Courier New',monospace;color:#ecfdf5;box-shadow:0 0 25px rgba(139,92,246,0.4);`;
        panel.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <span style="font-size:0.8rem;color:#94a3b8;text-transform:uppercase;">🧬 NÚCLEO SETUN 1958 + BITNET</span>
                <span style="font-size:0.6rem;color:#8b5cf6;">■ ONLINE</span>
            </div>
            <div style="display:flex;gap:10px;">
                <div style="flex:1;background:rgba(0,0,0,0.3);padding:8px;border-radius:6px;">
                    <div style="font-size:0.6rem;color:#94a3b8;">SETUN (TERNARIO)</div>
                    <div style="font-size:1rem;font-weight:bold;color:${setun.color};">${setun.decision}</div>
                    <div style="font-size:0.55rem;color:#64748b;">Señales: [${setun.senales.join(' | ')}]</div>
                </div>
                <div style="flex:1;background:rgba(0,0,0,0.3);padding:8px;border-radius:6px;">
                    <div style="font-size:0.6rem;color:#94a3b8;">BITNET (RED NEURONAL)</div>
                    <div style="font-size:1rem;font-weight:bold;color:${bitnet.color};">${bitnet.clase} (Nivel ${bitnet.nivel})</div>
                    <div style="font-size:0.55rem;color:#64748b;">Vector: [${bitnet.input.join(' | ')}]</div>
                </div>
            </div>
        `;

        // Lo inserta justo antes del header de análisis
        const container = document.querySelector('main') || document.body;
        const target = container.querySelector('h2') || container.querySelector('.header') || container.firstChild;
        if (target && target.parentNode) target.parentNode.insertBefore(panel, target);
        else container.prepend(panel);
    }

    document.addEventListener('DOMContentLoaded', function() {
        setTimeout(inyectarPanelVisual, 1000);
    });
})();
