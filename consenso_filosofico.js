// 🤝 CONEXIÓN FILOSÓFICA DEL SETUN DE CONSENSO (Usando MotorNLP)
(function() {
    console.log("🤝 Módulo de Consenso Filosófico (con MotorNLP) cargado.");

    function actualizarConsenso() {
        const consensoEl = Array.from(document.querySelectorAll('h2')).find(el => el.innerText.includes('CONSENSO'));
        if (!consensoEl) return;

        const textoFilosofo = document.getElementById('analysisContent')?.innerText || "";
        if (textoFilosofo.length < 100) return;

        // Si el MotorNLP está disponible, lo usamos
        if (!window.MotorNLP) {
            console.warn("⚠️ MotorNLP no disponible todavía.");
            return;
        }

        const desglose = window.MotorNLP.analizar(textoFilosofo);
        
        // Actualizar UI
        const estado = desglose.sentimiento.veredicto;
        const consenso = desglose.sentimiento.consenso;
        const color = estado === 'ALTO' ? '#10b981' : (estado === 'PARCIAL' ? '#eab308' : '#ef4444');
        
        consensoEl.innerText = `CONSENSO ${estado} (${consenso}%)`;
        consensoEl.style.color = color;

        const divsConsenso = consensoEl.parentElement.querySelectorAll('div');
        divsConsenso.forEach(d => {
            if (d.innerText.includes('Acuerdo')) {
                const acuerdo = estado === 'ALTO' ? 'Alto' : (estado === 'PARCIAL' ? 'Medio' : 'Bajo');
                d.innerHTML = `<span>Acuerdo Semántico:</span> <strong style="color: ${color};">${acuerdo}</strong>`;
            }
            if (d.innerText.includes('Divergencia')) {
                const divergencia = estado === 'ALTO' ? 'Baja' : (estado === 'PARCIAL' ? 'Media' : 'Alta');
                d.innerHTML = `<span>Divergencia:</span> <strong style="color: ${color};">${divergencia}</strong>`;
            }
            if (d.innerText.includes('IAs Alineadas')) {
                const alineadas = Math.round((consenso / 100) * 9);
                d.innerHTML = `<span>IAs Alineadas:</span> <strong style="color: #3b82f6;">${alineadas} / 9</strong>`;
            }
        });

        // Mostrar en consola los datos extraídos
        console.log(`🧠 NLP: Filósofos [${desglose.filosofos.join(', ')}] | Libros [${desglose.libros.slice(0, 3).join(', ')}] | Virtudes ${desglose.sentimiento.virtud} vs Crisis ${desglose.sentimiento.crisis}`);
        console.log(`🤝 Consenso Filosófico: ${estado} (${consenso}%) en ${desglose.metadatos.tiempo_proceso_ms}ms`);

        // 🎨 Colorear los CDNs de la cabecera del Filósofo
        const header = document.querySelector('.analysis-header');
        if (header) {
            const cdnSpans = Array.from(header.querySelectorAll('span')).filter(s => 
                s.innerText.includes('OpenLib') || s.innerText.includes('WikiQ') || s.innerText.includes('Stanford') || s.innerText.includes('Semantic') || s.innerText.includes('Wikipedia')
            );
            
            cdnSpans.forEach(span => {
                if (estado === 'ALTO') {
                    span.style.color = '#10b981';
                    span.style.background = 'rgba(16,185,129,0.1)';
                    span.style.boxShadow = '0 0 5px #10b981';
                } else if (estado === 'CRÍTICO') {
                    span.style.color = '#ef4444';
                    span.style.background = 'rgba(239,68,68,0.1)';
                    span.style.boxShadow = '0 0 5px #ef4444';
                } else {
                    span.style.color = '#eab308';
                    span.style.background = 'rgba(234,179,8,0.1)';
                    span.style.boxShadow = '0 0 5px #eab308';
                }
            });
        }
    }

    // Ejecutar cada 5 segundos para mantener el consenso vivo
    setInterval(actualizarConsenso, 5000);
})();
