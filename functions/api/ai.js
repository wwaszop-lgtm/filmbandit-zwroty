// Cloudflare Pages Function: Gemini AI proxy for ZWROTY v2 (FILMBANDIT.STUDIO)
// Route: /api/ai
// Env vars on Cloudflare Pages:
//   GEMINI_API_KEY  - klucz API z Google AI Studio
//   AI_PIN          - opcjonalnie (domyślnie "1916")
//   GEMINI_MODEL    - opcjonalnie (domyślnie "gemini-3.5-flash-lite")

const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, x-scan-pin",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
};

function jsonResp(status, payload) {
  return new Response(JSON.stringify(payload), { status, headers: HEADERS });
}

function cleanJsonText(text) {
  if (!text) return "";
  return text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

async function callGemini({ apiKey, preferredModel, parts }) {
  const preferred = preferredModel || "gemini-3.5-flash-lite";
  const models = Array.from(new Set([preferred, "gemini-2.5-flash-lite", "gemini-2.5-flash"]));

  let lastError = "Nieznany błąd API Gemini";

  for (const model of models) {
    const endpoint = `[https://generativelanguage.googleapis.com/v1beta/models/$](https://generativelanguage.googleapis.com/v1beta/models/$){encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: {
          temperature: 0.15,
          responseMimeType: "application/json"
        }
      })
    });

    if (res.status === 404) {
      lastError = `Model ${model} niedostępny (404)`;
      continue;
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data?.error?.message || `HTTP ${res.status}`;
      throw new Error(`Gemini (${model}): ${msg}`);
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = cleanJsonText(rawText);
    try {
      return { parsed: JSON.parse(cleaned), model };
    } catch {
      throw new Error(`Nie udało się odczytać JSON z odpowiedzi AI: ${cleaned.slice(0, 180)}`);
    }
  }

  throw new Error(lastError);
}

export async function onRequest(context) {
  const { request, env } = context;
  const method = request.method;

  if (method === "OPTIONS") {
    return new Response(null, { status: 204, headers: HEADERS });
  }

  // Health/status check for Settings modal
  if (method === "GET") {
    return jsonResp(200, {
      ok: true,
      configured: !!env.GEMINI_API_KEY,
      pinRequired: true
    });
  }

  if (method !== "POST") {
    return jsonResp(405, { error: "Tylko metoda GET lub POST." });
  }

  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey) {
    return jsonResp(500, { error: "Brak zmiennej GEMINI_API_KEY w ustawieniach Cloudflare Pages." });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResp(400, { error: "Niepoprawny JSON w zapytaniu." });
  }

  const expectedPin = String(env.AI_PIN || "1916").trim();
  const suppliedPin = String(body?.pin || request.headers.get("x-scan-pin") || "").trim();
  if (suppliedPin !== expectedPin) {
    return jsonResp(401, { error: "Niepoprawny PIN do skanera AI.", pinRequired: true });
  }

  const {
    action,
    imageBase64,
    mimeType = "image/jpeg",
    candidates = [],
    defaultReturnDays = 30,
    folderName = "",
    batchHint = ""
  } = body || {};

  if (action === "verify_pin") {
    return jsonResp(200, { ok: true });
  }

  if (!imageBase64) {
    return jsonResp(400, { error: "Brak zdjęcia do analizy." });
  }

  const imagePart = {
    inlineData: {
      mimeType,
      data: imageBase64
    }
  };

  try {
    if (action === "scan_receipt") {
      const today = new Date().toISOString().slice(0, 10);
      const prompt = `Jesteś asystentem pionu kostiumów i rekwizytów na planie filmowym w Polsce.
Przeanalizuj dokładnie zdjęcie polskiego paragonu lub faktury i zwróć WYŁĄCZNIE poprawny obiekt JSON (bez komentarzy).

Zasady:
- store_name: czytelna nazwa sklepu/marki (np. "ZARA", "H&M", "IKEA", "Leroy Merlin", "TK Maxx", "Castorama", "Reserved").
- purchase_date: data zakupu w formacie YYYY-MM-DD (jeśli nieczytelna, użyj "${today}").
- document_type: "faktura" jeśli to faktura VAT / FV, inaczej "paragon".
- document_number: numer paragonu/faktury jeśli widoczny, inaczej "".
- total_amount: łączna kwota brutto jako liczba (np. 349.90).
- suggested_return_days: ile dni na zwrot daje zazwyczaj ta sieć w Polsce (np. IKEA=365, ZARA/H&M/Reserved/Massimo Dutti/COS/Pull&Bear=30, TK Maxx=28, Castorama/Leroy Merlin/Obi=30, jeśli na paragonie podano inny termin użyj tego z paragonu, w razie wątpliwości ${defaultReturnDays}).
- items: tablica wszystkich pozycji zakupowych. Dla każdej pozycji:
  - name: czytelna nazwa po polsku (rozwiń skróty z paragonu jeśli oczywiste, np. "MARYN CZAR M" -> "Marynarka czarna M")
  - price: cena jednostkowa brutto jako liczba (uwzględnij rabaty przypisane do tej pozycji!)
  - quantity: liczba sztuk (int, domyślnie 1)
  - category: jedna z ["odzież", "obuwie", "dodatki", "rekwizyt", "wnętrza", "inne"]
  - color: kolor jeśli wynika z opisu, inaczej ""
  - size: rozmiar jeśli widać (np. "M", "42", "38"), inaczej ""
  - ean: kod produktu / EAN jeśli wydrukowany przy pozycji, inaczej ""

Format JSON:
{
  "store_name": "",
  "purchase_date": "YYYY-MM-DD",
  "document_type": "paragon",
  "document_number": "",
  "total_amount": 0,
  "suggested_return_days": 30,
  "items": [
    {
      "name": "",
      "price": 0,
      "quantity": 1,
      "category": "odzież",
      "color": "",
      "size": "",
      "ean": ""
    }
  ]
}`;

      const { parsed, model } = await callGemini({
        apiKey,
        preferredModel: env.GEMINI_MODEL,
        parts: [{ text: prompt }, imagePart]
      });
      return jsonResp(200, { ok: true, model, data: parsed });
    }

    if (action === "tag_item") {
      const ctxLines = [];
      if (folderName) ctxLines.push(`Kontekst folderu/sklepu: "${folderName}".`);
      if (batchHint) ctxLines.push(`Wskazówka użytkownika do opisu: "${batchHint}".`);
      const extraCtx = ctxLines.length ? "\n" + ctxLines.join("\n") + "\n" : "";

      const prompt = `Jesteś asystentem garderoby i rekwizytorni filmowej.${extraCtx}
Spójrz na zdjęcie przedmiotu (ubrania, butów, dodatku lub rekwizytu) i opisz go po polsku tak, aby był uporządkowany w katalogu i łatwy do znalezienia przy zwrocie.
Zwróć WYŁĄCZNIE poprawny JSON:
{
  "name": "Krótka, konkretna nazwa przedmiotu (np. Marynarka czarna dwurzędowa / Wazon ceramiczny beżowy)",
  "category": "odzież | obuwie | dodatki | rekwizyt | wnętrza | inne",
  "color": "główny kolor po polsku (np. czarny, beżowy, granatowy, złoty)",
  "size": "rozmiar jeśli widać metkę na zdjęciu, inaczej pusty string",
  "ean": "kod kreskowy/EAN jeśli wyraźnie widać cyfry na metce, inaczej pusty string",
  "tags": ["5 do 8 konkretnych słów kluczowych: materiał, krój, detale, marka jeśli widać"],
  "ai_description": "Jedno konkretne, uporządkowane zdanie opisujące cechy szczególne (materiał, guziki, wzór, kształt, marka) pomocne przy szukaniu wizualnym."
}`;

      const { parsed, model } = await callGemini({
        apiKey,
        preferredModel: env.GEMINI_MODEL,
        parts: [{ text: prompt }, imagePart]
      });
      return jsonResp(200, { ok: true, model, data: parsed });
    }

    if (action === "find_item") {
      const compact = (Array.isArray(candidates) ? candidates : []).slice(0, 180);
      const prompt = `Jesteś asystentem zwrotów na planie filmowym.
Użytkownik zrobił zdjęcie fizycznego przedmiotu (ubrania lub rekwizytu) i chce znaleźć, która pozycja z poniższej listy zakupów w projekcie odpowiada temu przedmiotowi (żeby szybko otworzyć szczegóły, folder i właściwy paragon).

Oto lista przedmiotów zapisanych w projekcie (JSON):
${JSON.stringify(compact)}

Przeanalizuj dokładnie zdjęcie (typ rzeczy, kolor, fason, materiał, markę/metkę jeśli widać) i dopasuj maksymalnie 4 najbardziej pasujące pozycje z listy (posortowane od najwyższego dopasowania).
Jeśli nic nie pasuje sensownie, zwróć pustą tablicę matches.

Zwróć WYŁĄCZNIE poprawny JSON:
{
  "detected_summary": "Co widzisz na zdjęciu (krótko po polsku, 1 zdanie)",
  "matches": [
    {
      "item_id": "dokładne id z listy",
      "confidence": 85,
      "reason": "Krótkie wyjaśnienie po polsku dlaczego pasuje (np. czarna marynarka, folder ZARA)"
    }
  ]
}`;

      const { parsed, model } = await callGemini({
        apiKey,
        preferredModel: env.GEMINI_MODEL,
        parts: [{ text: prompt }, imagePart]
      });
      return jsonResp(200, { ok: true, model, data: parsed });
    }

    return jsonResp(400, { error: `Nieznana akcja: ${action}` });
  } catch (err) {
    return jsonResp(500, { error: err.message || "Błąd połączenia z AI." });
  }
}
