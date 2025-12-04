import { GoogleGenAI } from "@google/genai";

// Initialize the client. API_KEY is expected to be in process.env
// Note: In a production app, never expose API keys on the client side.
// This is for demonstration purposes within the specified runtime environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeStructureImage = async (base64Image: string, promptText: string): Promise<string> => {
  try {
    const modelId = 'gemini-2.5-flash'; // Good balance of speed and vision capability
    
    // Clean base64 string if it has the data prefix
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: cleanBase64
            }
          },
          {
            text: promptText
          }
        ]
      }
    });

    return response.text || "Non sono riuscito ad analizzare l'immagine.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Errore durante l'analisi. Verifica la tua API Key o riprova più tardi.";
  }
};