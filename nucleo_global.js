// 🧬 NÚCLEO GLOBAL V12.0 (Forzador de Arranque y Sincronización)
(function() {
    console.log("🧬 Núcleo Global V12.0 cargado.");

    // Silenciador de WASM
    const ow = console.warn;
    console.warn = function(...args) {
        if (args[0] && typeof args[0] === 'string' && args[0].includes('deprecated')) return;
        ow.apply(console, args);
    };

    window.SetunCore = {
        evaluarAnalisis: function(datos) { return { valor: 1 }; }
    };

    // Actualizar paneles visuales
    function actualizarPaneles() {
        const panel = document.getElementById('panel-avanzado-setun');
        if (!panel) return;
        console.log("🧬 Panel visual listo y conectado.");
    }

    // 🚨 FORZADOR DE ARRANQUE 🚨
    function verificarArranque() {
        setTimeout(() => {
            const isCargando = document.body.innerText.includes('Cargando...') || document.body.innerText.includes('0 /40') || document.body.innerText.includes('IA: 0');
            
            if (isCargando) {
                console.log("🚨 PÁNICO: El sistema no arrancó solo. Forzando init()...");
                
                // Forzamos el arranque del WASM y la IA si la función existe
                if (typeof init === 'function') {
                    try { init(); } catch(e) { console.log("Error al forzar init:", e); }
                }
                
                // Si el botón de consultar existe, hacemos clic en él
                setTimeout(() => {
                    const btnConsultar = document.getElementById('btnConsultar') || document.querySelector('button[onclick*="analizar"]');
                    if (btnConsultar) {
                        console.log("🚀 Forzando clic en Consultar...");
                        btnConsultar.click();
                    } else if (typeof ejecutarAnalisisAutomatico === 'function') {
                        console.log("🚀 Forzando ejecutarAnalisisAutomatico()...");
                        ejecutarAnalisisAutomatico();
                    }
                }, 1500);
            } else {
                console.log("✅ El sistema arrancó correctamente por sí solo.");
            }
        }, 4000); // Esperar 4 segundos
    }

    document.addEventListener('DOMContentLoaded', function() {

    // 🔄 AUTOMATIZACIÓN DE LA EVOLUCIÓN 🔄
    setInterval(() => {
        const btnEvo = document.getElementById('btnEvolucion');
        if (btnEvo && !btnEvo.disabled) {
            btnEvo.click();
            console.log("🧬 Autoevolución automática ejecutada.");
            
            // Forzar actualización del contador visual por si acaso
            const evoEl = document.querySelector('.evo-counter') || document.getElementById('evolucionesCount');
            if (evoEl) {
                let num = parseInt(evoEl.innerText) || 0;
                evoEl.innerText = num + 1;
            }
        }
    }, 30000); // Cada 30 segundos


    // 🔄 AUTOMATIZACIÓN DE LA EVOLUCIÓN 🔄
    // El sistema evolucionará solo cada 30 segundos (30000 ms)
     // 30000 ms = 30 segundos

        setTimeout(actualizarPaneles, 1000);
        verificarArranque();
    });
})();
