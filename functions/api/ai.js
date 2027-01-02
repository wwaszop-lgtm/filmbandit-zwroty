// Cloudflare Pages Function: /api/ai
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const DEPRECATED_MODELS = new Set(["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"]);

function jsonRes(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS }
  });
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet({ env }) {
  const configuredModel = String(env.GEMINI_MODEL || "").trim();
  const activeModel = (!configuredModel || DEPRECATED_MODELS.has(configuredModel)) ? DEFAULT_MODEL : configuredModel;
  return jsonRes({ configured: Boolean(env.GEMINI_API_KEY), model: activeModel });
}

async function callGeminiModel(model, apiKey, parts) {
  const endpoint =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    encodeURIComponent(model) +
    ":generateContent?key=" +
    encodeURIComponent(apiKey);

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json"
      }
    })
  });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, json };
}

export async function onRequestPost({ request, env }) {
  try {
    const apiKey = env.GEMINI_API_KEY;
    const expectedPin = String(env.AI_PIN || "1916").trim();

    if (!apiKey) {
      return jsonRes({ error: "Brak zmiennej GEMINI_API_KEY w Cloudflare Pages." }, 500);
    }

    const body = await request.json().catch(() => ({}));
    const pin = String(body.pin || "").trim();

    if (!pin || pin !== expectedPin) {
      return jsonRes({ error: "Niepoprawny PIN." }, 401);
    }

    const action = body.action;
    if (action === "verify_pin") {
      return jsonRes({ ok: true });
    }

    let model = String(env.GEMINI_MODEL || "").trim();
    if (!model || DEPRECATED_MODELS.has(model)) {
      model = DEFAULT_MODEL;
    }

    let prompt = "";
    const parts = [];

    if (action === "scan_receipt") {
      const defDays = Number(body.defaultReturnDays || 30);
      prompt =
        "Jesteś asystentem produkcji filmowej. Odczytaj polską fakturę VAT lub paragon ze zdjęcia i zwróć WYŁĄCZNIE poprawny obiekt JSON bez żadnego markdownu ani komentarza. " +
        "Struktura JSON: {" +
        '"store_name": "nazwa sklepu/sprzedawcy",' +
        '"purchase_date": "YYYY-MM-DD",' +
        '"document_type": "faktura" lub "paragon",' +
        '"document_number": "numer faktury/paragonu lub pusty string",' +
        '"payment_method": "gotowka" lub "przelew" lub "karta" lub "blik",' +
        '"total_amount": liczba (brutto w PLN),' +
        '"suggested_return_days": liczba (domyślnie ' + defDays + ', jeśli na kwicie widać inny termin zwrotu wpisz go),' +
        '"items": [{"name": "czytelna polska nazwa produktu", "price": liczba jednostkowa brutto, "quantity": liczba całkowita, "size": "rozmiar lub pusty", "category": "odzież|obuwie|dodatki|rekwizyt|wnętrza|inne", "color": "kolor lub pusty", "ean": "kod lub pusty"}]' +
        "}.";
    } else if (action === "tag_item") {
      const folderHint = body.folderName ? ` Folder/sklep: ${body.folderName}.` : "";
      const batchHint = body.batchHint ? ` Dodatkowa wskazówka: ${body.batchHint}.` : "";
      prompt =
        "Jesteś asystentem działu kostiumów i rekwizytów na planie filmowym. Opisz przedmiot ze zdjęcia po polsku i zwróć WYŁĄCZNIE poprawny JSON bez markdownu." +
        folderHint +
        batchHint +
        ' Struktura: {"name": "krótka konkretna nazwa po polsku", "category": "odzież|obuwie|dodatki|rekwizyt|wnętrza|inne", "color": "główny kolor", "size": "rozmiar jeśli widać na metce lub pusty", "ean": "kod kreskowy jeśli widać lub pusty", "tags": ["tag1","tag2","tag3"], "ai_description": "krótki opis cech szczególnych, materiału, fasonu"}.';
    } else if (action === "find_item") {
      const candidates = Array.isArray(body.candidates) ? body.candidates.slice(0, 120) : [];
      prompt =
        "Porównaj przedmiot widoczny na zdjęciu z listą pozycji z projektu filmowego i znajdź najbardziej pasujące pozycje (max 5). Zwróć WYŁĄCZNIE JSON bez markdownu: " +
        '{"detected_summary": "co widać na zdjęciu po polsku", "matches": [{"item_id": "dokładne id z listy", "confidence": liczba 0-100, "reason": "krótkie uzasadnienie po polsku"}]}. ' +
        "Lista kandydatów: " +
        JSON.stringify(candidates);
    } else {
      return jsonRes({ error: "Nieznana akcja AI: " + action }, 400);
    }

    parts.push({ text: prompt });
    if (body.imageBase64) {
      parts.push({
        inline_data: {
          mime_type: "image/jpeg",
          data: body.imageBase64
        }
      });
    }

    let result = await callGeminiModel(model, apiKey, parts);
    if (!result.ok && model !== DEFAULT_MODEL) {
      result = await callGeminiModel(DEFAULT_MODEL, apiKey, parts);
    }

    if (!result.ok) {
      const msg = result.json?.error?.message || `Błąd Gemini API (${result.status})`;
      return jsonRes({ error: msg }, 502);
    }

    const rawText = result.json?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = { raw: rawText };
    }

    return jsonRes({ ok: true, data: parsed });
  } catch (err) {
    return jsonRes({ error: err?.message || "Błąd wewnętrzny funkcji AI" }, 500);
  }
}