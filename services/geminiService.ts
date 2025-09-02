
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export async function generateThumbnail(
  prompt: string,
  headshotBase64: string,
  headshotMimeType: string
): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: headshotBase64,
              mimeType: headshotMimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    // Find the image part in the response
    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
      if (part.inlineData && part.inlineData.data) {
        return part.inlineData.data;
      }
    }

    return null; // No image found
  } catch (error) {
    console.error("Error generating thumbnail:", error);
    throw new Error("Failed to generate thumbnail due to an API error.");
  }
}

export async function editThumbnail(
  prompt: string,
  currentImageBase64: string,
  currentImageMimeType: string,
  headshotBase64: string,
  headshotMimeType: string
): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: currentImageBase64,
              mimeType: currentImageMimeType,
            },
          },
          {
            inlineData: {
              data: headshotBase64,
              mimeType: headshotMimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
      if (part.inlineData && part.inlineData.data) {
        return part.inlineData.data;
      }
    }

    return null;
  } catch (error) {
    console.error("Error editing thumbnail:", error);
    throw new Error("Failed to edit thumbnail due to an API error.");
  }
}
