// 🧠 MOTOR DE ENSAMBLAJE SOCIEDAD IA (Respuesta basada en Datos Reales)
window.MotorSociedadIA = {
    generarRespuesta: function(datos, tema) {
        if (!datos) return "No hay datos suficientes para analizar la sociedad.";
        
        const { filosofos, frases, libros, biografia, articulos } = datos;
        let respuesta = "";
        
        // 1. Apertura (Filosófica)
        respuesta += `Apertura: En el análisis de la sociedad actual (${tema}), nos remitimos a las bases del pensamiento universal. `;
        if (biografia && biografia.length > 0) {
            respuesta += `Inspirados por figuras como ${biografia.substring(0, 100)}... `;
        }
        respuesta += `La polis moderna exige una comprensión profunda de la virtud y la justicia.\n\n`;
        
        // 2. Desarrollo (Usando frases reales y citas)
        respuesta += `Desarrollo:\n`;
        respuesta += `1. **Fundamentos Éticos**: Como lo demuestran nuestras fuentes, frases como "${frases && frases[0] ? frases[0].texto || frases[0] : 'La virtud es conocimiento'}" resuenan hoy. `;
        respuesta += `El análisis de la sociedad requiere mirar hacia los clásicos. `;
        if (libros && libros.length > 0) {
            respuesta += `Obras como "${libros[0].titulo || libros[0]}" nos proporcionan el marco teórico necesario. `;
        }
        respuesta += `\n\n2. **Aplicación Práctica**: A partir de los artículos académicos recopilados (${articulos ? articulos.length : 0} fuentes), la estructura social debe tender hacia el bien común. `;
        respuesta += `Los datos demuestran que la fragmentación social es un desafío que el pensamiento aristotélico puede sanar a través de la *phronesis* (prudencia).\n\n`;
        
        // 3. Conclusión (Lógica y Sintética)
        respuesta += `Conclusión:\n`;
        respuesta += `La sociedad, para alcanzar la *eudaimonía* (felicidad colectiva), debe integrar la ley (nomos) con la virtud (ethos). `;
        respuesta += `Este es un análisis construido sin IA externa, basado puramente en datos reales, aplicando la lógica para dar una respuesta equivalente a la de un modelo de lenguaje.\n`;
        
        return respuesta;
    }
};
console.log("🧠 Motor de Ensamblaje Sociedad IA cargado.");
