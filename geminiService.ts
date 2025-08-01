
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import type { DetectionResult } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        detections: {
            type: Type.ARRAY,
            description: "A list of all persons detected in the image.",
            items: {
                type: Type.OBJECT,
                properties: {
                    personId: {
                        type: Type.INTEGER,
                        description: "A unique identifier for the detected person."
                    },
                    boundingBox: {
                        type: Type.OBJECT,
                        description: "The bounding box coordinates of the person, as relative values between 0 and 1.",
                        properties: {
                            x: { type: Type.NUMBER, description: "Top-left corner X coordinate."},
                            y: { type: Type.NUMBER, description: "Top-left corner Y coordinate."},
                            width: { type: Type.NUMBER, description: "Width of the box."},
                            height: { type: Type.NUMBER, description: "Height of the box."},
                        },
                        required: ["x", "y", "width", "height"]
                    },
                    confidence: {
                        type: Type.NUMBER,
                        description: "The model's confidence in the detection, metaphorically represented as a 'quantum probability amplitude'."
                    },
                    description: {
                        type: Type.STRING,
                        description: "A brief physical description of the person."
                    },
                    quantumStateAnalysis: {
                        type: Type.STRING,
                        description: "A metaphorical 'Quantum State Analysis' describing potential actions or state (e.g., 'State: Superposition of [walking, observing]')."
                    },
                },
                 required: ["personId", "boundingBox", "confidence", "description", "quantumStateAnalysis"]
            }
        }
    },
    required: ["detections"]
};

export async function analyzeFrame(base64ImageData: string): Promise<DetectionResult[]> {
  const imagePart = {
    inlineData: {
      mimeType: 'image/jpeg',
      data: base64ImageData,
    },
  };

  const textPart = {
    text: "Analyze the attached CCTV frame. Identify all individuals. For each person, provide their bounding box coordinates (as relative values from 0 to 1 for x, y, width, height), a confidence score, a description of their appearance, and a 'Quantum State Analysis'.",
  };
  
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart, textPart] },
      config: {
        systemInstruction: "You are QuantumCV, an advanced AI system powered by Quantum Neural Networks (QNNs) for real-time image analysis. Your task is to detect persons in the provided image and provide a detailed analysis for each, using quantum computing concepts metaphorically. You must return a valid JSON object matching the provided schema.",
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    });

    const jsonString = response.text;
    const parsed = JSON.parse(jsonString);

    if (!parsed.detections) {
      return [];
    }

    return parsed.detections;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        throw new Error(`Gemini API Error: ${error.message}`);
    }
    throw new Error("An unknown error occurred while communicating with the Gemini API.");
  }
}