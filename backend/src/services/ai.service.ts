import { GoogleGenAI } from '@google/genai';
import type { Question, Difficulty, Topic, EvaluationResult } from '../types';
import { evaluationResultSchema, questionTextSchema } from '../schemas/ai.schema';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = process.env.MODEL || 'gemini-3.6-flash';
export async function generateQuestion(topic: Topic, difficulty: Difficulty): Promise<Question> {
  const prompt = `Generate one IT interview question about "${topic}" at "${difficulty}" difficulty level. 
    Respond ONLY with valid JSON in this exact shape, no markdown fences, no extra text: {"text": "the question itself"}`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error('No text response from Gemini');
  }
  const cleaned = rawText.replace(/^```json\s*|\s*```$/g, '');

  let parsed: { text: string };
  try {
    parsed = questionTextSchema.parse(JSON.parse(cleaned));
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

export async function evaluateAnswer(questionText: string, userAnswer: string): Promise<EvaluationResult> {
  const prompt = `You are grading a candidate's answer to a technical interview question. Question: "${questionText}" Candidate's answer: "${userAnswer}"
        Evaluate the answer for technical accuracy and completeness. Respond ONLY with valid JSON in this exact shape, no markdown fences, no extra text:
           {
            "score": <number 0-100>,
            "whatWasGood": "<1-2 sentences on what was correct or well explained>",
            "whatWasMissing": "<1-2 sentences on what was missing or wrong>",
            "exampleAnswer": "<a strong model answer to this question>",
            "tips": ["<tip 1>", "<tip 2>"]
            }`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error('No text response from AI');
  }

  const cleaned = rawText.replace(/^```json\s*|\s*```$/g, '');

  let parsed: EvaluationResult;
  try {
    parsed = evaluationResultSchema.parse(JSON.parse(cleaned));
  } catch {
    throw new Error(`AI returned invalid JSON: ${cleaned}`);
  }
  return parsed;
}
