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
    console.log("Generating with openrouter/free...");
    const response = await openai.chat.completions.create({
      model: "openrouter/free",
      messages: [{ role: "user", content: "Return ONLY a raw JSON object with a single key 'status' and value 'OK'. Do not wrap in markdown." }]
    });

    const text = response.choices[0].message.content || "";
    console.log(`\nRAW RESPONSE:`, text);
    try {
        const parsed = JSON.parse(text.trim().replace(/^```(?:json)?/, '').replace(/```$/, ''));
        console.log("SUCCESSFULLY PARSED JSON:", parsed);
    } catch (e) {
        console.log("FAILED TO PARSE");
    }
  } catch (e: any) {
    console.error(`FAILED:`, e.message);
    if (e.stack) console.error(e.stack);
  }
}

run();
