export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get("Origin") || "";
    
    // Robust origin validation
    let isAllowed = false;
    if (
      origin === "https://securevitae.in" ||
      origin === "https://www.securevitae.in" ||
      origin.endsWith(".web.app") ||
      origin.endsWith(".firebaseapp.com") ||
      origin.startsWith("http://localhost:") ||
      origin.startsWith("http://127.0.0.1:") ||
      /^http:\/\/192\.168\.\d+\.\d+:/.test(origin) // Allows mobile testing on local Wi-Fi
    ) {
      isAllowed = true;
    }

    const requestHeaders = request.headers.get("Access-Control-Request-Headers");
    const corsHeaders = {
      "Access-Control-Allow-Origin": isAllowed ? origin : "https://securevitae.in",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": requestHeaders || "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    try {
      const { model, messages, max_tokens } = await request.json();

      // OpenRouter AI chat completions endpoint
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://securevitae.in",
          "X-Title": "SecureVitae AI Proxy"
        },
        body: JSON.stringify({
          model: model || "google/gemini-2.5-flash",
          messages: messages,
          max_tokens: max_tokens || 1000
        })
      });

      const data = await response.json();
      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });

    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
  }
}
