import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, SentenceData } from "../types";

// Initialize Gemini Client
// Note: We use process.env.API_KEY as per instructions.
const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeContent = async (text: string): Promise<AnalysisResult> => {
  const ai = getClient();
  
  // First, we split the text into sentences locally to ensure we have stable IDs and structure
  // In a real extension, we would use Intl.Segmenter or a robust NLP library.
  // Here simple regex suffices for the demo.
  const sentenceStrings = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
  const cleanedSentences = sentenceStrings.map(s => s.trim()).filter(s => s.length > 0);

  const prompt = `
    You are an expert editor and reading assistant. 
    I will provide a list of sentences from an article. 
    
    Task 1: Generate a concise summary of the main idea (max 3 sentences).
    Task 2: Assign a "relevance score" (0-100) to EACH sentence based on how important it is to the main idea. 
    - 100 = Critical core concept.
    - 0 = Complete filler/fluff.
    
    Input Sentences:
    ${JSON.stringify(cleanedSentences)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            scores: { 
              type: Type.ARRAY,
              items: { type: Type.NUMBER }
            }
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");

    const json = JSON.parse(resultText);
    
    // Map scores back to original sentences
    const sentences: SentenceData[] = cleanedSentences.map((s, index) => ({
      id: `s-${index}-${Date.now()}`,
      text: s,
      relevanceScore: json.scores[index] || 50 // Default to 50 if mismatch
    }));

    return {
      sentences,
      summary: json.summary
    };

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};
