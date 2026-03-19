import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import path from 'path';

const app = express();
app.use(express.json());

const PORT = 3000;

app.post('/api/generate', async (req, res) => {
  try {
    console.log("GEMINI_API_KEY:", process.env.GEMINI_API_KEY ? "Set" : "Not Set");
    console.log("API_KEY:", process.env.API_KEY ? "Set" : "Not Set");
    
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `You are an expert React Native developer and App Store Optimization (ASO) specialist.
Create a complete, single-file React Native (Expo) application based on this request: "${prompt}".
The code must be complete, functional, production-ready, and use modern React Native practices (Hooks, StyleSheet, robust error handling).
Do not use any external dependencies other than 'react', 'react-native', and '@expo/vector-icons'.
Also, generate App Store Optimization (ASO) metadata for the Google Play Store.
Return a JSON object with 'appName' (a short, catchy string name for the app), 'appCode' (string, the complete App.js content), and 'aso' (an object containing title, shortDescription, fullDescription, and an array of keywords).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            appName: { type: Type.STRING },
            appCode: { type: Type.STRING },
            aso: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                shortDescription: { type: Type.STRING },
                fullDescription: { type: Type.STRING },
                keywords: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["title", "shortDescription", "fullDescription", "keywords"]
            }
          },
          required: ["appName", "appCode", "aso"]
        }
      }
    });

    if (!response.text) {
      throw new Error("Failed to generate code.");
    }

    const generatedApp = JSON.parse(response.text);
    res.json(generatedApp);
  } catch (error: any) {
    console.error('Generation error:', error);
    
    const errorMessage = error.message || String(error);

    // Check if it's an API key error
    if (errorMessage.includes('API key not valid') || errorMessage.includes('API_KEY_INVALID')) {
      return res.status(400).json({ 
        error: 'Invalid Gemini API Key. Please check your API key in the AI Studio Secrets panel (Settings ⚙️ -> Secrets -> GEMINI_API_KEY).' 
      });
    }
    
    if (error.status === 403 || errorMessage.includes('insufficient authentication scopes')) {
      return res.status(403).json({ 
        error: 'API Key missing or insufficient permissions. Please add your GEMINI_API_KEY in the AI Studio Secrets panel.' 
      });
    }

    res.status(500).json({ error: errorMessage || 'Failed to generate application' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
