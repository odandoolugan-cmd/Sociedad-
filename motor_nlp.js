// 🧠 MOTOR DE NLP - Análisis de textos filosóficos en el navegador
// No depende de APIs externas, todo el procesamiento es local

class MotorNLP {
    async cargarDiccionarioExtendido() {
        try {
            const resp = await fetch('./data/diccionario_nlp_extendido.json');
            const dicc = await resp.json();
            this.diccionario = dicc;
            console.log("📚 Diccionario NLP extendido cargado:", Object.keys(dicc).length, "categorías.");
        } catch (e) {
            console.warn("⚠️ No se pudo cargar el diccionario extendido, usando el interno.");
        }
    }

    constructor() {
        // Diccionarios base
        this.diccionario = {
            filosofos: [
                'Aristóteles', 'Platón', 'Sócrates', 'Kant', 'Nietzsche', 'Hegel', 'Marx',
                'Descartes', 'Hume', 'Locke', 'Rousseau', 'Maquiavelo', 'Confucio', 'Laozi',
                'Simone de Beauvoir', 'Hannah Arendt', 'Foucault', 'Derrida', 'Habermas',
                'Heidegger', 'Wittgenstein', 'Sartre', 'Camus', 'Spinoza', 'Leibniz',
                'Schopenhauer', 'Kierkegaard', 'Tomás de Aquino', 'Agustín de Hipona',
                'Marco Aurelio', 'Séneca', 'Epicteto'
            ],
            libros: [
                'Ética a Nicómaco', 'La República', 'Metafísica', 'Política', 'Crítica de la razón pura',
                'Así habló Zaratustra', 'El Capital', 'Meditaciones', 'Confesiones', 'El Príncipe',
                'El ser y la nada', 'Ser y tiempo', 'Tractatus', 'Fenomenología del espíritu',
                'Discurso del método', 'Leviatán', 'El contrato social', 'La riqueza de las naciones',
                'El segundo sexo', 'Los orígenes del totalitarismo'
            ],
            articulos: [
                'Stanford Encyclopedia', 'Wikipedia', 'Wikiquote', 'Metafísica', 'Protético',
                'Filosofía griega', 'Realismo', 'Idealismo', 'Existencialismo', 'Estoicismo',
                'Empirismo', 'Racionalismo', 'Nihilismo', 'Posmodernidad'
            ],
            crisis: [
                'crisis', 'polarización', 'desigualdad', 'conflicto', 'falla', 'amenaza',
                'peligro', 'ruptura', 'caos', 'decadencia', 'pobreza', 'guerra', 'fragmentación',
                'desequilibrio', 'erosión', 'colapso', 'disgregación', 'tensión', 'desorden',
                'corrupción', 'tiranía', 'pleonexia', 'hybris', 'akrasia', 'abismo', 'declive',
                'incertidumbre', 'miedo', 'ansiedad', 'soledad', 'precariedad', 'exclusión',
                'discriminación', 'violencia', 'odio', 'intolerancia', 'fanatismo', 'demagogia'
            ],
            virtud: [
                'virtud', 'florecimiento', 'eudaimonía', 'armonía', 'justicia', 'equilibrio',
                'bien común', 'excelencia', 'prosperidad', 'estabilidad', 'cohesión', 'phronesis',
                'razón práctica', 'areté', 'sophrosyné', 'andreía', 'philía', 'symbion',
                'politeia', 'isonomía', 'dikaiosyné', 'agathós', 'kalokagathia', 'sabiduría',
                'prudencia', 'fortaleza', 'templanza', 'generosidad', 'amistad', 'amor',
                'solidaridad', 'empatía', 'compasión', 'respeto', 'diálogo', 'deliberación',
                'educación', 'formación', 'cultura', 'razón', 'logos', 'libertad', 'igualdad'
            ]
        };
    }

    // 🧹 Limpiar el texto
    limpiar(texto) {
        return texto
            .replace(/\*\*(.*?)\*\*/g, '$1')
            .replace(/\*(.*?)\*/g, '$1')
            .replace(/#{1,6}\s*/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    // 🔍 Buscar elementos en una lista
    buscar(texto, lista) {
        const textoLower = texto.toLowerCase();
        return [...new Set(lista.filter(item => textoLower.includes(item.toLowerCase())))];
    }

    // 🎭 Calcular sentimiento
    
    // 🔌 Calcular bonus basado en los datos de la Polis
    calcularBonusPolis() {
        let bonus = 0;
        if (window.DATOS_POLIS) {
            const d = window.DATOS_POLIS;
            if (d.clima && d.clima !== 'N/A') {
                const temp = parseFloat(d.clima);
                if (temp >= 10 && temp <= 25) bonus += 5;
            }
            if (d.repos && d.repos > 0) bonus += 3;
            if (d.cripto && d.cripto !== 'N/A') {
                const precio = parseFloat(d.cripto.replace(/[^0-9.]/g, ''));
                if (precio > 40000) bonus += 2;
            }
        }
        return bonus;
    }

    calcularSentimiento(texto) {
        const textoLower = texto.toLowerCase();
        const countCrisis = this.diccionario.crisis.filter(p => textoLower.includes(p)).length;
        const countVirtud = this.diccionario.virtud.filter(p => textoLower.includes(p)).length;
        
        let consenso = 50 + (countVirtud * 3) - (countCrisis * 3) + this.calcularBonusPolis();
        consenso = Math.max(10, Math.min(99, consenso));
        
        const veredicto = consenso > 65 ? 'ALTO' : (consenso > 40 ? 'PARCIAL' : 'CRÍTICO');
        
        return { crisis: countCrisis, virtud: countVirtud, veredicto, consenso };
    }

    // 🚀 Analizar un texto completo
    
    // Enriquecer el análisis con datos externos
    enriquecerConDatosPolis(desglose) {
        if (window.DATOS_POLIS) {
            desglose.datosPolis = window.DATOS_POLIS;
        }
        return desglose;
    }

    analizar(textoBruto) {
        const inicio = performance.now();
        const texto = this.limpiar(textoBruto);
        
        const filosofos = this.buscar(texto, this.diccionario.filosofos);
        const libros = this.buscar(texto, this.diccionario.libros);
        const articulos = this.buscar(texto, this.diccionario.articulos);
        const sentimiento = this.calcularSentimiento(texto);
        
        return {
            filosofos,
            libros,
            articulos,
            sentimiento,
            metadatos: {
                longitud: texto.length,
                palabras: texto.split(' ').length,
                tiempo_proceso_ms: Math.round(performance.now() - inicio)
            }
        };
    }
}

// Instancia global
window.MotorNLP = new MotorNLP();
window.MotorNLP.cargarDiccionarioExtendido();
console.log('🧠 Motor NLP local cargado. Listo para analizar textos.');
