import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function run() {
  const apiKey = process.env.VITE_GEMINI_API_KEY;
  console.log("Testing direct Gemini API with key:", apiKey ? "FOUND" : "MISSING");
  
  if (!apiKey) {
      console.error("Please set VITE_GEMINI_API_KEY");
      return;
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  try {
    console.log("Generating directly with Google Gemini 2.5 Flash API...");
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are an expert resume parsing AI. Extract details from this resume text:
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
}`
          }]
        }],
        generationConfig: {
          responseMimeType: "application/json"
        }
      })
    });

    const data = await res.json() as any;
    
    if (res.ok) {
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      console.log(`\nRAW RESPONSE:`, text);
      const parsed = JSON.parse(text.trim());
      console.log("SUCCESSFULLY PARSED JSON:", parsed);
    } else {
      console.error("API Error Response:", JSON.stringify(data));
    }
  } catch (e: any) {
    console.error(`FAILED:`, e.message);
  }
}

run();
