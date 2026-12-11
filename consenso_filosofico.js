// 🤝 CONEXIÓN FILOSÓFICA DEL SETUN DE CONSENSO
(function() {
    console.log("🤝 Módulo de Consenso Filosófico cargado.");

    function actualizarConsenso() {
        // 1. Buscamos el contenedor del Consenso
        const consensoEl = Array.from(document.querySelectorAll('h2')).find(el => el.innerText.includes('CONSENSO'));
        if (!consensoEl) return;

        // 2. Leemos el texto del Filósofo
        const textoFilosofo = document.getElementById('analysisContent')?.innerText || "";
        if (textoFilosofo.length < 100) return; // Si no hay texto suficiente, no hacemos nada

        // 3. Diccionarios de palabras
        const palabrasCrisis = ['crisis', 'polarización', 'desigualdad', 'conflicto', 'falla', 'amenaza', 'peligro', 'ruptura', 'caos', 'decadencia', 'pobreza', 'guerra', 'fragmentación', 'desequilibrio'];
        const palabrasVirtud = ['virtud', 'florecimiento', 'eudaimonía', 'armonía', 'justicia', 'equilibrio', 'bien común', 'excelencia', 'prosperidad', 'estabilidad', 'cohesión', 'phronesis', 'razón práctica', 'excelencia'];

        // 4. Contamos
        let countCrisis = 0;
        let countVirtud = 0;
        const textoLower = textoFilosofo.toLowerCase();
        
        palabrasCrisis.forEach(p => { if (textoLower.includes(p)) countCrisis++; });
        palabrasVirtud.forEach(p => { if (textoLower.includes(p)) countVirtud++; });

        // 5. Calculamos el Consenso
        let consenso = 50; // Base
        consenso += (countVirtud * 4); // Cada virtud suma 4%
        consenso -= (countCrisis * 4); // Cada crisis resta 4%
        
        consenso = Math.max(10, Math.min(99, consenso));

        // 6. Actualizamos la UI
        const estado = consenso > 65 ? 'ALTO' : (consenso > 40 ? 'PARCIAL' : 'CRÍTICO');
        const color = consenso > 65 ? '#10b981' : (consenso > 40 ? '#eab308' : '#ef4444');
        
        consensoEl.innerText = `CONSENSO ${estado} (${consenso}%)`;
        consensoEl.style.color = color;

        // 7. Actualizamos las métricas de abajo
        const divsConsenso = consensoEl.parentElement.querySelectorAll('div');
        divsConsenso.forEach(d => {
            if (d.innerText.includes('Acuerdo')) {
                const acuerdo = consenso > 65 ? 'Alto' : (consenso > 40 ? 'Medio' : 'Bajo');
                d.innerHTML = `<span>Acuerdo Semántico:</span> <strong style="color: ${color};">${acuerdo}</strong>`;
            }
            if (d.innerText.includes('Divergencia')) {
                const divergencia = consenso > 65 ? 'Baja' : (consenso > 40 ? 'Media' : 'Alta');
                d.innerHTML = `<span>Divergencia:</span> <strong style="color: ${color};">${divergencia}</strong>`;
            }
            if (d.innerText.includes('IAs Alineadas')) {
                const alineadas = Math.round((consenso / 100) * 9);
                d.innerHTML = `<span>IAs Alineadas:</span> <strong style="color: #3b82f6;">${alineadas} / 9</strong>`;
            }
        });

        console.log(`🤝 Consenso Filosófico actualizado: ${estado} (${consenso}%) | Virtudes: ${countVirtud}, Crisis: ${countCrisis}`);
    }

    // Ejecutamos la actualización cada 5 segundos para mantenerlo en vivo
    setInterval(actualizarConsenso, 5000);
})();
