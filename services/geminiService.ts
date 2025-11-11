
import { GoogleGenAI, Type } from "@google/genai";
import type { EbookConcept } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const generateOutline = async (concept: EbookConcept): Promise<string[]> => {
    const prompt = `Based on the following concept, generate a comprehensive chapter outline for an ebook.
Concept:
- Title: "${concept.title}"
- Target Audience: "${concept.audience}"
- Tone: "${concept.tone}"

Return ONLY a JSON array of chapter titles. For example: ["Chapter 1: Introduction", "Chapter 2: Core Concepts"].`;

    const maxRetries = 3;
    let attempt = 0;
    let lastError: unknown = null;

    while (attempt < maxRetries) {
        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.STRING,
                            description: 'The title of the chapter.'
                        }
                    }
                }
            });

            const jsonString = response.text.trim();
            const outline = JSON.parse(jsonString);
            if (Array.isArray(outline) && outline.every(item => typeof item === 'string')) {
                return outline;
            } else {
                throw new Error("Invalid outline format received from API.");
            }
        } catch (error) {
            lastError = error;
            attempt++;
            console.warn(`Attempt ${attempt} failed for outline generation. Retrying...`, error);
            if (attempt < maxRetries) {
                await delay(1000 * Math.pow(2, attempt - 1)); // 1s, 2s
            }
        }
    }
    
    console.error(`Error generating ebook outline after ${maxRetries} attempts:`, lastError);
    throw new Error("Failed to generate ebook outline. Please try again.");
};

export const generateChapterContent = async (concept: EbookConcept, chapterTitle: string): Promise<string> => {
    const prompt = `You are an expert author. Write the content for the chapter titled "${chapterTitle}" of an ebook.

Ebook Concept:
- Title: "${concept.title}"
- Target Audience: "${concept.audience}"
- Tone: "${concept.tone}"

The content should be well-structured, engaging, and comprehensive for the target audience. Use Markdown for formatting (e.g., headings, bold text, lists). Do not include the chapter title itself in the output, only the body content.`;
    
    const maxRetries = 3;
    let attempt = 0;
    let lastError: unknown = null;

    while (attempt < maxRetries) {
        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-pro',
                contents: prompt,
            });
            return response.text;
        } catch (error) {
            lastError = error;
            attempt++;
            console.warn(`Attempt ${attempt} failed for chapter "${chapterTitle}". Retrying...`, error);
            if (attempt < maxRetries) {
                await delay(1000 * Math.pow(2, attempt - 1)); // 1s, 2s
            }
        }
    }

    console.error(`Error generating content for chapter "${chapterTitle}" after ${maxRetries} attempts:`, lastError);
    throw new Error(`Failed to generate content for chapter "${chapterTitle}".`);
};
