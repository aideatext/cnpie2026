import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const CATEGORY_CRITERIA: Record<string, string> = {
  '9.1': "Proyecto Consolidado: Requiere evidencias claras de impacto logrado, sostenibilidad probada y resultados medibles tras una implementación extensa.",
  '9.2': "Proyecto en Proceso: Se enfoca en la implementación actual, resultados preliminares y ajustes realizados durante la marcha.",
  '9.3': "Proyecto Promisorio: Se centra en el diseño innovador, la originalidad de la propuesta y la planificación estratégica de una idea nueva.",
  '9.4': "Investigación Acción: Requiere un enfoque de reflexión sobre la práctica pedagógica, ciclos de mejora y participación dialógica del docente."
};

const comprehensiveAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    categoryValidation: {
      type: Type.OBJECT,
      description: "Verificación de que el contenido del proyecto coincide con la categoría seleccionada.",
      properties: {
        isCorrectCategory: { type: Type.BOOLEAN, description: "True si el contenido pertenece a la categoría elegida." },
        suggestedCategory: { type: Type.STRING, description: "Nombre de la categoría correcta si hay error." },
        explanation: { type: Type.STRING, description: "Explicación de por qué el contenido no coincide o por qué sí es correcto." }
      },
      required: ["isCorrectCategory", "explanation"]
    },
    graph: {
      type: Type.OBJECT,
      description: "Representación del mapa semántico y flujo lógico del proyecto.",
      properties: {
        nodes: { 
          type: Type.ARRAY, 
          items: { 
            type: Type.OBJECT, 
            properties: { 
              id: { type: Type.STRING }, 
              label: { type: Type.STRING }, 
              type: { type: Type.STRING, enum: ["concept", "evidence", "claim", "conclusion"] }, 
              centrality: { type: Type.NUMBER }, 
              semas: { type: Type.ARRAY, items: { type: Type.STRING } } 
            },
            required: ["id", "label", "type", "centrality"]
          } 
        },
        edges: { 
          type: Type.ARRAY, 
          items: { 
            type: Type.OBJECT, 
            properties: { 
              source: { type: Type.STRING }, 
              target: { type: Type.STRING }, 
              type: { type: Type.STRING, enum: ["logical_sequence", "reinforcement", "elaboration", "contrast"] }, 
              strength: { type: Type.NUMBER } 
            },
            required: ["source", "target", "type", "strength"]
          } 
        },
        metrics: { 
          type: Type.OBJECT, 
          properties: { 
            strategic_reinforcement: { type: Type.NUMBER }, 
            unnecessary_redundancy: { type: Type.NUMBER }, 
            logical_flow: { type: Type.NUMBER }, 
            semantic_density: { type: Type.NUMBER } 
          } 
        }
      },
      required: ["nodes", "edges"]
    },
    rubric: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          score: { type: Type.NUMBER },
          justification: { type: Type.STRING },
          recommendation: { type: Type.STRING }
        },
        required: ["category", "score", "justification", "recommendation"]
      }
    },
    overallFeedback: { type: Type.STRING }
  },
  required: ["categoryValidation", "graph", "rubric", "overallFeedback"]
};

export const analyzeProjectComprehensive = async (text: string, category: string) => {
  if (!text || text.trim().length < 20) return null;

  const criteria = CATEGORY_CRITERIA[category] || "Criterios generales de innovación educativa.";
  
  const instructions = `Eres AIdCode Assistant, experto en FONDEP Perú.
  Tu misión es analizar proyectos de la Categoría ${category}.
  
  PASO CRÍTICO DE VALIDACIÓN:
  Antes de analizar, verifica si el contenido ingresado realmente pertenece a la Categoría ${category}.
  - 9.1 (Consolidado) DEBE tener resultados e impacto probados.
  - 9.3 (Promisorio) DEBE ser una propuesta de diseño innovador sin ejecución completa aún.
  Si el usuario seleccionó ${category} pero describe algo que encaja mejor en otra categoría, marca 'isCorrectCategory' como FALSE y explica el por qué.

  REGLAS DE SALIDA:
  - Responde ÚNICAMENTE con JSON.
  - Los puntajes de rúbrica deben sumar máximo 100.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: [{ parts: [{ text: `CATEGORÍA SELECCIONADA: ${category}\n\nCONTENIDO DEL PROYECTO:\n${text}` }] }],
      config: {
        systemInstruction: instructions,
        responseMimeType: "application/json",
        responseSchema: comprehensiveAnalysisSchema,
        temperature: 0.1
      }
    });
    
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Critical Analysis Error:", error);
    return null;
  }
};

export const transcribeAudio = async (audioBase64: string, mimeType: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { inlineData: { mimeType, data: audioBase64 } },
          { text: "TRANSCRIPCIÓN LITERAL: Escucha el audio adjunto y transcribe EXACTAMENTE lo que se dice." }
        ]
      },
      config: { temperature: 0.0 }
    });
    return response.text?.trim() || "Error: Sin respuesta.";
  } catch (error) {
    return "Error: No se pudo procesar el audio.";
  }
};

export const calculateAlignment = async (writtenGraph: any, oralText: string) => {
    if (!writtenGraph || !oralText) return { score: 0, feedback: "Sin datos." };
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `TEXTO ORAL: "${oralText}"\n\nGRAFO ESCRITO: ${JSON.stringify(writtenGraph.nodes)}\n\nEvalúa consistencia en JSON { "score": 0-100, "feedback": "string" }.`,
            config: { responseMimeType: "application/json", temperature: 0.1 }
        });
        return JSON.parse(response.text || '{"score": 50, "feedback": "Error."}');
    } catch (e) {
        return { score: 0, feedback: "Error de conexión." };
    }
};

export const generateSocraticQuestion = async (text: string, chatHistory: any[]): Promise<string> => {
    try {
        const response = await ai.models.generateContent({ 
            model: "gemini-3-pro-preview", 
            contents: `Mentor Socrático. Texto: "${text}". Historial: ${JSON.stringify(chatHistory)}. UNA pregunta desafiante.` 
        });
        return response.text || "¿Cómo mides el impacto?";
    } catch (e) {
        return "¿Qué evidencias validan tu metodología?";
    }
};