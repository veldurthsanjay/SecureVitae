async function testUrl(name, url) {
  console.log(`Testing ${name} URL: ${url}...`);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "user", content: "Say 'Success' in exactly one word." }]
      })
    });
    
    const text = await res.text();
    console.log(`Status code: ${res.status}`);
    try {
      const data = JSON.parse(text);
      if (data.choices && data.choices[0] && data.choices[0].message) {
        console.log(`✅ Success! AI Response: "${data.choices[0].message.content.trim()}"\n`);
        return true;
      } else {
        console.log(`❌ Error in payload:`, JSON.stringify(data, null, 2), `\n`);
      }
    } catch {
      console.log(`❌ Failed to parse JSON: "${text}"\n`);
    }
  } catch (err) {
    console.log(`❌ Network Error: ${err.message}\n`);
  }
  return false;
}

async function run() {
  const url1 = "https://securevitae.veldurthsanjay.workers.dev";
  const url2 = "https://securevitae-ai-proxy.veldurthsanjay.workers.dev";
  
  await testUrl("Worker 1 ('securevitae')", url1);
  await testUrl("Worker 2 ('securevitae-ai-proxy')", url2);
}

run();
