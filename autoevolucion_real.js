// 🧬 AUTOVOLUCIÓN REAL Y PERSISTENTE
(function() {
    console.log("🧬 Autoevolución Real cargada.");

    const DB_NAME = 'AristotelesIA_Autoevolucion';
    const STORE_NAME = 'evoluciones';

    // 1. Abrir IndexedDB
    function abrirDB() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                }
            };
            req.onsuccess = (e) => resolve(e.target.result);
            req.onerror = (e) => reject(e.target.error);
        });
    }

    // 2. Leer el contador de evoluciones
    async function leerEvoluciones() {
        const db = await abrirDB();
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get('contador');
        
        return new Promise((resolve) => {
            req.onsuccess = (e) => {
                const data = e.target.result;
                resolve(data ? data.valor : 0);
            };
            req.onerror = () => resolve(0);
        });
    }

    // 3. Guardar el contador de evoluciones
    async function guardarEvoluciones(valor) {
        const db = await abrirDB();
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put({ id: 'contador', valor: valor });
        return tx.oncomplete;
    }

    // 4. Actualizar el DOM con el contador actual
    function actualizarContadorDOM(valor) {
        const evoEl = document.getElementById('coreEvoluciones');
        if (evoEl) evoEl.textContent = valor;
        console.log(`🧬 Evoluciones actuales: ${valor}`);
    }

    // 5. Calcular el nivel de Sabio según las evoluciones
    function calcularNivelSabio(evoluciones) {
        if (evoluciones >= 40) return 5;
        if (evoluciones >= 30) return 4;
        if (evoluciones >= 20) return 3;
        if (evoluciones >= 10) return 2;
        return 1;
    }

    // 6. Actualizar el nivel de Sabio en el panel
    function actualizarNivelSabio(nivel) {
        const panel = document.getElementById('panel-avanzado-setun');
        if (!panel) return;
        
        const h2s = panel.querySelectorAll('h2');
        if (h2s.length >= 3) {
            h2s[2].innerText = `SABIO (Nivel ${nivel})`;
        }
        console.log(`🧠 Nivel de Sabio actualizado a: ${nivel}`);
    }

    // 7. Ciclo de autoevolución
    async function cicloEvolucion() {
        // Leer contador actual
        let contador = await leerEvoluciones();
        
        // Incrementar
        contador += 1;
        
        // Guardar
        await guardarEvoluciones(contador);
        
        // Actualizar DOM
        actualizarContadorDOM(contador);
        
        // Calcular y actualizar nivel de Sabio
        const nivel = calcularNivelSabio(contador);
        actualizarNivelSabio(nivel);
        
        // Log de evolución
        console.log(`🧬 Autoevolución ejecutada: ${contador} evoluciones · Nivel Sabio: ${nivel}`);
        
        // Hacer clic en el botón de evolución si existe
        const btnEvo = document.getElementById('btnEvolucion');
        if (btnEvo && !btnEvo.disabled) {
            btnEvo.click();
        }
    }

    // 8. Inicializar al cargar
    document.addEventListener('DOMContentLoaded', async () => {
        // Leer el contador inicial
        const contadorInicial = await leerEvoluciones();
        actualizarContadorDOM(contadorInicial);
        actualizarNivelSabio(calcularNivelSabio(contadorInicial));
        
        // Ejecutar el ciclo cada 15 segundos
        setInterval(cicloEvolucion, 15000);
        
        console.log(`🧬 Autoevolución Real iniciada. Contador inicial: ${contadorInicial}`);
    });
})();
