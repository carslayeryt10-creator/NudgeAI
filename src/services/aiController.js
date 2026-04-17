import { askAI } from './aiService';
import { buildPrompt } from './promptBuilder';
import { getUserStats } from './firebaseAIService';

export async function handleAsk(userMessage, userId) {
  try {
    // 1. Fetch user data
    const userData = await getUserStats(userId);
    
    // 2. Build prompt
    const prompt = buildPrompt(userData, userMessage);
    
    // 3. Call Gemini API
    const response = await askAI(prompt);
    
    // 4. Return response
    return response;
  } catch (error) {
    console.error("AI Controller Error:", error);
    return "Try focusing on one small task to regain momentum.";
  }
}
