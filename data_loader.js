// 📂 DATA LOADER - Lee configuraciones desde GitHub (carpeta data/)
(function() {
    console.log("📂 Data Loader iniciado. Leyendo configuración desde GitHub...");

    const BASE_URL = './data/';

    // 1. Cargar configuración de evolución
    async function cargarConfigEvolucion() {
        try {
            const resp = await fetch(BASE_URL + 'config_evolucion.json');
            const config = await resp.json();
            console.log("⚙️ Configuración de evolución cargada:", config);
            window.CONFIG_EVOLUCION = config;
        } catch (e) {
            console.warn("⚠️ No se pudo cargar config_evolucion.json, usando valores por defecto.");
            window.CONFIG_EVOLUCION = { intervalo_ms: 15000, consenso_base: 50, virtud_peso: 3, crisis_peso: 3 };
        }
    }

    // 2. Cargar status de CDNs
    async function cargarStatusCDNs() {
        try {
            const resp = await fetch(BASE_URL + 'status_cdns.json');
            const status = await resp.json();
            console.log("🩺 Status CDNs cargado:", status);
            window.STATUS_CDNS = status;
        } catch (e) {
            console.warn("⚠️ No se pudo cargar status_cdns.json.");
        }
    }

    // 3. Cargar plantillas de fallback
    async function cargarPlantillasFallback() {
        try {
            const resp = await fetch(BASE_URL + 'fallback_plantillas.json');
            const plantillas = await resp.json();
            console.log("📝 Plantillas de fallback cargadas:", plantillas);
            window.PLANTILLAS_FALLBACK = plantillas;
        } catch (e) {
            console.warn("⚠️ No se pudo cargar fallback_plantillas.json.");
        }
    }

    // Ejecutar al cargar
    document.addEventListener('DOMContentLoaded', () => {
        cargarConfigEvolucion();
        cargarStatusCDNs();
        cargarPlantillasFallback();
    });
})();
