import { GoogleGenAI } from '@google/genai';
import type { Question, Difficulty, Topic } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
export async function generateQuestion(topic: Topic, difficulty: Difficulty): Promise<Question> {
  const prompt = `Generate one IT interview question about "${topic}" at "${difficulty}" difficulty level. 
    Respond ONLY with valid JSON in this exact shape, no markdown fences, no extra text: {"text": "the question itself"}`;
  const response = await ai.models.generateContent({
    model: process.env.MODEL || 'gemini-3.6-flash',
    contents: prompt,
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error('No text response from Gemini');
  }
  const cleaned = rawText.replace(/^```json\s*|\s*```$/g, '');

  let parsed: { text: string };
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(`AI returned invalid JSON: ${cleaned}`);
  }

  return {
    id: crypto.randomUUID(),
    text: parsed.text,
    topic,
    difficulty,
    createdAt: new Date().toISOString(),
  };
}
