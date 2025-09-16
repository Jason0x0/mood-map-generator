
import { GoogleGenAI } from "@google/genai";
import type { WeatherData } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateMoodText = async (weather: WeatherData): Promise<string> => {
  try {
    const prompt = `Generate a short, subtle, and moody two-sentence description or a haiku for the following weather: ${weather.description} at ${weather.temperature}°C in the ${weather.location}. Evoke a feeling of introspection, melancholy, or peace. Do not just state the facts.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        maxOutputTokens: 100
      }
    });

    return response.text;
  } catch (error) {
    console.error("Error generating mood text:", error);
    throw new Error("Failed to generate mood text.");
  }
};

export const generateMoodGraphic = async (weather: WeatherData): Promise<string> => {
  try {
    const prompt = `A highly abstract, atmospheric, and minimalist graphic representing the mood of this weather: '${weather.description}' at ${weather.temperature}°C. Use a muted and sophisticated color palette. Focus on texture, color fields, and subtle gradients to convey a feeling, not a literal scene. For example, cool blues and greys for rain, warm yellows for sun, stark whites for snow.`;
    
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/png',
          aspectRatio: '1:1',
        },
    });

    if (!response.generatedImages || response.generatedImages.length === 0) {
        throw new Error("No image was generated.");
    }
    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
    return `data:image/png;base64,${base64ImageBytes}`;

  } catch (error) {
    console.error("Error generating mood graphic:", error);
    throw new Error("Failed to generate mood graphic.");
  }
};
