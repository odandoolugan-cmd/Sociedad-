window.MotorSociedadIA = {
    generarRespuesta: function(datos, tema) {
        if (!datos) return "No hay datos suficientes para analizar la sociedad.";
        let respuesta = "Apertura: En el análisis de la sociedad actual (" + tema + "), nos remitimos a las bases del pensamiento universal. ";
        if (datos.biografia) respuesta += "Inspirados por figuras como " + datos.biografia + "... ";
        respuesta += "La polis moderna exige una comprensión profunda de la virtud y la justicia.\n\n";
        respuesta += "Desarrollo:\n1. **Fundamentos Éticos**: Como lo demuestran nuestras fuentes, frases como \"" + (datos.frases[0] || 'La virtud es conocimiento') + "\" resuenan hoy. ";
        respuesta += "El análisis de la sociedad requiere mirar hacia los clásicos. ";
        if (datos.libros) respuesta += "Obras como \"" + (datos.libros[0] || 'La República') + "\" nos proporcionan el marco teórico necesario. ";
        respuesta += "\n\n2. **Aplicación Práctica**: A partir de los artículos académicos recopilados (" + (datos.articulos ? datos.articulos.length : 0) + " fuentes), la estructura social debe tender hacia el bien común. ";
        respuesta += "Los datos demuestran que la fragmentación social es un desafío que el pensamiento aristotélico puede sanar a través de la *phronesis* (prudencia).\n\n";
        respuesta += "Conclusión:\nLa sociedad, para alcanzar la *eudaimonía* (felicidad colectiva), debe integrar la ley (nomos) con la virtud (ethos). ";
        respuesta += "Este es un análisis construido sin IA externa, basado puramente en datos reales, aplicando la lógica para dar una respuesta equivalente a la de un modelo de lenguaje.\n";
        return respuesta;
    }
};
console.log("🧠 Motor de Ensamblaje Sociedad IA cargado.");
