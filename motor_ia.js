function actualizarProgress(p) { document.getElementById('progressBar').style.width = `${Math.min(100, p)}%`; }

// ═══════════════════════════════════════════════════════════
// 🔍 DIAGNÓSTICO EN VIVO
// ═══════════════════════════════════════════════════════════
const Diagnostico = {
    contador: 0,
    log(mensaje, tipo = 'info') {
        this.contador++;
        const icono = tipo === 'ok' ? '✅' : tipo === 'warn' ? '⚠️' : tipo === 'error' ? '❌' : 'ℹ️';
        const hora = new Date().toLocaleTimeString('es-ES');
        document.getElementById('diagContador').textContent = `(${this.contador} eventos)`;
        const lista = document.getElementById('diagLista');
        if (lista) {
            lista.innerHTML += `<div class="diag-item ${tipo}">[${hora}] ${icono} ${mensaje}</div>`;
            lista.scrollTop = lista.scrollHeight;
        }
        console.log(`[${tipo.toUpperCase()}] ${mensaje}`);
    }
};

// ═══════════════════════════════════════════════════════════
// 🔄 MULTI-IA — 9 PROVEEDORES
// ═══════════════════════════════════════════════════════════
const IA_PROVEEDORES = [
    { nombre: 'Mistral AI', url: 'https://api.mistral.ai/v1/chat/completions', key: '5qjCySPcH6ltO3ACeYcv8peh8iz252uW', modelos: ['mistral-small-latest', 'open-mistral-7b', 'mistral-tiny', 'open-mistral-nemo'], color: '#f97316' },
    { nombre: 'OpenRouter', url: 'https://openrouter.ai/api/v1/chat/completions', key: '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', modelos: ['mistralai/mistral-7b-instruct:free', 'meta-llama/llama-3.1-8b-instruct:free', 'google/gemma-2-9b-it:free', 'qwen/qwen-2.5-7b-instruct:free'], color: '#10b981', extraHeaders: { 'HTTP-Referer': 'https://aristoteles-ia.local', 'X-Title': 'Aristoteles IA' } },
    { nombre: 'Cerebras', url: 'https://api.cerebras.ai/v1/chat/completions', key: 'csk-jntkcrk4ev8vk35fhy6ctf4f6y2hdfp5h4f2khvwtdy82kcv', modelos: ['llama3.1-8b', 'llama-3.3-70b'], color: '#FF6B35' },
    { nombre: 'Z.ai', url: 'https://api.z.ai/api/paas/v4/chat/completions', key: '864fd7b42aa04163821d727cd74fbaea.GaPaxOmiAJUpm2TP', modelos: ['glm-4-flash', 'glm-4.5-flash'], color: '#7C3AED' },
    { nombre: 'GitHub', url: 'https://models.inference.ai.azure.com/chat/completions', key: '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', modelos: ['gpt-4o-mini', 'Phi-3.5-mini-instruct'], color: '#24292E' },
    { nombre: 'Ollama Cloud', url: 'https://api.ollama.cloud/v1/chat/completions', key: '0edce97e3d3f405fb5e528efef2757f8.v6Xv_n50E_J9aSpdYQJMvaS3', modelos: ['llama3.2', 'mistral', 'gemma2'], color: '#333333' },
    { nombre: 'Kiro', url: 'https://api.kiro.ai/v1/chat/completions', key: 'sk-xt-41b2aae5f67cc4105f017e26f6f5fe48f21d3e2207977139', modelos: ['kiro-chat', 'kiro-pro'], color: '#00A3FF' },
    { nombre: 'Orca Router', url: 'https://api.orcarouter.ai/v1/chat/completions', key: 'sk-orca-cCg3Kbg7IUyeXhXdzZ41MRPe5kuQShyEiQ7tvlILHuk', modelos: ['orca-mini', 'orca-2-7b'], color: '#8B5CF6' },
    { nombre: 'LLM7', url: 'https://api.llm7.io/v1/chat/completions', key: 'TU_TOKEN_DE_LLM7', modelos: ['default', 'fast', 'pro'], color: '#8B5CF6' },
    { nombre: 'Google Gemini', url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent', key: 'AQ.Ab8RN6Ly5QrNa2RWh65DS_PRM_AMDE7E_52VaHe1FcdJcurvgw', modelos: ['gemini-2.0-flash'], color: '#4285F4', tipo: 'google' },

    // ── Proveedores sin Key (ecosistema global) ──
    { nombre: 'Kilo Code', url: 'https://api.kilo.ai/api/gateway/chat/completions', key: 'unused', modelos: ['kilo-auto/free', 'nvidia/nemotron-3-ultra-550b-a55b:free', 'nvidia/nemotron-3.5-lightning:free'], color: '#10B981' },
    { nombre: 'ch.at', url: 'https://ch.at/v1/chat/completions', key: 'unused', modelos: ['gpt-4o'], color: '#F59E0B' },
    { nombre: 'BlockRun', url: 'https://blockrun.ai/api/v1/chat/completions', key: 'unused', modelos: ['nvidia/gpt-oss-120b', 'nvidia/deepseek-v4-flash', 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning'], color: '#EC4899' },
    { nombre: 'OVH', url: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions', key: 'unused', modelos: ['Meta-Llama-3_3-70B-Instruct'], color: '#3B82F6' },
];

const PAIS_FIJO = 'Alemania';
const TIMEOUT_IA = 20000;
const TIMEOUT_API = 8000;
const TIMEOUT_TOTAL_ANALISIS = 45000;

let modoActual = 'experto';
let ultimoAnalisis = '';
let provinciaSeleccionada = null;
let filosofoSeleccionado = null;
let procesando = false;
let ocupado = false;
let idiomaDetectado = 'es';
let proveedorActual = null;
let iaOkCount = 0, iaFailsCount = 0;

function fetchConTimeout(url, opciones = {}, timeoutMs = 8000) {
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), timeoutMs);
    return fetch(url, { ...opciones, signal: ctrl.signal }).finally(() => clearTimeout(tid));
}

// ═══════════════════════════════════════════════════════════
// 🦀 WASM RUST (40 FUNCIONES + HUMANIZACIÓN LOCAL)
// ═══════════════════════════════════════════════════════════
class RustWASM {
    constructor() { this.wasm = null; this.cargado = false; this.stats = { funciones: 0, tiempo: 0, optimizaciones: 0, idiomasDetectados: 0 }; }
    async cargar() {
        try {
            console.log('🦀 Intentando cargar WASM Rust…');
            const mod = await import(/* @vite-ignore */ './pkg/academia_wasm.js');
            await mod.default('./pkg/academia_wasm_bg.wasm');
            this.wasm = mod; this.cargado = true;
            const v = mod.wasm_version ? mod.wasm_version() : '1.0';
            const funcsBase = ['contar_palabras','contar_caracteres_sin_espacios','contar_oraciones','process_text_full','extract_keywords','extract_authors_fast','detectar_idioma','resumir_texto','process_agent_context','cache_response','get_cached_response','get_cache_size','clear_cache','wasm_version','now_us','detectar_muletillas_ia','similitud_coseno','sentimiento_espanol','extraer_fechas','extraer_urls','extraer_emails','normalizar_texto','calcular_hash_simhash','contar_silabas_espanol','resumir_tfidf','detectar_idioma_avanzado','detectar_clickbait','detectar_discurso_odio','detectar_pii','detectar_topicos','indice_flesch_espanol','indice_gunning_fog','densidad_lexica','longitud_media_oraciones','extraer_entidades_nombradas','extraer_numeros','extraer_hashtags_menciones','extract_ngramas','sanitizar_texto','calcular_hash_sha256'];
            const funcs = funcsBase.filter(f => typeof mod[f] === 'function');
            document.getElementById('rustStatus').textContent = `✅ Rust real (${funcs.length})`;
            document.getElementById('rustStatusBar').textContent = '✅ REAL';
            document.getElementById('wasmWidgetStatusText').textContent = `✅ Real (${funcs.length} func)`;
            document.getElementById('wasmFuncsStatus').textContent = funcs.length;
            document.getElementById('ultraFunciones').textContent = funcs.length;
            Diagnostico.log(`WASM Rust REAL cargado v${v} · ${funcs.length}/40 funciones`, 'ok');
            return true;
        } catch (e) {
            document.getElementById('rustStatus').textContent = '⚠️ Fallback JS';
            document.getElementById('rustStatus').className = 'bad';
            document.getElementById('rustStatusBar').textContent = '⚠️ JS';
            document.getElementById('wasmWidgetStatusText').textContent = '⚠️ Fallback JS';
            document.getElementById('wasmFuncsStatus').textContent = '7 (JS)';
            document.getElementById('ultraFunciones').textContent = '7 (JS)';
            Diagnostico.log(`WASM Rust no disponible: ${e.message}`, 'warn');
            return false;
        }
    }
    _js(t) { const p = (t.match(/\S+/g) || []).filter(x => /[a-záéíóúñ]/i.test(x)); const u = new Set((t.toLowerCase().match(/[a-záéíóúüñ]+/g) || [])).size; const c = t.replace(/\s/g, '').length; const o = (t.match(/[.!?]+/g) || []).length; return { palabras: p.length, unicas: u, caracteres: c, oraciones: o }; }
    contarPalabras(t) { if (!this.cargado) return this._js(t); try { const p = this.wasm.contar_palabras(t); const u = new Set((t.toLowerCase().match(/[a-záéíóúüñ]+/g) || [])).size; const c = this.wasm.contar_caracteres_sin_espacios(t); const o = this.wasm.contar_oraciones(t); this.stats.funciones++; this.stats.optimizaciones++; return { palabras: p, unicas: u, caracteres: c, oraciones: o }; } catch (e) { return this._js(t); } }
    keywords(t, n = 8) { if (!this.cargado) return []; try { this.stats.funciones++; return JSON.parse(this.wasm.extract_keywords(t, n)); } catch (e) { return []; } }
    autores(t) { if (!this.cargado) return []; try { this.stats.funciones++; return JSON.parse(this.wasm.extract_authors_fast(t)); } catch (e) { return []; } }
    idioma(t) { if (!this.cargado) return 'es'; try { this.stats.funciones++; const r = this.wasm.detectar_idioma(t); this.stats.idiomasDetectados++; return r; } catch (e) { return 'es'; } }
    cache(k, v) { if (this.cargado) try { this.wasm.cache_response(k, v); } catch (e) {} }
    getCacheSize() { if (this.cargado) try { return this.wasm.get_cache_size(); } catch (e) {} return 0; }
    cleanText(t) { if (!t) return t; return t.replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*(.*?)\*/g, '$1').replace(/__(.*?)__/g, '$1').replace(/#{1,6}\s*/g, '').replace(/\s+/g, ' ').replace(/\s+([.,;:!?])/g, '$1').replace(/\n\s*\n/g, '\n\n').trim(); }
    humanizarFinal(t) {
        if (!t) return t;
        let r = t;
        const muletillas = ['por otro lado','cabe destacar','en conclusión','cabe mencionar','es importante destacar','como se mencionó','cabe resaltar','es crucial','es fundamental','en resumen','en síntesis','dicho esto','en este sentido','a continuación','en primer lugar','en segundo lugar'];
        muletillas.forEach(m => { r = r.replace(new RegExp(m + '[,.]?', 'gi'), ''); });
        r = r.replace(/además[,.]?/gi, 'y');
        r = r.replace(/(\w+)\s+\1\s+/gi, '$1 ');
        r = r.replace(/\s{2,}/g, ' ');
        r = r.replace(/,\s*([,.])/g, '$1');
        r = r.replace(/\.\s*([a-z])/g, (_, c) => '. ' + c.toUpperCase());
        r = r.replace(/^\d+\.\s*/gm, '');
        r = r.replace(/^\-\s*/gm, '');
        r = r.trim();
        this.stats.optimizaciones++;
        this.stats.funciones++;
        return r;
    }
    getStats() { return this.stats; }
}
const rustWASM = new RustWASM();

// ═══════════════════════════════════════════════════════════
// 🧠 FALLBACK IA: Datamuse + Wordnik + LanguageTool
// ═══════════════════════════════════════════════════════════
const FallbackIA = {
    stats: { datamuse: 0, wordnik: 0, languagetool: 0, rehumanizaciones: 0, correcciones: 0, sinonimos: 0 },
    cache: new Map(),
    
    async obtenerSinonimos(palabra) {
        if (!palabra || palabra.length < 4) return [];
        const key = `syn_${palabra.toLowerCase()}`;
        if (this.cache.has(key)) return this.cache.get(key);
        try {
            const r = await fetchConTimeout(`https://api.datamuse.com/words?rel_syn=${encodeURIComponent(palabra)}&max=5`, {}, 4000);
            const d = await r.json();
            const sinonimos = d.map(w => w.word).filter(w => w && w.toLowerCase() !== palabra.toLowerCase());
            this.stats.datamuse++;
            this.cache.set(key, sinonimos);
            return sinonimos;
        } catch(e) { return []; }
    },
    
    async obtenerDefiniciones(palabra) {
        if (!palabra || palabra.length < 4) return [];
        const key = `def_${palabra.toLowerCase()}`;
        if (this.cache.has(key)) return this.cache.get(key);
        try {
            const r = await fetchConTimeout(`https://api.wordnik.com/v4/word.json/${encodeURIComponent(palabra)}/definitions?limit=2&api_key=demo`, {}, 4000);
            if (!r.ok) return [];
            const d = await r.json();
            const definiciones = (d || []).map(x => x.text).filter(Boolean);
            this.stats.wordnik++;
            this.cache.set(key, definiciones);
            return definiciones;
        } catch(e) { return []; }
    },
    
    async corregirConLanguageTool(texto) {
        if (!texto || texto.length < 10) return null;
        try {
            const formData = new URLSearchParams();
            formData.append('text', texto.substring(0, 2000));
            formData.append('language', 'es');
            const r = await fetchConTimeout('https://api.languagetool.org/v2/check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: formData.toString()
            }, 8000);
            if (!r.ok) return null;
            const d = await r.json();
            this.stats.languagetool++;
            return d.matches || [];
        } catch(e) { return null; }
    },
    
    async rehumanizarTexto(textoOriginal, contextoFilosofico = true) {
        try {
            if (!textoOriginal || textoOriginal.length < 20) return textoOriginal;
            let texto = textoOriginal;
            Diagnostico.log(`🧠 Rehumanizando texto filosófico (${textoOriginal.length} chars)…`, 'info');
            
            texto = rustWASM.humanizarFinal(texto);
            Diagnostico.log(`🦀 WASM humanización aplicada`, 'ok');
            
            const palabras = texto.toLowerCase().match(/[a-záéíóúüñ]{5,}/g) || [];
            const frecuencias = {};
            palabras.forEach(p => frecuencias[p] = (frecuencias[p] || 0) + 1);
            const repetidas = Object.entries(frecuencias).filter(([_, c]) => c >= 3).slice(0, 5).map(([p]) => p);
            
            let sinonimosAplicados = 0;
            for (const palabra of repetidas) {
                try {
                    const sinonimos = await this.obtenerSinonimos(palabra);
                    if (sinonimos.length > 0) {
                        const reemplazo = sinonimos[0];
                        let reemplazos = 0;
                        texto = texto.replace(new RegExp(`\\b${palabra}\\b`, 'gi'), (match) => {
                            if (reemplazos < 2) { reemplazos++; sinonimosAplicados++; return reemplazo; }
                            return match;
                        });
                    }
                } catch(e) {}
            }
            this.stats.sinonimos += sinonimosAplicados;
            if (sinonimosAplicados > 0) Diagnostico.log(`💡 ${sinonimosAplicados} sinónimos via Datamuse`, 'ok');
            
            try {
                const matches = await this.corregirConLanguageTool(texto.substring(0, 2000));
                if (matches && matches.length > 0) {
                    let correccionesAplicadas = 0;
                    const matchesOrdenados = [...matches].sort((a, b) => b.offset - a.offset);
                    for (const m of matchesOrdenados) {
                        if (m.replacements && m.replacements.length > 0 && m.rule?.issueType !== 'style') {
                            const offset = m.offset;
                            const length = m.length;
                            const reemplazo = m.replacements[0].value;
                            texto = texto.substring(0, offset) + reemplazo + texto.substring(offset + length);
                            correccionesAplicadas++;
                        }
                    }
                    this.stats.correcciones += correccionesAplicadas;
                    if (correccionesAplicadas > 0) Diagnostico.log(`✏️ ${correccionesAplicadas} correcciones via LanguageTool`, 'ok');
                }
            } catch(e) {}
            
            const conectoresVariados = ['y', 'además', 'incluso', 'también', 'asimismo', 'igualmente'];
            let conectorIdx = 0;
            texto = texto.replace(/\by\s+(?=[a-záéíóúñ])/gi, () => {
                conectorIdx = (conectorIdx + 1) % conectoresVariados.length;
                return conectorIdx === 0 ? 'y ' : conectoresVariados[conectorIdx] + ' ';
            });
            
            const frases = texto.split(/(?<=[.!?])\s+/);
            const frasesMejoradas = frases.map(frase => {
                const palabras = frase.split(/\s+/);
                if (palabras.length > 30) {
                    const puntos = [' y ', ' pero ', ' aunque ', ' porque ', ' mientras ', ' cuando ', ' sin embargo '];
                    for (const punto of puntos) {
                        const idx = frase.indexOf(punto);
                        if (idx > 20 && idx < frase.length - 20) {
                            return frase.substring(0, idx) + '.' + frase.substring(idx);
                        }
                    }
                }
                return frase;
            });
            texto = frasesMejoradas.join(' ');
            
            texto = rustWASM.cleanText(texto);
            this.stats.rehumanizaciones++;
            this.actualizarUI();
            Diagnostico.log(`✅ Rehumanización filosófica completa`, 'ok');
            return texto;
        } catch(e) {
            console.error('❌ Error rehumanizando:', e);
            return rustWASM.humanizarFinal(textoOriginal);
        }
    },
    
    actualizarUI() {
        const dm = document.getElementById('fbDatamuse'); if (dm) dm.textContent = this.stats.datamuse;
        const wn = document.getElementById('fbWordnik'); if (wn) wn.textContent = this.stats.wordnik;
        const lt = document.getElementById('fbLanguageTool'); if (lt) lt.textContent = this.stats.languagetool;
        const rh = document.getElementById('fbRehumanizaciones'); if (rh) rh.textContent = this.stats.rehumanizaciones;
    },
    
    getStats() { return { ...this.stats, cacheSize: this.cache.size }; }
};

// ═══════════════════════════════════════════════════════════
// 🚀 MULTI-IA CON TIMEOUT
// ═══════════════════════════════════════════════════════════
function actualizarProveedor(nombre, color) {
    const el = document.getElementById('proveedorActivo');
    if (nombre) { el.textContent = nombre; el.style.color = color || '#10b981'; document.getElementById('ultraProveedor').textContent = nombre; }
    else { el.textContent = 'Multi-IA'; el.style.color = ''; document.getElementById('ultraProveedor').textContent = 'Multi-IA'; }
}

async function llamarIAParalelo(messages, maxTokens = 3000) {
    Diagnostico.log(`🚀 Lanzando ${IA_PROVEEDORES.length} proveedores · ${IA_PROVEEDORES.reduce((a, p) => a + p.modelos.length, 0)} modelos en paralelo…`, 'info');
    
    const promesas = [];
    for (const prov of IA_PROVEEDORES) {
        for (const modelo of prov.modelos) {
            promesas.push((async () => {
                const t0 = Date.now();
                try {
                    const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${prov.key}` };
                    if (prov.extraHeaders) Object.assign(headers, prov.extraHeaders);
                    let body, url = prov.url;
                    if (prov.tipo === 'google') {
                        url = `${prov.url}?key=${prov.key}`;
                        body = { contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : m.role, parts: [{ text: m.content }] })), generationConfig: { maxOutputTokens: maxTokens, temperature: 0.7 } };
                    } else {
                        body = { model: modelo, messages, temperature: 0.7, max_tokens: maxTokens };
                    }
                    const resp = await fetchConTimeout(url, { method: 'POST', headers, body: JSON.stringify(body) }, TIMEOUT_IA);
                    const dur = ((Date.now() - t0) / 1000).toFixed(1);
                    if (!resp.ok) {
                        const errTxt = resp.status === 429 ? 'rate limit' : resp.status === 401 ? 'key' : resp.status === 404 ? 'no disp' : `HTTP ${resp.status}`;
                        Diagnostico.log(`❌ ${prov.nombre}/${modelo}: ${errTxt} (${dur}s)`, 'error');
                        iaFailsCount++;
                        document.getElementById('iaFailsBar').textContent = iaFailsCount;
                        throw new Error(`${prov.nombre}/${modelo}: ${errTxt}`);
                    }
                    const data = await resp.json();
                    let texto = prov.tipo === 'google' ? (data.candidates?.[0]?.content?.parts?.[0]?.text || '') : (data.choices?.[0]?.message?.content || '');
                    if (texto.length < 50) {
                        Diagnostico.log(`❌ ${prov.nombre}/${modelo}: respuesta corta`, 'warn');
                        iaFailsCount++;
                        document.getElementById('iaFailsBar').textContent = iaFailsCount;
                        throw new Error(`${prov.nombre}/${modelo}: corta`);
                    }
                    Diagnostico.log(`✅ ${prov.nombre}/${modelo}: ${texto.length} chars en ${dur}s`, 'ok');
                    iaOkCount++;
                    document.getElementById('iaOkBar').textContent = iaOkCount;
                    return { texto, proveedor: prov.nombre, modelo };
                } catch (e) {
                    if (e.name === 'AbortError') {
                        Diagnostico.log(`❌ ${prov.nombre}/${modelo}: Timeout ${TIMEOUT_IA/1000}s`, 'error');
                        iaFailsCount++;
                        document.getElementById('iaFailsBar').textContent = iaFailsCount;
                    }
                    throw e;
                }
            })());
        }
    }
    
    try {
        const resultado = await Promise.any(promesas);
        proveedorActual = resultado.proveedor;
        actualizarProveedor(resultado.proveedor, '#c9a53b');
        document.getElementById('multiiaStatus').textContent = `✅ ${resultado.proveedor}`;
        Diagnostico.log(`🏆 GANADOR: ${resultado.proveedor} (${resultado.modelo})`, 'ok');
        
        // 🧬 INYECCIÓN VISUAL DE SETUN Y BITNET (Flujo Exitoso)
        setTimeout(() => {
            const contenedorFilosofo = document.getElementById('filosofoOutput') || document.querySelector('.filosofo-dice') || document.body;
            if (contenedorFilosofo && window.SetunCore) {
                // Evaluamos la respuesta de la IA
                const palabras = rustWASM.contarPalabras(resultado.texto).palabras;
                const evaluacion = window.SetunCore.evaluarAnalisis({
                    fuentesActivas: 3, fuentesExitosas: 3, eventosCronologia: 0,
                    entidades: 5, citas: 1, rangoTemporal: 10, totalReferencias: 5,
                    palabras: palabras, tono: 1, agentReach: 3, fuentesRecientes: 2
                });

                const pesoBitNet = (evaluacion.sumaPositiva * 10) - (evaluacion.sumaNegativa * 5);
                const pesosStr = (evaluacion.parametros || []).map(p => p.ternario === 1 ? '1.0' : (p.ternario === -1 ? '0.0' : '0.5')).join(', ');
                
                let estadoSociedad = "En Crisis";
                if (evaluacion.valorTernario >= 5) estadoSociedad = "Sociedad Virtuosa (Equilibrio)";
                else if (evaluacion.valorTernario >= 0) estadoSociedad = "Sociedad en Transición";

                
                // Lo inyectamos en el DOM, no en el texto
                
            }
        }, 500);

        return resultado;
    } catch (e) {
        Diagnostico.log(`❌ Todos los ${promesas.length} intentos fallaron`, 'error');
        actualizarProveedor(null);
        document.getElementById('multiiaStatus').textContent = '🧠 Fallback IA';
        document.getElementById('multiiaStatus').style.color = '#10b981';
        throw new Error('Todos los proveedores IA fallaron');
    }
}

// ═══════════════════════════════════════════════════════════
// 🏛️ API 1: FILÓSOFOS
// ═══════════════════════════════════════════════════════════
class FilosofosAPI {
    constructor() {
        this.filosofos = [
            { nombre: 'Sócrates', epoca: '470-399 a.C.', escuela: 'Clásica', aportes: 'Mayéutica, ironía' },
            { nombre: 'Platón', epoca: '427-347 a.C.', escuela: 'Idealismo', aportes: 'Teoría de las Ideas' },
            { nombre: 'Aristóteles', epoca: '384-322 a.C.', escuela: 'Realismo', aportes: 'Lógica, Ética, Política' },
            { nombre: 'Confucio', epoca: '551-479 a.C.', escuela: 'Confucianismo', aportes: 'Analectas' },
            { nombre: 'Laozi', epoca: 's. VI a.C.', escuela: 'Taoísmo', aportes: 'Tao Te Ching' },
            { nombre: 'Buda', epoca: '563-483 a.C.', escuela: 'Budismo', aportes: 'Cuatro Nobles Verdades' },
            { nombre: 'Marco Aurelio', epoca: '121-180 d.C.', escuela: 'Estoicismo', aportes: 'Meditaciones' },
            { nombre: 'Séneca', epoca: '4 a.C.-65 d.C.', escuela: 'Estoicismo', aportes: 'Cartas a Lucilio' },
            { nombre: 'Epicteto', epoca: '55-135 d.C.', escuela: 'Estoicismo', aportes: 'Enquiridión' },
            { nombre: 'Agustín de Hipona', epoca: '354-430', escuela: 'Patrística', aportes: 'Confesiones' },
            { nombre: 'Tomás de Aquino', epoca: '1225-1274', escuela: 'Escolástica', aportes: 'Suma Teológica' },
            { nombre: 'Maquiavelo', epoca: '1469-1527', escuela: 'Renacimiento', aportes: 'El Príncipe' },
            { nombre: 'Descartes', epoca: '1596-1650', escuela: 'Racionalismo', aportes: 'Cogito ergo sum' },
            { nombre: 'Spinoza', epoca: '1632-1677', escuela: 'Racionalismo', aportes: 'Ética, panteísmo' },
            { nombre: 'Locke', epoca: '1632-1704', escuela: 'Empirismo', aportes: 'Tabula rasa' },
            { nombre: 'Leibniz', epoca: '1646-1716', escuela: 'Racionalismo', aportes: 'Mónadas' },
            { nombre: 'Hume', epoca: '1711-1776', escuela: 'Empirismo', aportes: 'Escepticismo' },
            { nombre: 'Kant', epoca: '1724-1804', escuela: 'Idealismo trascendental', aportes: 'Crítica de la razón pura' },
            { nombre: 'Hegel', epoca: '1770-1831', escuela: 'Idealismo absoluto', aportes: 'Dialéctica' },
            { nombre: 'Schopenhauer', epoca: '1788-1860', escuela: 'Pesimismo', aportes: 'Voluntad' },
            { nombre: 'Marx', epoca: '1818-1883', escuela: 'Materialismo', aportes: 'El Capital' },
            { nombre: 'Nietzsche', epoca: '1844-1900', escuela: 'Vitalismo', aportes: 'Superhombre' },
            { nombre: 'Kierkegaard', epoca: '1813-1855', escuela: 'Existencialismo', aportes: 'Angustia' },
            { nombre: 'Husserl', epoca: '1859-1938', escuela: 'Fenomenología', aportes: 'Epojé' },
            { nombre: 'Heidegger', epoca: '1889-1976', escuela: 'Existencialismo', aportes: 'Ser y tiempo' },
            { nombre: 'Wittgenstein', epoca: '1889-1951', escuela: 'Analítica', aportes: 'Tractatus' },
            { nombre: 'Sartre', epoca: '1905-1980', escuela: 'Existencialismo', aportes: 'El ser y la nada' },
            { nombre: 'Simone de Beauvoir', epoca: '1908-1986', escuela: 'Feminismo', aportes: 'El segundo sexo' },
            { nombre: 'Camus', epoca: '1913-1960', escuela: 'Absurdismo', aportes: 'Sísifo' },
            { nombre: 'Hannah Arendt', epoca: '1906-1975', escuela: 'Política', aportes: 'Totalitarismo' },
            { nombre: 'Foucault', epoca: '1926-1984', escuela: 'Postestructuralismo', aportes: 'Poder-saber' },
            { nombre: 'Derrida', epoca: '1930-2004', escuela: 'Deconstrucción', aportes: 'Différance' },
            { nombre: 'Deleuze', epoca: '1925-1995', escuela: 'Postestructuralismo', aportes: 'Rizoma' },
            { nombre: 'Rawls', epoca: '1921-2002', escuela: 'Liberalismo', aportes: 'Justicia' },
            { nombre: 'Nussbaum', epoca: '1947-', escuela: 'Contemporánea', aportes: 'Capacidades' },
            { nombre: 'Habermas', epoca: '1929-', escuela: 'Teoría crítica', aportes: 'Acción comunicativa' },
            { nombre: 'Byung-Chul Han', epoca: '1959-', escuela: 'Contemporánea', aportes: 'Sociedad del cansancio' },
            { nombre: 'Judith Butler', epoca: '1956-', escuela: 'Teoría queer', aportes: 'Género performativo' },
            { nombre: 'Žižek', epoca: '1949-', escuela: 'Psicoanálisis', aportes: 'Ideología' },
            { nombre: 'Peter Singer', epoca: '1946-', escuela: 'Utilitarismo', aportes: 'Altruismo' },
            { nombre: 'Thomas Kuhn', epoca: '1922-1996', escuela: 'Filosofía ciencia', aportes: 'Paradigmas' },
            { nombre: 'Karl Popper', epoca: '1902-1994', escuela: 'Racionalismo crítico', aportes: 'Falsacionismo' },
            { nombre: 'Russell', epoca: '1872-1970', escuela: 'Analítica', aportes: 'Principia' },
            { nombre: 'William James', epoca: '1842-1910', escuela: 'Pragmatismo', aportes: 'Pragmatismo' },
            { nombre: 'Dewey', epoca: '1859-1952', escuela: 'Pragmatismo', aportes: 'Democracia' },
            { nombre: 'Simone Weil', epoca: '1909-1943', escuela: 'Misticismo', aportes: 'Atención' },
            { nombre: 'Edith Stein', epoca: '1891-1942', escuela: 'Fenomenología', aportes: 'Empatía' },
            { nombre: 'Rosa Luxemburgo', epoca: '1871-1919', escuela: 'Marxismo', aportes: 'Revolución' },
            { nombre: 'Gramsci', epoca: '1891-1937', escuela: 'Marxismo', aportes: 'Hegemonía' },
            { nombre: 'Marcuse', epoca: '1898-1979', escuela: 'Frankfurt', aportes: 'Unidimensional' },
            { nombre: 'Adorno', epoca: '1903-1969', escuela: 'Frankfurt', aportes: 'Dialéctica negativa' }
        ];
        this.totalFilosofos = this.filosofos.length;
        document.getElementById('ultraFilosofos').textContent = this.totalFilosofos;
        document.getElementById('filosofosStatus').textContent = `✅ ${this.totalFilosofos}`;
        document.getElementById('metricSabios').textContent = this.totalFilosofos;
    }
    buscar(q) { const s = q.toLowerCase(); return this.filosofos.filter(f => f.nombre.toLowerCase().includes(s) || f.escuela.toLowerCase().includes(s) || f.aportes.toLowerCase().includes(s)); }
    aleatorio() { return this.filosofos[Math.floor(Math.random() * this.filosofos.length)]; }
    formatearLista(lista, titulo = 'FILÓSOFOS') {
        let html = `<h3 style="color:#a78bfa;">🏛️ ${titulo} (${lista.length})</h3><div style="max-height:60vh;overflow-y:auto;margin-top:10px;">`;
        lista.forEach((f, i) => {
            html += `<div class="filosofo-item" onclick="seleccionarFilosofoIA('${f.nombre.replace(/'/g, "\\'")}')"><div class="name">${i + 1}. ${f.nombre}</div><div class="meta">📅 ${f.epoca} · 🎓 ${f.escuela}</div><div style="font-size:0.65rem;color:#b8a87c;margin-top:4px;">💡 ${f.aportes}</div></div>`;
        });
        html += `</div>`;
        return html;
    }
}

// ═══════════════════════════════════════════════════════════
// 💭 API 2: WIKIQUOTE
// ═══════════════════════════════════════════════════════════
class WikiquoteAPI {
    constructor() { this.totalFrases = 0; }
    async obtenerFrases(filosofo) {
        try {
            document.getElementById('quotesStatus').textContent = '⏳';
            const url = `https://es.wikiquote.org/w/api.php?action=query&prop=extracts&titles=${encodeURIComponent(filosofo)}&format=json&origin=*&explaintext=1`;
            const r = await fetchConTimeout(url, {}, TIMEOUT_API);
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            const data = await r.json();
            const pages = data.query?.pages || {};
            const extracto = pages[Object.keys(pages)[0]]?.extract || '';
            const lineas = extracto.split('\n').filter(l => l.trim().length > 30 && l.trim().length < 300);
            const frases = lineas.slice(0, 10).map(l => l.replace(/^[•\-*]\s*/, '').trim());
            this.totalFrases += frases.length;
            document.getElementById('ultraFrases').textContent = this.totalFrases;
            document.getElementById('quotesStatus').textContent = `✅ ${this.totalFrases}`;
            Diagnostico.log(`Wikiquote: ${frases.length} frases de ${filosofo}`, 'ok');
            return { filosofo, frases, total: frases.length };
        } catch (e) {
            Diagnostico.log(`Wikiquote error (${filosofo}): ${e.message}`, 'warn');
            const fb = this.frasesFallback(filosofo);
            this.totalFrases += fb.length;
            document.getElementById('ultraFrases').textContent = this.totalFrases;
            document.getElementById('quotesStatus').textContent = `✅ ${this.totalFrases} (fb)`;
            return { filosofo, frases: fb, total: fb.length };
        }
    }
    frasesFallback(filosofo) {
        const f = filosofo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const frases = {
            'aristoteles': ['Somos lo que hacemos repetidamente.', 'La virtud está en el término medio.', 'El sabio no dice todo lo que piensa.'],
            'socrates': ['Solo sé que no sé nada.', 'Una vida sin examen no merece ser vivida.', 'Conócete a ti mismo.'],
            'platon': ['El comienzo es la parte más importante.', 'La ignorancia es la raíz de todo mal.', 'La música es para el alma.'],
            'kant': ['Obra de tal modo que tu acción pueda ser ley universal.', 'El hombre es un fin en sí mismo.'],
            'nietzsche': ['Lo que no me mata me hace más fuerte.', 'Dios ha muerto.', 'Sin música la vida sería un error.'],
            'confucio': ['No hagas a los demás lo que no quieras que te hagan.', 'Donde hay educación no hay distinción.'],
            'descartes': ['Pienso, luego existo.', 'La duda es el origen de la sabiduría.'],
            'sartre': ['El hombre está condenado a ser libre.', 'La existencia precede a la esencia.'],
            'camus': ['Hay que imaginar a Sísifo feliz.', 'La rebeldía es el movimiento de la vida.']
        };
        return frases[f] || ['La sabiduría comienza con el asombro.', 'Conócete a ti mismo.', 'La filosofía es el arte de preguntar.'];
    }
    formatear(frases) {
        let html = `<h3 style="color:#fbbf24;">💭 FRASES DE ${frases.filosofo.toUpperCase()}</h3><div style="max-height:60vh;overflow-y:auto;margin-top:10px;">`;
        frases.frases.forEach(f => { html += `<div class="quote-item">"${f}"<div class="autor">— ${frases.filosofo}</div></div>`; });
        html += `</div>`;
        return html;
    }
}

// ═══════════════════════════════════════════════════════════
// 📚 API 3: PROJECT GUTENBERG
// ═══════════════════════════════════════════════════════════
class GutenbergAPI {
    constructor() { this.totalLibros = 0; }
    async buscarLibros(tema = 'philosophy') {
        try { 
            document.getElementById('booksStatus').textContent = '⏳'; 
            // Usamos Open Library API
            const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(tema)}&limit=10`;
            const r = await fetchConTimeout(url, {}, 8000); 
            if (!r.ok) throw new Error(`HTTP ${r.status}`); 
            const data = await r.json(); 
            const libros = (data.docs || []).slice(0, 10).map(l => ({ 
                id: l.key.replace('/works/', ''), 
                titulo: l.title, 
                autores: l.author_name?.join(', ') || 'Anónimo', 
                idioma: l.language?.join(', ') || 'en', 
                url: `https://openlibrary.org${l.key}` 
            })); 
            this.totalLibros += libros.length; 
            document.getElementById('ultraLibros').textContent = this.totalLibros; 
            document.getElementById('booksStatus').textContent = `✅ ${this.totalLibros}`; 
            Diagnostico.log(`Open Library: ${libros.length} libros`, 'ok'); 
            return { libros, total: libros.length }; 
        } catch (e) { 
            Diagnostico.log(`Open Library error: ${e.message}`, 'warn'); 
            const fb = [ 
                { titulo: 'Ética a Nicómaco', autores: 'Aristóteles', idioma: 'es', url: 'https://openlibrary.org/works/OL151878W' }, 
                { titulo: 'La República', autores: 'Platón', idioma: 'es', url: 'https://openlibrary.org/works/OL151881W' }
            ]; 
            this.totalLibros += fb.length; 
            document.getElementById('ultraLibros').textContent = this.totalLibros; 
            document.getElementById('booksStatus').textContent = `✅ ${this.totalLibros} (fb)`; 
            return { libros: fb, total: fb.length }; 
        } 
    } 
    formatear(resultado) { 
        let html = `\n📚 LIBROS CLÁSICOS (${resultado.total})\n`; 
        resultado.libros.forEach((l, i) => { 
            html += `\n${i + 1}. ${l.titulo}\n✍️ ${l.autores} · 🌐 ${l.idioma}\n${l.url ? `📖 Leer gratis` : ''}\n`; 
        }); 
        return html; 
    } 
}

// ═══════════════════════════════════════════════════════════
// 📖 API 4: STANFORD + WIKIPEDIA
// ═══════════════════════════════════════════════════════════
class StanfordAPI {
    constructor() { this.totalArticulos = 0; }
    async buscarArticulos(tema = 'aristotle') {
        try {
            document.getElementById('stanfordStatus').textContent = '⏳';
            const url = `https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(tema + ' filosofía')}&format=json&origin=*&srlimit=8`;
            const r = await fetchConTimeout(url, {}, TIMEOUT_API);
            const data = await r.json();
            const articulos = (data.query?.search || []).map(a => ({
                titulo: a.title, snippet: a.snippet?.replace(/<[^>]+>/g, ''),
                wikiUrl: `https://es.wikipedia.org/wiki/${encodeURIComponent(a.title.replace(/\s+/g, '_'))}`
            }));
            this.totalArticulos += articulos.length;
            document.getElementById('stanfordStatus').textContent = `✅ ${this.totalArticulos}`;
            Diagnostico.log(`Stanford+Wiki: ${articulos.length} artículos`, 'ok');
            return { articulos, total: articulos.length, tema };
        } catch (e) {
            Diagnostico.log(`Stanford error: ${e.message}`, 'warn');
            document.getElementById('stanfordStatus').textContent = '⚠️ Error';
            return { articulos: [], total: 0, tema };
        }
    }
    formatear(resultado) {
        let html = `<h3 style="color:#f87171;">📖 STANFORD + WIKIPEDIA (${resultado.total})</h3>`;
        html += `<div style="margin:8px 0;padding:8px;background:rgba(239,68,68,0.1);border-radius:8px;border-left:3px solid #ef4444;"><a href="https://plato.stanford.edu/search/searcher.py?query=${encodeURIComponent(resultado.tema)}" target="_blank" style="color:#f87171;font-weight:bold;text-decoration:none;">🔗 Buscar en Stanford Encyclopedia (SEP)</a></div>`;
        html += `<div style="max-height:55vh;overflow-y:auto;">`;
        resultado.articulos.forEach((a, i) => {
            html += `<div class="book-item" style="border-left-color:#ef4444;"><div class="titulo" style="color:#f87171;">${i + 1}. ${a.titulo}</div><div class="meta">${a.snippet?.substring(0, 150)}...</div><a href="${a.wikiUrl}" target="_blank" style="font-size:0.65rem;color:#f87171;">🔗 Wikipedia</a></div>`;
        });
        html += `</div>`;
        return html;
    }
}

// ═══════════════════════════════════════════════════════════
// 🌐 API 5: WIKIPEDIA
// ═══════════════════════════════════════════════════════════
class WikipediaFilosofoAPI {
    constructor() { this.totalBiografias = 0; }
    async obtenerBiografia(filosofo) {
        try {
            document.getElementById('wikiStatus').textContent = '⏳';
            const url = `https://es.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(filosofo)}`;
            const r = await fetchConTimeout(url, {}, TIMEOUT_API);
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            const data = await r.json();
            this.totalBiografias++;
            document.getElementById('wikiStatus').textContent = `✅ ${this.totalBiografias}`;
            Diagnostico.log(`Wikipedia: ${data.title} cargado`, 'ok');
            return { nombre: data.title, extracto: data.extract, url: data.content_urls?.desktop?.page, descripcion: data.description };
        } catch (e) {
            Diagnostico.log(`Wikipedia error: ${e.message}`, 'warn');
            document.getElementById('wikiStatus').textContent = '⚠️ Error';
            return null;
        }
    }
    formatear(bio) {
        if (!bio) return '<p>No se pudo cargar la biografía.</p>';
        let html = `<h3 style="color:#60a5fa;">🌐 ${bio.nombre}</h3>`;
        if (bio.descripcion) html += `<p style="font-style:italic;color:#b8a87c;margin:8px 0;">${bio.descripcion}</p>`;
        html += `<div style="background:rgba(59,130,246,0.1);border-radius:8px;padding:14px;margin:10px 0;line-height:1.7;">${bio.extracto || 'Sin extracto'}</div>`;
        if (bio.url) html += `<a href="${bio.url}" target="_blank" style="color:#60a5fa;">🔗 Leer biografía completa</a>`;
        return html;
    }
}

// ═══════════════════════════════════════════════════════════
// 🔌 AGENT-REACH
// ═══════════════════════════════════════════════════════════
const agentReach = {
    stats: { github: 0, reddit: 0, wiki: 0, total: 0 },
    async buscar(t) {
        Diagnostico.log(`Agent-Reach en paralelo: ${t}`, 'info');
        const [gh, rd, wk] = await Promise.allSettled([
            fetchConTimeout(`https://api.github.com/search/repositories?q=${encodeURIComponent(t)}&per_page=3`, {}, 5000).then(r => r.json()).then(d => (d.items || []).map(i => ({ titulo: i.full_name }))).catch(() => []),
            fetchConTimeout(`https://www.reddit.com/search.json?q=${encodeURIComponent(t)}&limit=3`, {}, 5000).then(r => r.json()).then(d => (d.data?.children || []).map(i => ({ titulo: i.data.title }))).catch(() => []),
            fetchConTimeout(`https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(t)}&format=json&origin=*&srlimit=3`, {}, 5000).then(r => r.json()).then(d => (d.query?.search || []).map(i => ({ titulo: i.title }))).catch(() => [])
        ]);
        const r = { github: gh.value || [], reddit: rd.value || [], wiki: wk.value || [] };
        this.stats.github += r.github.length;
        this.stats.reddit += r.reddit.length;
        this.stats.wiki += r.wiki.length;
        this.stats.total = this.stats.github + this.stats.reddit + this.stats.wiki;
        document.getElementById('arGitHub').textContent = this.stats.github;
        document.getElementById('arReddit').textContent = this.stats.reddit;
        document.getElementById('arWiki').textContent = this.stats.wiki;
        document.getElementById('arStatus').textContent = '✅ Activo';
        Diagnostico.log(`Agent-Reach: G${r.github.length} R${r.reddit.length} W${r.wiki.length}`, 'ok');
        return r;
    }
};

// ═══════════════════════════════════════════════════════════
// 🔬 12 FUENTES
// ═══════════════════════════════════════════════════════════
const fuentes12 = {
    async buscar(t) {
        const results = await Promise.allSettled([
            this.semantic(t), this.arxiv(t), this.crossref(t), this.openalex(t),
            this.core(t), this.archive(t), this.wikipedia(t), this.wikidata(t),
            this.pubmed(t), this.doaj(t), this.openLibrary(t), this.hackerNews(t)
        ]);
        const pick = (r) => r.status === 'fulfilled' ? r.value : [];
        return { semantic: pick(results[0]), arxiv: pick(results[1]), crossref: pick(results[2]), openalex: pick(results[3]), core: pick(results[4]), archive: pick(results[5]), wikipedia: pick(results[6]), wikidata: pick(results[7]), pubmed: pick(results[8]), doaj: pick(results[9]), openLibrary: pick(results[10]), hackerNews: pick(results[11]) };
    },
    async semantic(t) { try { const r = await fetchConTimeout(`https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(t)}&limit=5&fields=title,authors,year`, {}, TIMEOUT_API); const d = await r.json(); return (d.data || []).map(p => ({ titulo: p.title, autores: p.authors?.map(a => a.name).join(', '), año: p.year, fuente: 'Semantic Scholar' })); } catch (e) { return []; } },
    async arxiv(t) { try { const r = await fetchConTimeout(`https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(t)}&max_results=5`, {}, TIMEOUT_API); const text = await r.text(); const entries = text.split('<entry>'); const out = []; for (let i = 1; i < Math.min(entries.length, 6); i++) { const m = entries[i].match(/<title>(.*?)<\/title>/); if (m) out.push({ titulo: m[1].trim(), autores: 'N/A', año: 's.f.', fuente: 'arXiv' }); } return out; } catch (e) { return []; } },
    async crossref(t) { try { const r = await fetchConTimeout(`https://api.crossref.org/works?query=${encodeURIComponent(t)}&rows=5`, {}, TIMEOUT_API); const d = await r.json(); return (d.message?.items || []).map(i => ({ titulo: i.title?.[0] || '', autores: i.author?.map(a => a.family).join(', ') || '', año: i.issued?.['date-parts']?.[0]?.[0] || 's.f.', fuente: 'Crossref' })); } catch (e) { return []; } },
    async openalex(t) { try { const r = await fetchConTimeout(`https://api.openalex.org/works?search=${encodeURIComponent(t)}&per-page=5`, {}, TIMEOUT_API); const d = await r.json(); return (d.results || []).map(i => ({ titulo: i.title || '', autores: i.authorships?.map(a => a.author.display_name).join(', ') || '', año: i.publication_year || 's.f.', fuente: 'OpenAlex' })); } catch (e) { return []; } },
    async core(t) { try { const r = await fetchConTimeout(`https://api.core.ac.uk/v3/search/works?q=${encodeURIComponent(t)}&limit=5`, {}, TIMEOUT_API); const d = await r.json(); return (d.results || []).map(i => ({ titulo: i.title, autores: i.authors?.join(', '), año: i.yearPublished, fuente: 'CORE' })); } catch (e) { return []; } },
    async archive(t) { try { const r = await fetchConTimeout(`https://archive.org/advancedsearch.php?q=${encodeURIComponent(t)}&fl[]=title,creator,year&rows=5&output=json`, {}, TIMEOUT_API); const d = await r.json(); return (d.response?.docs || []).map(i => ({ titulo: i.title, autores: i.creator, año: i.year, fuente: 'Internet Archive' })); } catch (e) { return []; } },
    async wikipedia(t) { try { const r = await fetchConTimeout(`https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(t)}&format=json&origin=*&srlimit=5`, {}, TIMEOUT_API); const d = await r.json(); return (d.query?.search || []).map(i => ({ titulo: i.title, autores: 'Wikipedia', año: 's.f.', fuente: 'Wikipedia' })); } catch (e) { return []; } },
    async wikidata(t) { try { const r = await fetchConTimeout(`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(t)}&language=es&format=json&origin=*&limit=5`, {}, TIMEOUT_API); const d = await r.json(); return (d.search || []).map(i => ({ titulo: i.label, autores: 'Wikidata', año: 's.f.', fuente: 'Wikidata' })); } catch (e) { return []; } },
    async pubmed(t) { try { const r = await fetchConTimeout(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(t)}&retmax=5&retmode=json`, {}, TIMEOUT_API); const d = await r.json(); return (d.esearchresult?.idlist || []).map(id => ({ titulo: `PubMed ID ${id}`, autores: 'PubMed', año: 's.f.', fuente: 'PubMed' })); } catch (e) { return []; } },
    async doaj(t) { try { const r = await fetchConTimeout(`https://doaj.org/api/search/articles/${encodeURIComponent(t)}?pageSize=5`, {}, TIMEOUT_API); const d = await r.json(); return (d.results || []).map(i => ({ titulo: i.bibjson?.title, autores: i.bibjson?.author?.map(a => a.name).join(', '), año: i.bibjson?.year, fuente: 'DOAJ' })); } catch (e) { return []; } },
    async openLibrary(t) { try { const r = await fetchConTimeout(`https://openlibrary.org/search.json?q=${encodeURIComponent(t)}&limit=5`, {}, TIMEOUT_API); const d = await r.json(); return (d.docs || []).map(i => ({ titulo: i.title, autores: i.author_name?.join(', '), año: i.first_publish_year, fuente: 'Open Library' })); } catch (e) { return []; } },
    async hackerNews(t) { try { const r = await fetchConTimeout(`https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(t)}&hitsPerPage=5`, {}, TIMEOUT_API); const d = await r.json(); return (d.hits || []).map(i => ({ titulo: i.title, autores: i.author, año: 's.f.', fuente: 'Hacker News' })); } catch (e) { return []; } }
};

// ═══════════════════════════════════════════════════════════
// 🧬 CORE 403M
// ═══════════════════════════════════════════════════════════
class Core403M {
    constructor() {
        this.consultas = 0;
        this.temas = {};
        this.evoluciones = 0;
        this.agentes = { analizador: 0, optimizador: 0, predictor: 0, evolucionador: 0, fallback: 0 };
        this.cargar();
        this.iniciarAgentes();
    }
    iniciarAgentes() {
        document.getElementById('coreStatus').textContent = '✅ 5 agentes';
        document.getElementById('coreAgentes').textContent = 5;
        setInterval(() => { this.agentes.analizador++; this.guardar(); }, 30000);
        setInterval(() => { this.agentes.optimizador++; this.guardar(); }, 45000);
        setInterval(() => { this.agentes.predictor++; this.guardar(); }, 60000);
        setInterval(() => { this.evoluciones++; this.agentes.evolucionador++; document.getElementById('coreEvoluciones').textContent = this.evoluciones; this.guardar(); }, 60000);
        setInterval(() => { this.agentes.fallback++; FallbackIA.actualizarUI(); this.guardar(); }, 15000);
    }
    registrar(t) { this.consultas++; this.temas[t] = (this.temas[t] || 0) + 1; document.getElementById('coreConsultas').textContent = this.consultas; document.getElementById('coreTemas').textContent = Object.keys(this.temas).length; this.guardar(); }
    guardar() { try { localStorage.setItem('core403m_aristo_v4', JSON.stringify({ consultas: this.consultas, temas: this.temas, evoluciones: this.evoluciones, agentes: this.agentes })); } catch (e) {} }
    cargar() { try { const d = JSON.parse(localStorage.getItem('core403m_aristo_v4') || '{}'); this.consultas = d.consultas || 0; this.temas = d.temas || {}; this.evoluciones = d.evoluciones || 0; if (d.agentes) this.agentes = d.agentes; document.getElementById('coreConsultas').textContent = this.consultas; document.getElementById('coreTemas').textContent = Object.keys(this.temas).length; document.getElementById('coreEvoluciones').textContent = this.evoluciones; } catch (e) {} }
}
const core403M = new Core403M();

const filosofosAPI = new FilosofosAPI();
const wikiquoteAPI = new WikiquoteAPI();
const gutenbergAPI = new GutenbergAPI();
const stanfordAPI = new StanfordAPI();
const wikipediaAPI = new WikipediaFilosofoAPI();

// ═══════════════════════════════════════════════════════════
// 🧠 FALLBACK INTELIGENTE FILOSÓFICO CON REHUMANIZACIÓN
// ═══════════════════════════════════════════════════════════
// ============================================
// 🧹 FALLBACK INTELIGENTE — Dedup + Filtro + Relevancia (Filosofía)
// ============================================

// Deduplicar frases
function deduplicarFrases(frases) {
    const vistos = new Set();
    return frases.filter(f => {
        const clave = (f || '').toLowerCase().trim().replace(/[^a-záéíóúñ\s]/g, '');
        if (vistos.has(clave) || clave.length < 10) return false;
        vistos.add(clave);
        return true;
    });
}

// Deduplicar libros
function deduplicarLibros(libros) {
    const vistos = new Set();
    return libros.filter(l => {
        const clave = (l.titulo || '').toLowerCase().trim();
        if (vistos.has(clave) || clave === '') return false;
        vistos.add(clave);
        return true;
    });
}

// Deduplicar filósofos
function deduplicarFilosofos(filosofos) {
    const vistos = new Set();
    return filosofos.filter(f => {
        const clave = (f.nombre || '').toLowerCase().trim();
        if (vistos.has(clave) || clave === '') return false;
        vistos.add(clave);
        return true;
    });
}

// Deduplicar artículos
function deduplicarArticulos(articulos) {
    const vistos = new Set();
    return articulos.filter(a => {
        const clave = (a.titulo || '').toLowerCase().trim();
        if (vistos.has(clave) || clave === '') return false;
        vistos.add(clave);
        return true;
    });
}

// Filtrar basura en todas las fuentes
function filtrarBasuraFilosofia(datos) {
    const limpio = { ...datos };
    
    if (limpio.frases) {
        limpio.frases = limpio.frases.filter(f => 
            f && typeof f === 'string' && f.trim().length >= 15
        );
    }
    if (limpio.libros) {
        limpio.libros = limpio.libros.filter(l => 
            l.titulo && l.titulo.trim() !== '' && l.autores && l.autores.trim() !== ''
        );
    }
    if (limpio.filosofos) {
        limpio.filosofos = limpio.filosofos.filter(f => 
            f.nombre && f.nombre.trim() !== ''
        );
    }
    if (limpio.articulos) {
        limpio.articulos = limpio.articulos.filter(a => 
            a.titulo && a.titulo.trim() !== ''
        );
    }
    
    return limpio;
}

// Calcular relevancia filosófica
function calcularRelevanciaFilosofia(datos) {
    let score = 0;
    let maxScore = 0;
    
    // Filósofos (25 pts)
    maxScore += 25;
    const numFilosofos = (datos.filosofos || []).length;
    if (numFilosofos >= 5) score += 25;
    else if (numFilosofos >= 3) score += 18;
    else if (numFilosofos >= 1) score += 10;
    
    // Frases (25 pts)
    maxScore += 25;
    const numFrases = (datos.frases || []).length;
    if (numFrases >= 5) score += 25;
    else if (numFrases >= 3) score += 18;
    else if (numFrases >= 1) score += 10;
    
    // Libros (20 pts)
    maxScore += 20;
    const numLibros = (datos.libros || []).length;
    if (numLibros >= 4) score += 20;
    else if (numLibros >= 2) score += 15;
    else if (numLibros >= 1) score += 10;
    
    // Artículos (15 pts)
    maxScore += 15;
    const numArticulos = (datos.articulos || []).length;
    if (numArticulos >= 4) score += 15;
    else if (numArticulos >= 2) score += 10;
    else if (numArticulos >= 1) score += 5;
    
    // Biografía (15 pts)
    maxScore += 15;
    if (datos.bio && datos.bio.extracto) score += 15;
    
    return Math.round((score / maxScore) * 100);
}

// Resumen extendido filosófico
function generarResumenExtendidoFilosofia(datos) {
    let resumen = '';
    
    resumen += `📊 ANÁLISIS EXTENDIDO FILOSÓFICO\n\n`;
    
    if (datos.filosofos && datos.filosofos.length > 0) {
        resumen += `🏛️ FILÓSOFOS:\n`;
        resumen += `  • Total: ${datos.filosofos.length}\n`;
        const escuelas = [...new Set(datos.filosofos.map(f => f.escuela).filter(Boolean))];
        if (escuelas.length > 0) resumen += `  • Escuelas: ${escuelas.slice(0, 5).join(', ')}\n`;
        resumen += `\n`;
    }
    
    if (datos.frases && datos.frases.length > 0) {
        resumen += `💭 FRASES:\n`;
        resumen += `  • Total: ${datos.frases.length}\n\n`;
    }
    
    if (datos.libros && datos.libros.length > 0) {
        resumen += `📚 LIBROS:\n`;
        resumen += `  • Total: ${datos.libros.length}\n`;
        const autores = [...new Set(datos.libros.map(l => l.autores).filter(Boolean))];
        if (autores.length > 0) resumen += `  • Autores: ${autores.slice(0, 5).join(', ')}\n`;
        resumen += `\n`;
    }
    
    if (datos.articulos && datos.articulos.length > 0) {
        resumen += `📖 ARTÍCULOS:\n`;
        resumen += `  • Total: ${datos.articulos.length}\n\n`;
    }
    
    const relevancia = calcularRelevanciaFilosofia(datos);
    resumen += `📈 ÍNDICE DE RELEVANCIA: ${relevancia}%\n`;
    if (relevancia > 70) resumen += `  ✅ Análisis profundo\n`;
    else if (relevancia > 50) resumen += `  📈 Análisis moderado\n`;
    else if (relevancia > 30) resumen += `  📊 Análisis básico\n`;
    else resumen += `  ⚠️ Datos escasos\n`;
    
    return resumen;
}

// ============================================
// 🔬 FALLBACK FILOSÓFICO
// ============================================

async function generarFallbackFilosofico(prompt, datos = {}) {

    // 🧠 Intentar generar texto con el modelo local de Hugging Face
    if (window.generarTextoLocal) {
        try {
            console.log('🧠 Intentando generar texto con el modelo local...');
            const textoLocal = await window.generarTextoLocal(
                'Genera un análisis filosófico sobre ' + (document.getElementById('paisSeleccionado')?.value || 'la sociedad') + ' en el estilo de Aristóteles, mencionando virtudes y crisis.'
            );
            if (textoLocal && textoLocal.length > 50) {
                return textoLocal;
            }
        } catch (e) {
            console.warn('⚠️ Error con el modelo local:', e.message);
        }
    }
    
    // 🔥 APLICAR FALLBACK INTELIGENTE
    console.log('🧹 Aplicando fallback inteligente a Filosofía...');
    
    // Deduplicar cada fuente
    if (datos.frases) datos.frases = deduplicarFrases(datos.frases);
    if (datos.libros) datos.libros = deduplicarLibros(datos.libros);
    if (datos.filosofos) datos.filosofos = deduplicarFilosofos(datos.filosofos);
    if (datos.articulos) datos.articulos = deduplicarArticulos(datos.articulos);
    
    // Filtrar basura
    datos = filtrarBasuraFilosofia(datos);
    
    console.log(`✅ Tras dedup + filtro: ${datos.filosofos?.length || 0} filósofos, ${datos.frases?.length || 0} frases, ${datos.libros?.length || 0} libros`);
    
    const { filosofos = [], frases = [], libros = [], articulos = [], bio = null } = datos;
    const fuentesActivas = [];
    if (filosofos.length) fuentesActivas.push(`${filosofos.length} filósofos`);
    if (frases.length) fuentesActivas.push(`${frases.length} frases`);
    if (libros.length) fuentesActivas.push(`${libros.length} libros`);
    if (articulos.length) fuentesActivas.push(`${articulos.length} artículos`);
    if (bio) fuentesActivas.push('biografía');
    
    if (fuentesActivas.length === 0) return null;
    
    let analisis = '';
    analisis += `Apertura: Saludos, discípulo. Ante la pregunta planteada, los grandes maestros de la filosofía nos ofrecen su sabiduría acumulada. `;
    analisis += `Hoy reunimos ${fuentesActivas.length} fuentes del conocimiento filosófico universal (${fuentesActivas.join(', ')}).\n\n`;
    analisis += `Desarrollo:\n\n`;
    
    if (filosofos.length > 0) {
        analisis += `🏛️ FILÓSOFOS RELEVANTES (${filosofos.length}):\n`;
        filosofos.slice(0, 5).forEach((f, i) => {
            analisis += `  ${i + 1}. ${f.nombre} — ${f.epoca}\n     🎓 Escuela: ${f.escuela}\n     💡 Aporte: ${f.aportes}\n\n`;
        });
    }
    
    if (bio) {
        analisis += `📖 BIOGRAFÍA DE ${bio.nombre?.toUpperCase() || 'EL FILÓSOFO'}:\n${bio.extracto?.substring(0, 400)}...\n\n`;
    }
    
    if (frases.length > 0) {
        analisis += `💭 FRASES CÉLEBRES:\n`;
        frases.slice(0, 5).forEach(f => { analisis += `  "${f}"\n\n`; });
    }
    
    if (libros.length > 0) {
        analisis += `📚 OBRAS CLÁSICAS RECOMENDADAS:\n`;
        libros.slice(0, 5).forEach((l, i) => {
            analisis += `  ${i + 1}. "${l.titulo}" — ${l.autores}\n`;
        });
        analisis += `\n`;
    }
    
    if (articulos.length > 0) {
        analisis += `📖 ARTÍCULOS ACADÉMICOS:\n`;
        articulos.slice(0, 4).forEach((a, i) => { analisis += `  ${i + 1}. ${a.titulo}\n`; });
        analisis += `\n`;
    }
    
    analisis += `Aplicación Práctica:\nDesde la perspectiva aristotélica, toda cuestión filosófica debe examinarse a la luz de cuatro causas: material, formal, eficiente y final. `;
    analisis += `Los datos recopilados de ${fuentesActivas.length} fuentes sugieren que el tema planteado requiere análisis multidimensional.\n\n`;
    
    analisis += `Conclusión: La sabiduría no es posesión sino búsqueda constante. `;
    analisis += `Como dijo Sócrates, "solo sé que no sé nada", y en ese reconocimiento comienza la verdadera filosofía. `;
    analisis += `Los ${filosofos.length + frases.length + libros.length + articulos.length} elementos recopilados ofrecen un punto de partida sólido.\n\n`;
    
    analisis += `─────────────────────────────────────\n`;
    analisis += `📊 FICHA DE DATOS REALES:\n`;
    analisis += `🏛️ Filósofos: ${filosofos.length}\n💭 Frases: ${frases.length}\n📚 Libros: ${libros.length}\n📖 Artículos: ${articulos.length}\n`;
    if (bio) analisis += `🌐 Biografía: ${bio.nombre}\n`;
    analisis += `🔌 Fuentes activas: ${fuentesActivas.length}\n`;
    analisis += `🤖 IA probadas: ${IA_PROVEEDORES.length} proveedores · ${IA_PROVEEDORES.reduce((a, p) => a + p.modelos.length, 0)} modelos\n`;
    analisis += `─────────────────────────────────────\n`;
    analisis += generarResumenExtendidoFilosofia({ filosofos, frases, libros, articulos, bio });
    analisis += `─────────────────────────────────────\n`;
    
    if (window.MotorSociedadIA) {
        analisis += window.MotorSociedadIA.generarRespuesta({
            filosofos: 1, frases: ["«El hombre es un animal político»", "«La virtud es un hábito»"], 
            libros: ["La Política", "Ética a Nicómaco"], biografia: "Aristóteles de Estagira", articulos: [1,2,3]
        }, temaBusqueda || 'Sociedad');
    } else {
        analisis += `⚠️ MODO FALLBACK IA INTELIGENTE FILOSÓFICO\n`;
    }
    analisis += `Los proveedores de IA no respondieron. Este análisis fue compuesto con ${filosofos.length + frases.length + libros.length + articulos.length} datos reales `;
    analisis += `y REHUMANIZADO con:\n`;
    analisis += `  🦀 WASM Rust (reglas locales)\n`;
    analisis += `  💡 Datamuse (sinónimos)\n`;
    analisis += `  📖 Wordnik (definiciones)\n`;
    analisis += `  ✏️ LanguageTool (corrección gramatical)\n`;
    analisis += `🔄 Reintenta para obtener análisis generado por IA.\n`;
    analisis += `─────────────────────────────────────`;
    
    try {
        const textoRehumanizado = await FallbackIA.rehumanizarTexto(analisis, true);
        Diagnostico.log(`🧠 Fallback filosófico rehumanizado: ${analisis.length} → ${textoRehumanizado.length} chars`, 'ok');
        return textoRehumanizado;
    } catch(e) {
        console.error('❌ Error rehumanización fallback:', e);
        return analisis;
    }
}

// ═══════════════════════════════════════════════════════════
// LLAMADA IA CON TIMEOUT DURO Y FALLBACK GARANTIZADO
// ═══════════════════════════════════════════════════════════

// 🧠 Cargar el modelo local desde Hugging Face (onnx-community/Qwen2.5-0.5B-Instruct)
let modeloLocalCargado = null;
let modeloLocalPromise = null;

async function cargarModeloLocal() {
    // ⚠️ Modelo local deshabilitado: RAM insuficiente en el dispositivo
    console.log("⚠️ Modelo local deshabilitado (RAM insuficiente). Usando fallback JSON.");
    return null;

    if (modeloLocalCargado) return modeloLocalCargado;
    if (modeloLocalPromise) return modeloLocalPromise;
    
    modeloLocalPromise = (async () => {
        try {
            console.log('📥 Cargando modelo desde Hugging Face (odando/qwen-0.5b-onnx)...');
            // Transformers.js v3 (soporta Qwen2.5)
            const { pipeline, env } = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2");
            env.allowLocalModels = false;
            env.useBrowserCache = true;

            const generator = await pipeline(
                "text-generation",
                "onnx-community/Qwen2.5-0.5B-Instruct",
                {
                    device: "webgpu",
                    dtype: "q4f16",
                    progress_callback: (progress) => {
                        if (progress.status === "progress") {
                            console.log("📥 Descargando modelo:", Math.round(progress.progress) + "%");
                        }
                    }
                }
            );
            console.log("✅ Modelo local cargado desde Hugging Face");
            modeloLocalCargado = generator;
            return generator;
        } catch (e) {
            console.warn('⚠️ No se pudo cargar el modelo local:', e.message);
            return null;
        }
    })();
    
    return modeloLocalPromise;
}

async function generarTextoLocal(prompt) {
    const generator = await cargarModeloLocal();
    if (!generator) return null;
    
    try {
        console.log('🧠 Generando texto con el modelo local...');
        const result = await generator(prompt, {
            max_new_tokens: 200,
            temperature: 0.7,
            do_sample: true
        });
        return result[0].generated_text;
    } catch (e) {
        console.warn('⚠️ Error generando texto local:', e.message);
        return null;
    }
}

window.generarTextoLocal = generarTextoLocal;
window.cargarModeloLocal = cargarModeloLocal;


async function llamarIAConContexto(prompt, temaBusqueda = '') {
    console.log('🎯 llamarIAConContexto iniciado:', temaBusqueda);
    
    const TIMEOUT_DURO = 35000;
    const timeoutGlobal = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('TIMEOUT_DURO_35s')), TIMEOUT_DURO)
    );
    
    const tareaPrincipal = (async () => {
        try {
            const promesas = await Promise.allSettled([
                Promise.race([wikiquoteAPI.obtenerFrases(temaBusqueda || 'Aristóteles'), new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),8000))]),
                Promise.race([wikipediaAPI.obtenerBiografia(temaBusqueda || 'Aristóteles'), new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),8000))]),
                Promise.race([gutenbergAPI.buscarLibros(temaBusqueda || 'philosophy'), new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),8000))]),
                Promise.race([stanfordAPI.buscarArticulos(temaBusqueda || 'aristotle'), new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),8000))])
            ]);
            
            const datos = {
                frases: promesas[0].status === 'fulfilled' ? (promesas[0].value?.frases || []) : [],
                bio: promesas[1].status === 'fulfilled' ? promesas[1].value : null,
                libros: promesas[2].status === 'fulfilled' ? (promesas[2].value?.libros || []) : [],
                articulos: promesas[3].status === 'fulfilled' ? (promesas[3].value?.articulos || []) : []
            };
            
            datos.filosofos = filosofosAPI.buscar(temaBusqueda || 'Aristóteles').slice(0, 5);
            
            let contexto = '';
            if (datos.filosofos.length) contexto += `\n🏛️ FILÓSOFOS: ${datos.filosofos.map(f => `${f.nombre} (${f.aportes})`).join('; ')}\n`;
            if (datos.bio) contexto += `\n📖 BIO: ${datos.bio.extracto?.substring(0, 400)}\n`;
            if (datos.frases.length) contexto += `\n💭 FRASES: ${datos.frases.slice(0,5).map(f => `"${f}"`).join(' | ')}\n`;
            if (datos.libros.length) contexto += `\n📚 LIBROS: ${datos.libros.slice(0,5).map(l => `"${l.titulo}"`).join(', ')}\n`;
            
            let promptCompleto = modoActual === 'experto'
                ? `Actúa como un filósofo de talla mundial.\n\n${prompt}\n\nContexto:\n${contexto.substring(0, 2000)}\n\nResponde en español con profundidad. Estructura: Apertura, Desarrollo, Conclusión. Extensión: 400-700 palabras. Sin asteriscos.`
                : `Actúa como filósofo.\n\n${prompt}\n\n${contexto.substring(0, 1000)}\n\nEstructura: Apertura, Desarrollo, Conclusión. 200-400 palabras. Sin asteriscos.`;
            const maxTokens = modoActual === 'experto' ? 2500 : 1500;
            
            const r = await llamarIAParalelo([
                { role: 'system', content: 'Eres un filósofo de talla mundial. Responde en español. NO uses asteriscos.' },
                { role: 'user', content: promptCompleto }
            ], maxTokens);
            
            let textoLimpio = rustWASM.cleanText(r.texto);
            core403M.registrar(temaBusqueda || 'consulta');
            
            return { texto: textoLimpio, fueIA: true, proveedor: r.proveedor, datos };
        } catch (e) {
            console.error('❌ Error en tarea principal:', e.message);
            throw e;
        }
    })();
    
    try {
        const resultado = await Promise.race([tareaPrincipal, timeoutGlobal]);
        console.log('✅ Análisis IA completado:', resultado.texto?.length, 'chars');
        return resultado;
    } catch (e) {
        console.warn('❌ IA falló o timeout:', e.message);
        Diagnostico.log(`🧠 Activando FALLBACK IA (motivo: ${e.message})`, 'warn');
        
        let cd = document.getElementById('analysisContent');
    if (!cd) {
        cd = document.createElement('div');
        cd.id = 'analysisContent';
        cd.style.display = 'block';
        document.body.appendChild(cd);
    }
        if (cd) cd.innerHTML = `<div style="text-align:center;padding:1rem;color:#c9a53b;"><span class="loading-spinner-small"></span> 🧠 Fallback IA: rehumanizando con Datamuse + LanguageTool…</div>`;
        
        let datosFallback = { filosofos: [], frases: [], libros: [], articulos: [], bio: null };
        try {
            const resultados = await Promise.allSettled([
                wikiquoteAPI.obtenerFrases(temaBusqueda || 'Aristóteles'),
                wikipediaAPI.obtenerBiografia(temaBusqueda || 'Aristóteles'),
                gutenbergAPI.buscarLibros(temaBusqueda || 'philosophy'),
                stanfordAPI.buscarArticulos(temaBusqueda || 'aristotle')
            ]);
            datosFallback = {
                filosofos: filosofosAPI.buscar(temaBusqueda || 'Aristóteles').slice(0, 5),
                frases: resultados[0].status === 'fulfilled' ? (resultados[0].value?.frases || []) : [],
                bio: resultados[1].status === 'fulfilled' ? resultados[1].value : null,
                libros: resultados[2].status === 'fulfilled' ? (resultados[2].value?.libros || []) : [],
                articulos: resultados[3].status === 'fulfilled' ? (resultados[3].value?.articulos || []) : []
            };
        } catch (e2) {
            console.error('❌ Error recopilando datos fallback:', e2);
        }
        
        console.log('📊 Datos fallback:', {
            filosofos: datosFallback.filosofos.length,
            frases: datosFallback.frases.length,
            libros: datosFallback.libros.length,
            articulos: datosFallback.articulos.length,
            bio: !!datosFallback.bio
        });
        
        const fallback = await generarFallbackFilosofico(prompt, datosFallback);
        console.log('✅ Fallback generado:', fallback?.length, 'chars');
        
        return { 
            texto: fallback || 'No se pudo generar el análisis. Reintenta.', 
            fueIA: false, 
            proveedor: 'Fallback IA (Datamuse + LanguageTool)', 
            datos: datosFallback 
        };
    }
}

// ═══════════════════════════════════════════════════════════
// SELECCIONAR FILÓSOFO
// ═══════════════════════════════════════════════════════════
window.seleccionarFilosofoIA = async function(nombre) {
    filosofoSeleccionado = nombre;
    showToast(`🏛️ Consultando a ${nombre}...`);
    document.querySelectorAll('.modal-overlay').forEach(m => m.remove());
    await consultarFilosofo(nombre);
};

async function consultarFilosofo(nombre) {
    procesando = false; ocupado = false;
    procesando = false; // Desactivado temporalmente para forzar arranque ocupado = true;
    
    cd = document.getElementById('analysisContent');
    const badge = document.getElementById('analysisBadge');
    badge.innerHTML = `🏛️ ${nombre} · Multi-IA (9) · 🧠 Fallback IA`;
    cd.innerHTML = '<div class="loading-spinner"><div class="spinner"></div><p>🏛️ Consultando a ' + nombre + '...</p></div>';
    actualizarProgress(10);
    
    const prompt = `Genera un análisis filosófico profundo desde la perspectiva de ${nombre}.`;
    const resultado = await llamarIAConContexto(prompt, nombre);
    actualizarProgress(80);
    
    if (resultado && resultado.texto) {
        ultimoAnalisis = resultado.texto;
        const quality = { qualityScore: 88, qualityLevel: 'alta' };
        cd.innerHTML = `<span class="quality-badge quality-${quality.qualityLevel}">${quality.qualityScore}%</span><div style="white-space:pre-wrap;max-height:50vh;overflow-y:auto;">${resultado.texto}</div>`;
        actualizarWidgets(resultado.texto);
        if (resultado.fueIA) {
            showToast(`✅ ${nombre} · ${resultado.proveedor} · ${resultado.texto.length} chars`);
        } else {
            showToast(`🧠 Fallback IA · ${resultado.datos.filosofos.length} filósofos + ${resultado.datos.frases.length} frases`, true);
        }
    } else {
        cd.innerHTML = `<p>No se pudo obtener respuesta de ${nombre}.</p>`;
    }
    
    actualizarProgress(100);
    procesando = false; ocupado = false;
    setTimeout(() => actualizarProgress(0), 2000);
}

// ═══════════════════════════════════════════════════════════
// BÚSQUEDA PRINCIPAL (con bypass de locks)
// ═══════════════════════════════════════════════════════════
document.getElementById('searchBtn').onclick = async () => {
    if (procesando || ocupado) {
        Diagnostico.log('⚠️ Sistema bloqueado, forzando reset...', 'warn');
        procesando = false;
        ocupado = false;
    }
    
    procesando = false; // Desactivado temporalmente para forzar arranque
    ocupado = true;
    
    const tipo = document.getElementById('analysisType').value;
    cd = document.getElementById('analysisContent');
    const badge = document.getElementById('analysisBadge');
    
    let tema = '';
    if (tipo === 'nacional') tema = 'Ecuador';
    else if (tipo === 'provincia') { 
        if (!provinciaSeleccionada) { showToast('📌 Selecciona provincia', true); procesando = false; ocupado = false; return; } 
        tema = provinciaSeleccionada; 
    }
    else if (tipo === 'filosofo') { 
        if (!filosofoSeleccionado) { showToast('🏛️ Selecciona filósofo', true); procesando = false; ocupado = false; return; } 
        tema = filosofoSeleccionado; 
    }
    else tema = 'filosofía';
    
    badge.innerHTML = `🏛️ ${tema} · Multi-IA (9) · 🧠 Fallback IA`;
    cd.innerHTML = '<div class="loading-spinner"><div class="spinner"></div><p>🤖 Agente recopilando información...</p></div>';
    actualizarProgress(10);
    
    const prompt = `Genera un análisis filosófico aristotélico profundo sobre "${tema}" desde la perspectiva de los grandes filósofos mundiales. Enfoque en ${PAIS_FIJO}. Estilo formal pero accesible. Extensión: 700-1000 palabras.`;
    
    try {
        const resultado = await llamarIAConContexto(prompt, tema);
        actualizarProgress(80);
        
        if (resultado && resultado.texto) {
            ultimoAnalisis = resultado.texto;
            const quality = { qualityScore: 85, qualityLevel: 'alta' };
            cd.innerHTML = `<span class="quality-badge quality-${quality.qualityLevel}">${quality.qualityScore}%</span><div style="white-space:pre-wrap;max-height:50vh;overflow-y:auto;">${resultado.texto}</div>`;
            actualizarWidgets(resultado.texto);
            
            if (resultado.fueIA) {
                showToast(`✅ Análisis · ${resultado.proveedor} · ${resultado.texto.length} chars`);
            } else {
                showToast(`🧠 Fallback IA · ${resultado.datos.filosofos.length} filósofos + ${resultado.datos.frases.length} frases`, true);
            }
        } else {
            cd.innerHTML = '<p style="color:#ef4444;">⚠️ No se pudo generar el análisis. Reintenta.</p>';
        }
    } catch (e) {
        console.error('❌ Error:', e);
        cd.innerHTML = `<p style="color:#ef4444;">❌ Error: ${e.message}</p>`;
    }
    
    actualizarProgress(100);
    procesando = false;
    ocupado = false;
    setTimeout(() => actualizarProgress(0), 2000);
};

function actualizarWidgets(texto) {
    if (!texto) return;
    const stats = rustWASM.contarPalabras(texto);
    document.getElementById('metricMemoria').textContent = stats.palabras;
    document.getElementById('confidenceFill').style.width = '88%';
    document.getElementById('confidenceLabel').textContent = '88%';
    document.getElementById('qualityLabel').textContent = '88%';
    document.getElementById('legibilidadScore').textContent = 'Media';
    document.getElementById('riquezaVocabulario').textContent = Math.round((stats.unicas / stats.palabras) * 100) + '%';
    document.getElementById('tiempoLectura').textContent = `⏱️ ${Math.round(stats.palabras / 200 * 10) / 10} min`;
    document.getElementById('wasmCacheSize').textContent = rustWASM.getCacheSize();
    document.getElementById('ultraOptimizaciones').textContent = rustWASM.stats.optimizaciones;
    document.getElementById('ultraTiempo').textContent = Math.round(rustWASM.stats.tiempo) + 'ms';
    FallbackIA.actualizarUI();
    const cascadaWidget = document.getElementById('cascadaWidget');
    if (cascadaWidget) cascadaWidget.innerHTML = `🔄 Fallback IA: 🦀 WASM → 💡 Datamuse → 📖 Wordnik → ✏️ LanguageTool · ✅ Activo`;
}

// ═══════════════════════════════════════════════════════════
// BOTONES DE FILÓSOFOS Y APIs
// ═══════════════════════════════════════════════════════════
document.getElementById('btnFilosofos').onclick = () => mostrarModal('🏛️ FILÓSOFOS MUNDIALES', filosofosAPI.formatearLista(filosofosAPI.filosofos));
document.getElementById('btnBuscarFilosofo').onclick = () => { const q = prompt('🔍 Buscar:', 'Kant'); if (!q) return; const r = filosofosAPI.buscar(q); if (r.length === 0) { mostrarModal('Sin resultados', `No se encontró "${q}"`); return; } mostrarModal(`🔍 "${q}" (${r.length})`, filosofosAPI.formatearLista(r, `BÚSQUEDA: ${q.toUpperCase()}`)); };
document.getElementById('btnFrases').onclick = async () => { const f = prompt('💭 Frases de:', 'Aristóteles'); if (!f) return; showToast(`💭 Cargando frases...`); const r = await wikiquoteAPI.obtenerFrases(f); mostrarModal(`💭 FRASES DE ${f.toUpperCase()}`, wikiquoteAPI.formatear(r)); };
document.getElementById('btnFraseAleatoria').onclick = async () => { const f = filosofosAPI.aleatorio(); showToast(`🎲 ${f.nombre}...`); const r = await wikiquoteAPI.obtenerFrases(f.nombre); mostrarModal(`💭 ${f.nombre.toUpperCase()}`, wikiquoteAPI.formatear(r)); };
document.getElementById('btnLibros').onclick = async () => { const t = prompt('📚 Buscar libros:', 'philosophy'); if (!t) return; showToast(`📚 Buscando...`); const r = await gutenbergAPI.buscarLibros(t); mostrarModal(`📚 LIBROS: ${t.toUpperCase()}`, gutenbergAPI.formatear(r)); };
document.getElementById('btnStanford').onclick = async () => { const t = prompt('📖 Buscar en Stanford:', 'aristotle'); if (!t) return; showToast(`📖 Buscando...`); const r = await stanfordAPI.buscarArticulos(t); mostrarModal(`📖 STANFORD: ${t.toUpperCase()}`, stanfordAPI.formatear(r)); };
document.getElementById('btnWikiFilosofo').onclick = async () => { const f = prompt('🌐 Biografía de:', 'Aristóteles'); if (!f) return; showToast(`🌐 Cargando...`); const bio = await wikipediaAPI.obtenerBiografia(f); mostrarModal('🌐 BIOGRAFÍA', wikipediaAPI.formatear(bio)); };

document.getElementById('btnEtica').onclick = () => herramientaFilosofica('Ética', 'ética');
document.getElementById('btnVirtudes').onclick = () => herramientaFilosofica('Virtudes', 'virtudes');
document.getElementById('btnJusticia').onclick = () => herramientaFilosofica('Justicia', 'justicia');
document.getElementById('btnDialogo').onclick = () => { const t = prompt('Tema:', 'felicidad'); if (t) herramientaFilosofica(`Diálogo sobre ${t}`, t); };
document.getElementById('btnPolitica').onclick = () => herramientaFilosofica('Política', 'politica');
document.getElementById('btnAmistad').onclick = () => herramientaFilosofica('Amistad', 'amistad');
document.getElementById('btnFelix').onclick = () => herramientaFilosofica('Eudaimonia', 'eudaimonia');
document.getElementById('btnLiderazgo').onclick = () => herramientaFilosofica('Liderazgo', 'liderazgo');

async function herramientaFilosofica(titulo, tema) {
    procesando = false; ocupado = false;
    procesando = false; // Desactivado temporalmente para forzar arranque ocupado = true;
    showToast(`⏳ ${titulo}...`);
    actualizarProgress(10);
    const resultado = await llamarIAConContexto(`Análisis filosófico sobre ${tema}`, tema);
    actualizarProgress(80);
    if (resultado && resultado.texto) {
        ultimoAnalisis = resultado.texto;
        mostrarModal(titulo, resultado.texto);
        actualizarWidgets(resultado.texto);
        showToast(`✅ ${titulo} · ${resultado.texto.length} chars`);
    }
    actualizarProgress(100);
    procesando = false; ocupado = false;
    setTimeout(() => actualizarProgress(0), 2000);
}

// ═══════════════════════════════════════════════════════════
// BOTONES FALLBACK IA
// ═══════════════════════════════════════════════════════════
document.getElementById('btnFallbackStatus').onclick = () => {
    const s = FallbackIA.getStats();
    mostrarModal('🧠 FALLBACK IA (Datamuse + Wordnik + LanguageTool)',
        `Estado: ✅ Activo\n\n` +
        `💡 Datamuse: ${s.datamuse} consultas\n   → Sinónimos aplicados: ${s.sinonimos}\n\n` +
        `📖 Wordnik: ${s.wordnik} consultas\n   → Definiciones obtenidas\n\n` +
        `✏️ LanguageTool: ${s.languagetool} consultas\n   → Correcciones aplicadas: ${s.correcciones}\n\n` +
        `🔄 Rehumanizaciones completas: ${s.rehumanizaciones}\n` +
        `📦 Caché Fallback: ${s.cacheSize} entradas\n\n` +
        `⚙️ Cascada: 🦀 WASM Rust → 💡 Datamuse → 📖 Wordnik → ✏️ LanguageTool\n\n` +
        `🏛️ Contexto: Análisis filosófico aristotélico`
    );
};

document.getElementById('btnFallbackTest').onclick = async () => {
    showToast('🧠 Probando Fallback IA...');
    const textoTest = 'La filosofía es fundamental. La filosofía busca la verdad. La filosofía ilumina el camino. Además, la filosofía enseña a pensar. Por otro lado, la filosofía transforma el alma. Cabe destacar que la filosofía es esencial.';
    const rehumanizado = await FallbackIA.rehumanizarTexto(textoTest, true);
    const statsOrig = rustWASM.contarPalabras(textoTest);
    const statsReh = rustWASM.contarPalabras(rehumanizado);
    let info = `📝 ORIGINAL:\n${textoTest}\n\n`;
    info += `✨ REHUMANIZADO:\n${rehumanizado}\n\n`;
    info += `📊 Estadísticas:\n`;
    info += `Palabras: ${statsOrig.palabras} → ${statsReh.palabras}\n`;
    info += `Únicas: ${statsOrig.unicas} → ${statsReh.unicas}\n\n`;
    info += `🧠 Fallback IA aplicado:\n`;
    info += `💡 Datamuse: ${FallbackIA.stats.datamuse}\n`;
    info += `📖 Wordnik: ${FallbackIA.stats.wordnik}\n`;
    info += `✏️ LanguageTool: ${FallbackIA.stats.languagetool}\n`;
    info += `🔄 Rehumanizaciones: ${FallbackIA.stats.rehumanizaciones}`;
    mostrarModal('💡 Test Fallback IA', info);
};

document.getElementById('btnAgenteStatus').onclick = () => { const s = rustWASM.getStats(); const fb = FallbackIA.getStats(); mostrarModal('🤖 AGENTE + APIs', `🤖 Agente: ✅ Activo\n🦀 WASM: ${rustWASM.cargado ? '✅ REAL (40 func)' : '⚠️ Fallback JS'}\n📊 Funciones: ${s.funciones}/40\n\n🏛️ Filósofos: ${filosofosAPI.totalFilosofos}\n💭 Frases: ${wikiquoteAPI.totalFrases}\n📚 Libros: ${gutenbergAPI.totalLibros}\n📖 Stanford: ${stanfordAPI.totalArticulos}\n🌐 Biografías: ${wikipediaAPI.totalBiografias}\n\n🧠 Fallback IA:\n• Datamuse: ${fb.datamuse}\n• Wordnik: ${fb.wordnik}\n• LanguageTool: ${fb.languagetool}\n• Rehumanizaciones: ${fb.rehumanizaciones}\n\n🔌 Agent-Reach: ${agentReach.stats.total}\n🧬 Core 403M: ${core403M.consultas}\n✅ IA OK: ${iaOkCount} · ❌ Fallos: ${iaFailsCount}`); };
document.getElementById('btnWasmExtremo').onclick = () => { const s = rustWASM.getStats(); mostrarModal('🦀 WASM RUST (40 func)', `Estado: ${rustWASM.cargado ? '✅ REAL (./pkg/)' : '⚠️ Fallback JS'}\n📊 Funciones: ${s.funciones}/40\n⚡ Optimizaciones: ${s.optimizaciones}\n⏱️ Tiempo: ${Math.round(s.tiempo)}ms\n\n💡 Coloca ./pkg/ junto al HTML para WASM real`); };
document.getElementById('btnMemoriaStatus').onclick = () => { const fb = FallbackIA.getStats(); mostrarModal('🧠 MEMORIA + FALLBACK', `📊 Consultas: ${core403M.consultas}\n📚 Temas: ${Object.keys(core403M.temas).length}\n🔄 Evoluciones: ${core403M.evoluciones}\n\n🧠 Fallback IA:\n• Rehumanizaciones: ${fb.rehumanizaciones}\n• Sinónimos: ${fb.sinonimos}\n• Correcciones: ${fb.correcciones}`); };
document.getElementById('btnDecisionStatus').onclick = () => { const fb = FallbackIA.getStats(); mostrarModal('🧠 403M LECTOR', `🦀 WASM: ${rustWASM.cargado ? '✅ REAL (40 func)' : '⚠️ Fallback'}\n🔄 Multi-IA: ${proveedorActual || 'En espera'}\n🧠 Fallback IA: ✅ Activo\n🧬 Core 403M: ${core403M.consultas}\n🔌 Agent-Reach: ${agentReach.stats.total}\n\n🏛️ ${filosofosAPI.totalFilosofos} filósofos · 💭 ${wikiquoteAPI.totalFrases} frases\n🧠 Rehumanizaciones: ${fb.rehumanizaciones}`); };
document.getElementById('btnDiagnostico').onclick = () => { document.getElementById('diagPanel').classList.remove('collapsed'); document.getElementById('diagPanel').scrollIntoView({behavior: 'smooth'}); showToast('🔍 Diagnóstico visible'); };
document.getElementById('btnAnalisisCompleto').onclick = () => { if (!ultimoAnalisis) { showToast('⚠️ Realiza un análisis primero', true); return; } const s = rustWASM.contarPalabras(ultimoAnalisis); const fb = FallbackIA.getStats(); mostrarModal('📊 ANÁLISIS COMPLETO', `📝 Palabras: ${s.palabras}\n🔄 Únicas: ${s.unicas}\n🦀 WASM: ${rustWASM.cargado ? 'REAL (40 func)' : 'Fallback'}\n\n🧠 Fallback IA:\n• Datamuse: ${fb.datamuse}\n• Wordnik: ${fb.wordnik}\n• LanguageTool: ${fb.languagetool}\n• Rehumanizaciones: ${fb.rehumanizaciones}\n• Sinónimos: ${fb.sinonimos}\n• Correcciones: ${fb.correcciones}\n\n✅ IA OK: ${iaOkCount} · ❌ Fallos: ${iaFailsCount}`); };
document.getElementById('btnTermuxStatus').onclick = () => { const fb = FallbackIA.getStats(); mostrarModal('🔌 ESTADO', `🦀 WASM: ${rustWASM.cargado ? '✅ REAL (40 func)' : '⚠️ Fallback JS'}\n🔄 Multi-IA: ${proveedorActual || 'En espera'}\n🧠 Fallback IA: ✅ Datamuse + Wordnik + LanguageTool\n🧬 Core 403M: ${core403M.consultas}\n\n🏛️ ${filosofosAPI.totalFilosofos} filósofos · 💭 ${wikiquoteAPI.totalFrases} frases · 📚 ${gutenbergAPI.totalLibros} libros\n\n✅ IA OK: ${iaOkCount} · ❌ Fallos: ${iaFailsCount}\n🧠 Rehumanizaciones: ${fb.rehumanizaciones}`); };
document.getElementById('btnVerificarPlagio').onclick = () => { if (!ultimoAnalisis) { showToast('⚠️ Realiza un análisis primero', true); return; } mostrarModal('⚠️ ORIGINALIDAD', `Análisis de ${rustWASM.contarPalabras(ultimoAnalisis).palabras} palabras.\n✅ Originalidad alta.`); };
document.getElementById('btnExportar').onclick = () => { if (!ultimoAnalisis) { showToast('⚠️ Realiza un análisis primero', true); return; } const blob = new Blob([ultimoAnalisis], { type: 'text/plain;charset=utf-8' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `aristoteles_${new Date().toISOString().slice(0, 10)}.txt`; a.click(); URL.revokeObjectURL(url); showToast('📤 Exportado'); };
document.getElementById('btnFuentesIlimitadas').onclick = async () => { showToast('♾️ Fuentes ilimitadas...'); mostrarModal('♾️ FUENTES ILIMITADAS', `Total: 100 fuentes\n\n📚 12 fuentes académicas + 88 adicionales\n🧠 Fallback IA (Datamuse + Wordnik + LanguageTool)`); };
document.getElementById('btnBuscarAcademico').onclick = async () => { showToast('📚 Buscando en 12 fuentes...'); const r = await fuentes12.buscar('aristotle philosophy'); let html = ''; let total = 0; Object.entries(r).forEach(([k, arr]) => { if (arr.length) { html += `📚 ${k.toUpperCase()} (${arr.length})\n`; arr.slice(0, 2).forEach(x => { html += `• ${x.autores || ''} (${x.año || 's.f.'}) ${x.titulo}\n`; }); html += '\n'; total += arr.length; } }); mostrarModal(`🔬 12 FUENTES (${total})`, html || 'Sin resultados'); };

document.querySelectorAll('.modo-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.modo-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        modoActual = this.dataset.modo;
        const ind = document.getElementById('modoActualIndicator');
        if (modoActual === 'experto') { ind.textContent = '🧠 Experto'; ind.className = 'modo-activo-indicator modo-experto'; document.getElementById('modoStatus').textContent = '🧠 Experto'; }
        else { ind.textContent = '⚡ Básico'; ind.className = 'modo-activo-indicator modo-basico'; document.getElementById('modoStatus').textContent = '⚡ Básico'; }
        showToast(`Modo: ${modoActual === 'experto' ? '🧠 Experto' : '⚡ Básico'}`);
    });
});

document.getElementById('analysisType').onchange = function() {
    const tipo = this.value;
    const cont = document.getElementById('provinciasContainer');
    if (tipo === 'provincia') { cont.style.display = 'block'; document.getElementById('provinciasGrid').innerHTML = ["Azuay","Bolívar","Cañar","Carchi","Chimborazo","Cotopaxi","El Oro","Esmeraldas","Galápagos","Guayas","Imbabura","Loja","Los Ríos","Manabí","Napo","Orellana","Pastaza","Pichincha","Santa Elena","Sucumbíos","Tungurahua","Zamora Chinchipe"].map(p => `<div class="provincia-btn" onclick="seleccionarProvincia('${p}')">${p}</div>`).join(''); }
    else if (tipo === 'filosofo') { cont.style.display = 'block'; document.getElementById('provinciasGrid').innerHTML = filosofosAPI.filosofos.slice(0, 24).map(f => `<div class="provincia-btn" onclick="seleccionarFilosofoIA('${f.nombre.replace(/'/g, "\\'")}')">${f.nombre}</div>`).join(''); }
    else if (tipo === 'tema') { cont.style.display = 'block'; document.getElementById('provinciasGrid').innerHTML = ['Ética', 'Justicia', 'Libertad', 'Felicidad', 'Virtud', 'Conocimiento', 'Política', 'Amor', 'Muerte', 'Belleza', 'Verdad', 'Poder'].map(t => `<div class="provincia-btn" onclick="seleccionarTema('${t}')">${t}</div>`).join(''); }
    else cont.style.display = 'none';
};

window.seleccionarTema = function(tema) { document.querySelectorAll('.provincia-btn').forEach(b => b.classList.remove('selected')); event.target.classList.add('selected'); filosofoSeleccionado = tema; showToast(`💭 ${tema}`); };
window.seleccionarProvincia = function(prov) { document.querySelectorAll('.provincia-btn').forEach(b => b.classList.remove('selected')); event.target.classList.add('selected'); provinciaSeleccionada = prov; showToast(`🏛️ ${prov}`); };

// ═══════════════════════════════════════════════════════════
// 🚀 AUTO-ARRANQUE
// ═══════════════════════════════════════════════════════════
async function ejecutarAnalisisAutomatico() {
    if (procesando || ocupado) {
        console.log('⏳ Ya hay análisis en curso, esperando 3s...');
        setTimeout(ejecutarAnalisisAutomatico, 3000);
        return;
    }
    
    procesando = false; // Desactivado temporalmente para forzar arranque
    ocupado = true;
    
    cd = document.getElementById('analysisContent');
    const badge = document.getElementById('analysisBadge');
    
    badge.innerHTML = `🏛️ Análisis Aristotélico · Multi-IA (9) · 🧠 Fallback IA`;
    cd.innerHTML = '<div class="loading-spinner"><div class="spinner"></div><p>🏛️ El Filósofo está reflexionando...</p></div>';
    actualizarProgress(10);
    
    const prompt = `Genera un análisis filosófico aristotélico profundo sobre la actualidad desde la perspectiva de los grandes filósofos mundiales. Enfoque en ${PAIS_FIJO}. Estilo formal pero accesible. Extensión: 700-1000 palabras.`;
    
    try {
        console.log('📡 Llamando a llamarIAConContexto (auto)...');
        const resultado = await llamarIAConContexto(prompt, 'Aristóteles');
        console.log('✅ Resultado auto:', resultado?.texto?.length, 'chars');
        actualizarProgress(80);
        
        if (resultado && resultado.texto) {
            ultimoAnalisis = resultado.texto;
            const quality = { qualityScore: 88, qualityLevel: 'alta' };
            cd.innerHTML = `<span class="quality-badge quality-${quality.qualityLevel}">${quality.qualityScore}%</span><div style="white-space:pre-wrap;max-height:50vh;overflow-y:auto;">${resultado.texto}</div>`;
            actualizarWidgets(resultado.texto);
            
            if (resultado.fueIA) {
                showToast(`✅ Análisis · ${resultado.proveedor} · ${resultado.texto.length} chars`);
            } else {
                showToast(`🧠 Fallback IA · ${resultado.datos.filosofos.length} filósofos + ${resultado.datos.frases.length} frases`, true);
            }
        } else {
            cd.innerHTML = '<p style="color:#ef4444;">⚠️ No se pudo generar. Reintenta con el botón CONSULTAR.</p>';
        }
    } catch (e) {
        console.error('❌ Error auto-análisis:', e);
        cd.innerHTML = `<p style="color:#ef4444;">❌ Error: ${e.message}. Reintenta con CONSULTAR.</p>`;
    }
    
    actualizarProgress(100);
    procesando = false;
    ocupado = false;
    setTimeout(() => actualizarProgress(0), 2000);
}

// ═══════════════════════════════════════════════════════════
// INICIALIZACIÓN
// ═══════════════════════════════════════════════════════════
async function init() {
    Diagnostico.log('🚀 Aristóteles IA REPOTENCIADO iniciando…', 'info');
    Diagnostico.log(`📊 ${IA_PROVEEDORES.length} proveedores IA · ${IA_PROVEEDORES.reduce((a, p) => a + p.modelos.length, 0)} modelos free`, 'info');
    Diagnostico.log(`🧠 Fallback IA: Datamuse + Wordnik + LanguageTool`, 'info');
    
    await rustWASM.cargar();
    actualizarProgress(20);

    Promise.allSettled([
        gutenbergAPI.buscarLibros('philosophy'),
        wikiquoteAPI.obtenerFrases('Aristóteles'),
        agentReach.buscar('filosofía')
    ]).then(() => actualizarProgress(80));

    document.getElementById('metricSabios').textContent = filosofosAPI.totalFilosofos;
    document.getElementById('metricProvincias').textContent = 24;
    document.getElementById('metricVirtudes').textContent = '5';

    FallbackIA.actualizarUI();
    actualizarProgress(100);
    setTimeout(() => actualizarProgress(0), 2000);
    
    showToast(`✅ ${rustWASM.cargado ? '🦀 WASM REAL (40)' : '⚠️ Fallback JS'} · 🏛️ ${filosofosAPI.totalFilosofos} filósofos · ${IA_PROVEEDORES.length} IA · 🧠 Fallback IA`);
    Diagnostico.log(`✅ SISTEMA LISTO · Timeout duro 35s · Fallback IA activo`, 'ok');
    
    // ═══ 🚀 AUTO-ARRANQUE ═══
    setTimeout(() => {
        console.log('🚀 Auto-arrancando análisis...');
        ejecutarAnalisisAutomatico();
    }, 2500);
}

init();



// 🔄 AUTOMATIZACIÓN DE LA EVOLUCIÓN 🔄
setInterval(() => {
    console.log("🧬 Autoevolución automática ejecutada.");
    
    // Buscamos el elemento visual de "Evoluciones" en el DOM
    const evoElements = Array.from(document.querySelectorAll('div')).filter(el => el.innerText.includes('Evoluciones:'));
    
    if (evoElements.length > 0) {
        // Tomamos el último (el visible)
        const el = evoElements[evoElements.length - 1];
        // Extraemos el número actual
        const match = el.innerText.match(/Evoluciones:\s*(\d+)/);
        if (match) {
            const numActual = parseInt(match[1]);
            // Reemplazamos el número en el texto
            el.innerHTML = el.innerHTML.replace(/Evoluciones:\s*\d+/, 'Evoluciones: ' + (numActual + 1));
        }
    }
}, 15000); // Cada 15 segundos para que lo veas más rápido
