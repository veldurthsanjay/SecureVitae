async function run() {
  const endpoint = "https://securevitae.onrender.com/api/parse-resume";
  console.log("Testing live Render parser endpoint with real payload...");

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text: "Sanjay Selvaraj. MCA in 2024 from College of Engineering Guindy. Developer at Google." })
    });

    console.log(`STATUS CODE: ${res.status} (${res.statusText})`);
    const data = await res.json().catch(() => ({}));
    console.log("RESPONSE DATA:", JSON.stringify(data));
  } catch (e: any) {
    console.error("Connection failed:", e.message);
  }
}

run();
