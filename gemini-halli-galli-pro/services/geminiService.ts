
import { GoogleGenAI } from "@google/genai";

// Always initialize with the exact environment variable as specified in guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getGeminiCommentary = async (context: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an aggressive but funny AI opponent in a card game called Halli Galli.
      Context: ${context}
      Provide a very short (max 10 words) sarcastic or competitive response in Korean.
      The goal is to taunt the player or react to the current game state.`,
      config: {
        systemInstruction: "You are a witty Halli Galli champion.",
        temperature: 0.9,
      }
    });
    // Access response.text property directly as per guidelines
    return response.text || "운이 좋았군!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "집중해라 인간!";
  }
};
