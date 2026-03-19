import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface GeneratedApp {
  appName: string;
  appCode: string;
}

export async function generateAppCode(prompt: string): Promise<GeneratedApp> {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `You are an expert React Native developer.
Create a complete, single-file React Native (Expo) application based on this request: "${prompt}".
The code must be complete, functional, and use modern React Native practices (Hooks, StyleSheet).
Do not use any external dependencies other than 'react', 'react-native', and '@expo/vector-icons'.
Return a JSON object with 'appName' (a short, catchy string name for the app) and 'appCode' (string, the complete App.js content).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          appName: { type: Type.STRING },
          appCode: { type: Type.STRING }
        },
        required: ["appName", "appCode"]
      }
    }
  });
  
  if (!response.text) {
    throw new Error("Failed to generate code.");
  }

  return JSON.parse(response.text) as GeneratedApp;
}
