import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function run() {
  console.log("Testing OpenRouter API with key:", process.env.VITE_OPENROUTER_API_KEY ? "FOUND" : "MISSING");
  
  if (!process.env.VITE_OPENROUTER_API_KEY) {
      console.error("Please set VITE_OPENROUTER_API_KEY");
      return;
  }

  const openai = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.VITE_OPENROUTER_API_KEY,
  });

  const freeModels = [
    "meta-llama/llama-3.3-70b-instruct:free",
    "qwen/qwen3-coder:free",
    "google/gemma-4-31b-it:free",
    "meta-llama/llama-3.2-3b-instruct:free"
  ];

  let response: any = null;
  let lastError: any = null;

  for (const model of freeModels) {
    try {
      console.log(`Attempting completion with model: ${model}...`);
      response = await openai.chat.completions.create({
        model: model,
        messages: [{ role: "user", content: `You are an expert resume parsing AI. Extract details from this resume text:
"Sanjay Selvaraj. MCA in 2024 from College of Engineering Guindy. Developer at Google."

Return ONLY a raw JSON object matching:
{
  "name": "Sanjay Selvaraj",
  "phone": "",
  "email": "",
  "linkedin": "",
  "portfolio": "",
  "location": "",
  "skills": [],
  "education": [{"degree": "MCA", "school": "College of Engineering Guindy", "year": "2024"}],
  "experience": [{"title": "Developer", "company": "Google", "period": ""}]
}` }]
      });
      if (response && response.choices && response.choices.length > 0) {
        console.log(`SUCCESS with model: ${model}`);
        break;
      }
    } catch (e: any) {
      console.warn(`Model ${model} failed with error: ${e.message}`);
      lastError = e;
    }
  }

  if (!response) {
    console.error("All free models failed.");
    return;
  }

  try {
    const text = response.choices[0].message.content || "";
    console.log(`\nRAW RESPONSE:`, text);
    try {
        const parsed = JSON.parse(text.trim().replace(/^```json/, '').replace(/```$/, '').trim());
        console.log("SUCCESSFULLY PARSED JSON:", parsed);
    } catch (e) {
        console.log("FAILED TO PARSE");
    }
  } catch (e: any) {
    console.error(`FAILED:`, e.message);
  }
}

run();
