import { OpenAIClient } from "@anvia/openai";

export const openaiClient = new OpenAIClient({
  baseUrl: process.env.OPENAI_BASE_URL,
  apiKey: process.env.OPENAI_API_KEY,
});

export function getModel(modelId: string = "glm-5.2") {
  return openaiClient.completionModel(modelId);
}

export const defaultModel = openaiClient.completionModel("deepseek-v4-flash");
