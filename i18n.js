// 🌎 MOTOR DE INTERNACIONALIZACIÓN (i18n) - 100% Local desde GitHub
(function() {
    console.log("🌎 Motor de Internacionalización (i18n) cargado.");

    let idiomaActual = 'es';
    let traducciones = {};

    // 1. Detectar idioma del navegador
    function detectarIdioma() {
        const navLang = navigator.language || navigator.userLanguage;
        if (navLang.startsWith('en')) return 'en';
        if (navLang.startsWith('pt')) return 'pt';
        return 'es'; // por defecto
    }

    // 2. Cargar el archivo de traducción
    async function cargarTraducciones(idioma) {
        try {
            const resp = await fetch(`./data/i18n/${idioma}.json`);
            traducciones = await resp.json();
            idiomaActual = idioma;
            console.log(`🌎 Traducciones cargadas para: ${idioma.toUpperCase()}`);
            aplicarTraducciones();
            actualizarBoton();
        } catch (e) {
            console.warn(`⚠️ No se pudo cargar el idioma ${idioma}, usando español.`);
            if (idioma !== 'es') await cargarTraducciones('es');
        }
    }

    // 3. Aplicar traducciones al DOM
    function aplicarTraducciones() {
        // Buscamos los elementos por data-i18n y los traducimos
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (traducciones[key]) {
                // Si es un botón o span, reemplazamos el texto
                el.textContent = traducciones[key];
            }
        });

        // Cambiar el título de la página
        if (traducciones.titulo) {
            document.title = `🏛️ ${traducciones.titulo} · Filosofía Mundial · Multi-IA · ♾️`;
        }

        // Cambiar el placeholder del select o input si existe
        const selectPais = document.querySelector('select');
        if (selectPais && traducciones.select_pais) {
            const opcion = selectPais.querySelector('option');
            if (opcion) opcion.textContent = traducciones.select_pais;
        }
    }

    // 4. Actualizar el botón de idioma
    function actualizarBoton() {
        const btn = document.getElementById('btnIdioma');
        if (btn) {
            btn.textContent = idiomaActual.toUpperCase();
        }
    }

    // 5. Crear el botón de idioma
    function crearBotonIdioma() {
        if (document.getElementById('btnIdioma')) return;

        const btn = document.createElement('button');
        btn.id = 'btnIdioma';
        btn.textContent = idiomaActual.toUpperCase();
        btn.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            z-index: 10000;
            background: #1e293b;
            color: #c9a53b;
            border: 1px solid #c9a53b;
            border-radius: 6px;
            padding: 5px 10px;
            font-weight: bold;
            font-size: 0.8rem;
            cursor: pointer;
            box-shadow: 0 0 10px rgba(201, 165, 59, 0.3);
        `;

        btn.onclick = () => {
            const orden = ['es', 'en', 'pt'];
            const idx = orden.indexOf(idiomaActual);
            const siguiente = orden[(idx + 1) % orden.length];
            cargarTraducciones(siguiente);
        };

        document.body.appendChild(btn);
    }

    // 6. Inicializar
    document.addEventListener('DOMContentLoaded', async () => {
        const idiomaDetectado = detectarIdioma();
        await cargarTraducciones(idiomaDetectado);
        crearBotonIdioma();
    });


    // Observar cambios en el DOM para traducir textos dinámicos
    function observarDinamicos() {
        const observer = new MutationObserver(() => {
            // Traducir el consenso si existe
            const consensoEl = Array.from(document.querySelectorAll('h2')).find(el => 
                el.innerText.includes('CONSENSO') || el.innerText.includes('CONSENSUS')
            );
            if (consensoEl && traducciones.consenso) {
                const textoOriginal = consensoEl.innerText;
                const textoTraducido = traducirDinamico(textoOriginal);
                if (textoOriginal !== textoTraducido) {
                    consensoEl.innerText = textoTraducido;
                }
            }
        });
        
        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    
    // Iniciar observador después de cargar
    setTimeout(observarDinamicos, 2000);

    // Exponer función para que otros módulos puedan traducir textos dinámicos
    
    // Traducir un texto dinámico (ej: "CONSENSO ALTO (83%)")
    function traducirDinamico(texto) {
        if (!traducciones) return texto;
        
        // Traducir "CONSENSO [ESTADO] ([%])"
        if (texto.includes('CONSENSO')) {
            const match = texto.match(/CONSENSO\s*(\w+)\s*\((\d+)%\)/);
            if (match) {
                const estado = match[1];
                const porcentaje = match[2];
                // Buscar la traducción del estado
                const estadoKey = estado.toLowerCase();
                const estadoTraducido = traducciones[estadoKey] || estado;
                return `${traducciones.consenso || 'CONSENSO'} ${estadoTraducido} (${porcentaje}%)`;
            }
        }
        
        // Traducir "Calidad: 88%"
        if (texto.includes('Calidad:')) {
            const match = texto.match(/Calidad:\s*(\d+)%/);
            if (match) {
                return `${traducciones.calidad || 'Calidad'}: ${match[1]}%`;
            }
        }
        
        return texto;
    }

    window.i18n = {
        t: (key) => traducciones[key] || key,
        td: (texto) => traducirDinamico(texto),
        getIdioma: () => idiomaActual,
        cambiarIdioma: (idioma) => cargarTraducciones(idioma)
    };
})();
