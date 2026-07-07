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

  try {
    console.log("Generating with meta-llama/llama-3.3-70b-instruct:free...");
    const response = await openai.chat.completions.create({
      model: "meta-llama/llama-3.3-70b-instruct:free",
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
