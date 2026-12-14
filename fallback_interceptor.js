// 🤖 INTERCEPTOR DE FALLBACK (Versión corregida sin observer)
(function() {
    // 🌐 Cargar diccionario desde CDN con fallback local
    const DICCIONARIO_CDN_URL = 'https://cdn.jsdelivr.net/gh/odandoolugan-cmd/Sociedad-@main/data/diccionario_fallback.json';
    let diccionarioCargado = null;
    
    async function cargarDiccionario() {
        if (diccionarioCargado) return diccionarioCargado;
        try {
            const res = await fetch(DICCIONARIO_CDN_URL);
            if (!res.ok) throw new Error('CDN ' + res.status);
            diccionarioCargado = await res.json();
            console.log('✅ Diccionario cargado desde CDN');
            return diccionarioCargado;
        } catch (e) {
            console.warn('⚠️ CDN falló, usando diccionario local:', e.message);
            diccionarioCargado = window.DICCIONARIO_FALLBACK || {};
            return diccionarioCargado;
        }
    }

    console.log("🤖 Interceptor de Fallback IA cargado.");
    
    function interceptar() {
        // Esperar a que el diccionario esté disponible
        if (!window.DICCIONARIO_FALLBACK) {
            setTimeout(interceptar, 1000);
            return;
        }
        
        const target = document.getElementById('analysisContent');
        if (!target) {
            setTimeout(interceptar, 1000);
            return;
        }
        
        // Usar setInterval para detectar el fallback
        setInterval(async () => {
            const target = document.getElementById('analysisContent');
            if (!target) return;
            
            const textoActual = target.innerText;
            
            // Detectar fallback por múltiples indicadores
            const esFallback = textoActual.includes('MODO FALLBACK IA INTELIGENTE') || 
                              textoActual.includes('WASM Rust') || 
                              textoActual.includes('Fallback IA');
            
            if (esFallback && !window.fallbackYaProcesado) {
                window.fallbackYaProcesado = true;
                console.log("🤖 Fallback detectado. Intentando usar el modelo local...");
                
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
                                    </p>
                                </div>
                            `;
                            target.innerHTML = nuevoTexto;
                            console.log('✅ Texto generado por el modelo local.');
                            setTimeout(() => { window.fallbackYaProcesado = false; }, 10000);
                            return;
                        }
                    } catch (e) {
                        console.warn('⚠️ Error con el modelo local:', e.message);
                    }
                }
                
                // Si el modelo local falla, usar el diccionario JSON
                if (window.MotorNLP) {
                    const desglose = window.MotorNLP.analizar(textoActual);
                    const crisis = desglose.sentimiento.crisis;
                    const virtud = desglose.sentimiento.virtud;
                    
                    let tipo = 'equilibrio';
                    if (crisis > virtud) tipo = 'crisis';
                    else if (virtud > crisis) tipo = 'virtud';
                    
                    const idiomaActual = window.i18n ? window.i18n.getIdioma() : 'es';
                    const dicc = await cargarDiccionario();
                    const diccIdioma = dicc[idiomaActual] || dicc;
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
                                </p>
                            </div>
                        `;
                        target.innerHTML = nuevoTexto;
                        console.log(`✅ Fallback reemplazado con diccionario [${tipo}].`);
                    }
                }
                
                // Resetear el flag después de 10 segundos
                setTimeout(() => { window.fallbackYaProcesado = false; }, 10000);
            }
        }, 2000);
    }
    
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(interceptar, 3000);
    });
})();
