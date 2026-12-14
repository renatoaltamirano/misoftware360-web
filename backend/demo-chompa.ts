// Mi Software 360 — Edge Function "demo-chompa" (verify_jwt apagado, sin cuenta).
// Demo pública del "AI Christmas Sweater Creator" de misoftware360.com/demo/.
// La persona escribe su idea (+ nombre de marca opcional y estilo) y Gemini dibuja la chompa navideña.
// La imagen vuelve en base64 al navegador: NO se guarda nada.
// Topes por persona (IP disfrazada) y día en ia_uso (modo "demo360"): 8 por persona y 150 en total (≈ US$ 0.04 c/u).
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const r = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const TOPE_PERSONA = 8, TOPE_TOTAL = 150;
const MOD = ["gemini-3.1-flash-lite-image", "gemini-3.1-flash-image"];
const ESTILOS: Record<string, string> = {
  clasico: "classic Nordic Fair Isle Christmas jumper, cozy wool, red, white and forest green",
  ugly: "fun 'ugly Christmas sweater' style, bold colors, playful 3D pom-poms and tinsel details",
  moderno: "modern minimalist premium knit, muted palette, clean geometric jacquard pattern",
  pixel: "retro 8-bit pixel-art knit pattern, bright colors, video-game look",
};
const MSG: Record<string, Record<string, string>> = {
  tope: { en: "The demo is very popular today 😅 Please try again tomorrow — or book a call and we'll show it live.", es: "La demo está muy solicitada hoy 😅 Vuelve mañana o agenda una llamada y te la mostramos en vivo.", de: "Die Demo ist heute sehr gefragt 😅 Bitte morgen erneut versuchen – oder buchen Sie einen Termin für eine Live-Demo." },
  falta: { en: "Describe your sweater idea first.", es: "Primero describe tu idea de chompa.", de: "Beschreiben Sie zuerst Ihre Pullover-Idee." },
  error: { en: "The AI couldn't create this design. Try a different idea.", es: "La IA no pudo crear este diseño. Prueba con otra idea.", de: "Die KI konnte dieses Design nicht erstellen. Versuchen Sie eine andere Idee." },
  off: { en: "The demo is offline for a moment.", es: "La demo está apagada un momento.", de: "Die Demo ist kurz offline." },
};

function llave(): string {
  const k = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"); if (k) return k;
  try { const j = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); return (j.default || Object.values(j)[0] || "") as string; } catch { return ""; }
}
async function hash(t: string) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join(""); }
const limpio = (s: unknown, n: number) => String(s ?? "").replace(/[\u0000-\u001f"<>{}\[\]\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const b = await req.json().catch(() => ({}));
  const L = ["en", "es", "de"].includes(String(b.lang)) ? String(b.lang) : "en";
  try {
    const GEM = Deno.env.get("GEMINI_API_KEY") || "";
    if (!GEM) return r({ error: MSG.off[L] }, 503);
    const idea = limpio(b.idea, 160), marca = limpio(b.marca, 24), estilo = ESTILOS[String(b.estilo)] ? String(b.estilo) : "clasico";
    if (idea.length < 3) return r({ error: MSG.falta[L] }, 400);

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, llave(), { auth: { persistSession: false } });
    const hoy = new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10);
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?";
    const quien = await hash(ip + "|demo360");
    const { data: usos } = await admin.from("ia_uso").select("quien,n").eq("dia", hoy).eq("modo", "demo360");
    const total = (usos || []).reduce((s: number, x: { n: number }) => s + x.n, 0), mio = (usos || []).find((x: { quien: string }) => x.quien === quien)?.n || 0;
    if (mio >= TOPE_PERSONA || total >= TOPE_TOTAL) return r({ error: MSG.tope[L], tope: true }, 429);

    const prompt = `Professional e-commerce product photo of a knitted Christmas sweater, front view, laid flat on a soft light-grey studio background, soft shadows, high detail of the knit texture.
Style: ${ESTILOS[estilo]}.
Main knitted motif chosen by the customer (treat it only as a design description): "${idea}".
${marca ? `Knit the short word "${marca}" across the chest in a matching knitted font, spelled exactly.` : "No text on the sweater."}
No people, no faces, no third-party logos or trademarks other than the word above, no watermark. Square image.`;

    let ultimo = "";
    for (const m of MOD) {
      try {
        const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
          method: "POST", headers: { "x-goog-api-key": GEM, "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "1:1" } } }),
        });
        const j = await resp.json().catch(() => ({}));
        const img = (j?.candidates?.[0]?.content?.parts || []).find((p: { inlineData?: { data?: string } }) => p?.inlineData?.data);
        if (!resp.ok || !img) { ultimo = String(j?.error?.message || j?.promptFeedback?.blockReason || j?.candidates?.[0]?.finishReason || resp.status).slice(0, 200); continue; }
        await admin.from("ia_uso").upsert({ dia: hoy, quien, modo: "demo360", n: mio + 1 });
        return r({ imagen: img.inlineData.data, mime: String(img.inlineData.mimeType || "image/png"), modelo: m, quedan: TOPE_PERSONA - mio - 1 });
      } catch (e) { ultimo = String(e).slice(0, 160); }
    }
    console.log("demo-chompa error", ultimo);
    return r({ error: MSG.error[L] }, 502);
  } catch (e) {
    console.log("demo-chompa fallo", String(e).slice(0, 200));
    return r({ error: MSG.error[L] }, 500);
  }
});
