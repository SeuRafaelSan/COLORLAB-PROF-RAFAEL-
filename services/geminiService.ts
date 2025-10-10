
import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const editImageWithAI = async (base64ImageData: string, mimeType: string, prompt: string): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("API key is not configured. Please set the API_KEY environment variable.");
    }
    
    try {
        const imagePart = {
            inlineData: {
                data: base64ImageData,
                mimeType: mimeType,
            },
        };

        const textPart = { text: prompt };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });
        
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return part.inlineData.data; // Return new base64 string
            }
        }

        throw new Error('AI did not return an image. It might have refused the request.');

    } catch (error) {
        console.error("Error editing image with AI:", error);
        if (error instanceof Error) {
            throw new Error(`AI service failed: ${error.message}`);
        }
        throw new Error("An unknown error occurred while contacting the AI service.");
    }
};
