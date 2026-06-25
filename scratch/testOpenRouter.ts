import OpenAI from 'openai';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load env variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function testOpenRouter() {
  const apiKey = process.env.VITE_OPENROUTER_API_KEY;
  console.log('Using API Key:', apiKey ? apiKey.substring(0, 10) + '...' : 'undefined');

  if (!apiKey) {
    console.error('API key not found');
    return;
  }

  const openai = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: apiKey,
  });

  try {
    const response = await openai.chat.completions.create({
      model: "google/gemini-2.5-flash",
      messages: [{ role: "user", content: "Test call. Respond with 'OK' if you receive this." }],
      max_tokens: 1500
    });

    console.log('Success response:', response.choices[0].message.content);
  } catch (err: any) {
    console.error('OpenRouter call failed:', err.message);
    if (err.response) {
      console.error('Response details:', await err.response.text());
    }
  }
}

testOpenRouter();
