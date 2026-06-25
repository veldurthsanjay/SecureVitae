import fetch from 'node-fetch';

async function test() {
  const searchQuery = 'U72900KA2003PTC033028';
  const ddgUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(searchQuery)}`;
  console.log('Fetching:', ddgUrl);
  try {
    const response = await fetch(ddgUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5"
      }
    });

    console.log('Status:', response.status);
    const html = await response.text();
    console.log('HTML Length:', html.length);
    
    // Check if blocked or ratelimited
    if (html.includes('ddg-lms') || html.includes('robot') || html.includes('blocked') || html.includes('captcha')) {
      console.log('WARNING: Detected scraping block or captcha page!');
    }

    const snippetRegex = /<a class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g;
    let snippets: string[] = [];
    let match;

    while ((match = snippetRegex.exec(html)) !== null && snippets.length < 5) {
      const cleanSnippet = match[1]
        .replace(/<[^>]*>/g, "")
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .trim();
      snippets.push(cleanSnippet);
    }

    console.log('Extracted Snippets:', snippets);
  } catch (err) {
    console.error('Error:', err);
  }
}

test();
