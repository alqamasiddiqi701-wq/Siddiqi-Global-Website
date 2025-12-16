import { GoogleGenAI } from "@google/genai";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a blog post outline and intro based on a title/topic.
 */
export const generateBlogDraft = async (topic: string): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      Act as a professional blogger. 
      Write a compelling blog post structure for the topic: "${topic}".
      
      Format the output in Markdown.
      Include:
      1. A catchy Introduction.
      2. 3-4 Main body headings with bullet points for content ideas.
      3. A Conclusion.
      
      Keep the tone engaging and easy to read.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Could not generate content. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to connect to AI service.");
  }
};

/**
 * Enhances a specific paragraph or text block.
 */
export const enhanceText = async (text: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Rewrite the following text to be more professional, grammatically correct, and engaging, but keep the same meaning:\n\n"${text}"`,
    });
    return response.text || text;
  } catch (error) {
    return text;
  }
};