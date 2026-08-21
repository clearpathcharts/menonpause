const cache: Record<string, string> = {};

export async function translateText(text: string, targetLang: string = "en"): Promise<string> {
  const API_KEY = import.meta.env.VITE_GOOGLE_TRANSLATE_API_KEY;
  if (!API_KEY) {
    console.warn("Google Translate API key missing in environment variables.");
    return text; // Fallback to original text if no key provided
  }

  const key = text + targetLang;
  if (cache[key]) return cache[key];

  try {
    const res = await fetch(
      `https://translation.googleapis.com/language/translate/v2?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          q: text,
          target: targetLang
        })
      }
    );

    const data = await res.json();
    if (data.data?.translations?.[0]?.translatedText) {
      const translated = data.data.translations[0].translatedText;
      
      // Basic HTML unescape for simple cases returned by Google Translate
      const unescaped = translated
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');

      cache[key] = unescaped;
      return unescaped;
    }
  } catch (error) {
    console.error("Translation error:", error);
  }

  return text;
}