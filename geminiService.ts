import { GoogleGenAI, Content, GenerateContentResponse } from "@google/genai";
import { Message, Source } from "./types";

const ai = new GoogleGenAI({ apiKey: 'AIzaSyDG9_r5bTjXehEWwhKnvRtyssXpa6RQmG' });

const buildHistory = (messages: Message[]): Content[] => {
  return messages.map(msg => ({
    role: msg.author === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }],
  }));
};

export const generateResponse = async (
  prompt: string,
  history: Message[]
): Promise<{ text: string; sources: Source[] }> => {
  try {
    const model = 'gemini-pro';
    const chatHistory = buildHistory(history);
    const contents: Content[] = [...chatHistory, { role: 'user', parts: [{ text: prompt }] }];
    
    const response: GenerateContentResponse = await ai.models.generateContent({
      model,
      contents,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text;
    let sources: Source[] = [];

    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      sources = response.candidates[0].groundingMetadata.groundingChunks
        .filter(chunk => chunk.web && chunk.web.uri && chunk.web.title)
        .map(chunk => ({
          uri: chunk.web!.uri!,
          title: chunk.web!.title!,
        }));
    }

    return { text, sources };
  } catch (error) {
    console.error("Error generating AI response:", error);
    if (error instanceof Error) {
      throw new Error(`Failed to get response from AI: ${error.message}`);
    }
    throw new Error('An unknown error occurred while communicating with the AI.');
  }
};