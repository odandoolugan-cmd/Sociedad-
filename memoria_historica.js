// 🧠 MEMORIA HISTÓRICA: Guarda los análisis en IndexedDB para persistencia
(function() {
    console.log("🧠 Memoria Histórica conectada a IndexedDB.");

    const DB_NAME = 'AristotelesIA_Memoria';
    const STORE_NAME = 'analisis';

    // Abrir o crear la base de datos
    function abrirDB() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
                }
            };
            req.onsuccess = (e) => resolve(e.target.result);
            req.onerror = (e) => reject(e.target.error);
        });
    }

    // Guardar un nuevo análisis
    async function guardarAnalisis(texto) {
        if (!texto || texto.length < 100) return;
        const db = await abrirDB();
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        
        // Extraemos el tema del texto (primeras 50 palabras)
        const tema = texto.split(' ').slice(0, 5).join(' ') + '...';
        
        store.add({
            tema: tema,
            texto: texto,
            fecha: new Date().toISOString(),
            consenso: document.querySelector('h2')?.innerText || 'N/A'
        });
        
        tx.oncomplete = () => console.log("💾 Análisis guardado en la memoria histórica.");
    }

    // Leer el último análisis guardado
    async function leerUltimoAnalisis() {
        const db = await abrirDB();
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.openCursor(null, 'prev');
        
        return new Promise((resolve) => {
            req.onsuccess = (e) => {
                const cursor = e.target.result;
                resolve(cursor ? cursor.value : null);
            };
            req.onerror = () => resolve(null);
        });
    }

    // Mostrar un aviso si hay un análisis guardado
    async function mostrarRecordatorio() {
        const ultimo = await leerUltimoAnalisis();
        if (ultimo) {
            console.log(`📖 Memoria: El último análisis fue sobre "${ultimo.tema}" con ${ultimo.consenso}.`);
            
            // Insertamos un pequeño aviso visual debajo de "El Filósofo dice..."
            const headerAnalisis = document.querySelector('.analysis-header');
            if (headerAnalisis) {
                const aviso = document.createElement('div');
                aviso.style.cssText = 'font-size: 0.7rem; color: #94a3b8; margin-top: 5px; padding: 5px; background: rgba(0,0,0,0.2); border-radius: 4px;';
                aviso.innerText = `💾 Memoria: Último análisis guardado (${new Date(ultimo.fecha).toLocaleTimeString()})`;
                headerAnalisis.appendChild(aviso);
            }
        }
    }

    // Detectar cuándo el Filósofo termina de escribir para guardar
    function observarTexto() {
        const target = document.getElementById('analysisContent');
        if (!target) return;

        const observer = new MutationObserver(() => {
            const textoActual = target.innerText;
            // Si el texto es largo y no es un mensaje de "recopilando", lo guardamos
            if (textoActual.length > 500 && !textoActual.includes('recopilando información')) {
                guardarAnalisis(textoActual);
            }
        });
        
        observer.observe(target, { childList: true, characterData: true, subtree: true });
    }

    // Iniciar al cargar la página
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(mostrarRecordatorio, 3000);
        setTimeout(observarTexto, 4000);
    });
})();
