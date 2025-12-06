
import { GoogleGenAI, Type } from "@google/genai";
import { LogicAnalysis, BiasAnalysis, WebSource } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// System instruction for logic and bias analysis
const ANALYST_SYSTEM_INSTRUCTION = `
أنت خبير في المنطق، التفكير النقدي، وتحليل الخطاب.
مهمتك هي تحليل النصوص المقدمة لاستخراج الهيكل المنطقي (المقدمات والنتائج)، وتحديد المغالطات المنطقية، وكشف اللغة العاطفية أو المتحيزة.
يجب أن تكون تحليلاتك محايدة وموضوعية تماماً.
`;

/**
 * Performs deep logical and bias analysis on the input text.
 * Uses a structured JSON schema.
 */
export const analyzeStructureAndBias = async (text: string): Promise<{ logic: LogicAnalysis; bias: BiasAnalysis }> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", // Stronger model for reasoning
      contents: `قم بتحليل النص التالي بعمق:\n\n"${text}"`,
      config: {
        systemInstruction: ANALYST_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            logic: {
              type: Type.OBJECT,
              properties: {
                premises: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "قائمة بالمقدمات المنطقية أو الحجج التي يبني عليها الكاتب رأيه."
                },
                conclusion: {
                  type: Type.STRING,
                  description: "الاستنتاج النهائي أو الفكرة الرئيسية التي يحاول النص إثباتها."
                },
                logicalStrength: {
                  type: Type.STRING,
                  enum: ["Strong", "Moderate", "Weak"],
                  description: "تقييم قوة الترابط المنطقي بين المقدمات والنتائج."
                },
                critique: {
                  type: Type.STRING,
                  description: "نقد مفصل للفجوات المنطقية إن وجدت."
                }
              },
              required: ["premises", "conclusion", "logicalStrength", "critique"]
            },
            bias: {
              type: Type.OBJECT,
              properties: {
                emotionalWords: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "الكلمات المشحونة عاطفياً المستخدمة للتأثير على القارئ."
                },
                fallacies: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      description: { type: Type.STRING }
                    }
                  },
                  description: "المغالطات المنطقية المكتشفة (مثل الشخصنة، رجل القش، إلخ)."
                },
                tone: {
                  type: Type.STRING,
                  description: "وصف لنبرة النص (هجومية، دفاعية، محايدة، إلخ)."
                },
                biasScore: {
                  type: Type.NUMBER,
                  description: "تقدير لدرجة التحيز من 0 (محايد تماماً) إلى 100 (متحيز جداً)."
                }
              },
              required: ["emotionalWords", "fallacies", "tone", "biasScore"]
            }
          },
          required: ["logic", "bias"]
        }
      }
    });

    const jsonText = response.text || "{}";
    return JSON.parse(jsonText);

  } catch (error) {
    console.error("Logic Analysis Error:", error);
    throw new Error("فشل في تحليل المنطق والتحيز.");
  }
};

/**
 * Performs fact-checking and counter-search using Google Search Grounding.
 * Note: Does not use JSON schema because it uses the Google Search tool.
 */
export const performFactCheck = async (text: string): Promise<{ text: string; sources: WebSource[] }> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", // Using pro for complex search synthesis
      contents: `
        لديك مهمتان رئيسيتان في تحليل النص التالي:

        1. تحديد المصدر الأصلي بدقة (Source Identification):
           - حدد ما إذا كان النص مقتبساً من مقال، خطاب، أو كتاب معين.
           - حاول تحديد *الجملة أو الفقرة الدقيقة* (Specific Paragraph/Sentence) التي تم النسخ منها أو الاستناد إليها.
           - إذا كان النص "نسخ لصق" (Copypasta)، حدد السياق الأصلي له.

        2. التحقق من صحة الادعاءات (Fact-Checking):
           - تحقق من صحة المعلومات الواردة.
           - ابحث عن أدلة، إحصائيات، أو وجهات نظر مغايرة (Counter-arguments) من مصادر موثوقة.
           - إذا كانت المعلومات صحيحة، أكد ذلك. إذا كانت مضللة أو خاطئة، وضح الحقيقة مع الدليل.
        
        النص: "${text}"
      `,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    // Extract text
    const resultText = response.text || "لم يتم العثور على نتائج.";

    // Extract sources from grounding chunks
    const sources: WebSource[] = [];
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;

    if (groundingChunks) {
      groundingChunks.forEach((chunk: any) => {
        if (chunk.web?.uri && chunk.web?.title) {
          sources.push({
            title: chunk.web.title,
            uri: chunk.web.uri,
            // Try to map snippet if provided by the API in chunk context
            snippet: chunk.web.snippet || undefined 
          });
        }
      });
    }

    // Remove duplicates based on URI
    const uniqueSources = Array.from(new Map(sources.map(item => [item.uri, item])).values());

    return {
      text: resultText,
      sources: uniqueSources
    };

  } catch (error) {
    console.error("Fact Check Error:", error);
    throw new Error("فشل في التحقق من الحقائق.");
  }
};
