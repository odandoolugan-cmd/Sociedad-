// 🤖 INTERCEPTOR DE FALLBACK (Sin tocar motor_ia.js)
(function() {
    console.log("🤖 Interceptor de Fallback IA cargado.");

    function interceptar() {
        // Esperamos a que el diccionario esté disponible
        if (!window.DICCIONARIO_FALLBACK) {
            setTimeout(interceptar, 1000);
            return;
        }

        const target = document.getElementById('analysisContent');
        if (!target) {
            setTimeout(interceptar, 1000);
            return;
        }

        const observer = new MutationObserver(async () => {
            const textoActual = target.innerText;
            
            // Si el texto contiene la advertencia de Fallback
            if (textoActual.includes('MODO FALLBACK IA INTELIGENTE')) {
                console.log("🤖 Fallback detectado. Aplicando diccionario JSON...");
                
                if (window.MotorNLP) {
                    const desglose = window.MotorNLP.analizar(textoActual);
                    const crisis = desglose.sentimiento.crisis;
                    const virtud = desglose.sentimiento.virtud;
                    
                    let tipo = 'equilibrio';
                    if (crisis > virtud) tipo = 'crisis';
                    else if (virtud > crisis) tipo = 'virtud';
                    
                    // Obtener el idioma actual
                    const idiomaActual = window.i18n ? window.i18n.getIdioma() : 'es';
                    // Seleccionar el diccionario por idioma
                    const diccIdioma = window.DICCIONARIO_FALLBACK[idiomaActual] || window.DICCIONARIO_FALLBACK;
                    
                    // 🧠 Intentar generar texto con el modelo local de Hugging Face
                    if (window.generarTextoLocal) {
                        try {
                            console.log('🧠 Intentando generar texto con el modelo local...');
                            const textoLocal = await window.generarTextoLocal(
                                'Genera un análisis filosófico sobre ' + (document.getElementById('paisSeleccionado')?.value || 'la sociedad') + ' en el estilo de Aristóteles, mencionando virtudes y crisis.'
                            );
                            
                            if (textoLocal && textoLocal.length > 50) {
                                const nuevoTexto = `
                                    <div style="color: #cbd5e1; font-size: 0.95rem; line-height: 1.6;">
                                        ${textoLocal}
                                        <hr style="border-color: #334155; margin: 15px 0;">
                                        <p style="font-size: 0.8rem; color: #94a3b8;">
                                            🧠 Generado por el modelo local (Qwen 0.5B desde Hugging Face)
                                            <br>📊 Análisis basado en ${desglose.filosofos.length} filósofos, ${desglose.libros.length} libros y ${desglose.articulos.length} artículos.
                                        </p>
                                    </div>
                                `;
                                target.innerHTML = nuevoTexto;
                                console.log('✅ Texto generado por el modelo local.');
                                return; // No usar el diccionario si el modelo funcionó
                            }
                        } catch (e) {
                            console.warn('⚠️ Error con el modelo local, usando diccionario:', e.message);
                        }
                    }
                    
                    // Si el modelo local falla, usar el diccionario JSON
                    const dict = diccIdioma[tipo] || diccIdioma.equilibrio;
                    if (dict) {
                        const nuevoTexto = `
                            <div style="color: #cbd5e1; font-size: 0.95rem; line-height: 1.6;">
                                <p><strong>${dict.apertura}</strong></p>
                                <p>${dict.desarrollo}</p>
                                <p>${dict.conclusion}</p>
                                <hr style="border-color: #334155; margin: 15px 0;">
                                <p style="font-size: 0.8rem; color: #94a3b8;">
                                    📊 Análisis basado en ${desglose.filosofos.length} filósofos, ${desglose.libros.length} libros y ${desglose.articulos.length} artículos.
                                    <br>💡 NLP: ${virtud} virtudes vs ${crisis} crisis (${tipo.toUpperCase()})
                                </p>
                            </div>
                        `;
                        target.innerHTML = nuevoTexto;
                        console.log(`✅ Fallback reemplazado con diccionario [${tipo}].`);
                    }
                }
            }
        });

        observer.observe(target, { childList: true, subtree: true });
    }

    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(interceptar, 3000);
    });
})();
