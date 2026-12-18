// Solo per recuperare i mazzi creati con il vecchio sistema a codice.
// Il sito non usa più il database: i mazzi nuovi vivono nel link e sul dispositivo.
// Quando il database Upstash viene rimosso, questa API risponde 503 e il sito lo segnala.

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // niente 0/O, 1/I/L
const CODE_LEN = 8;

function redisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

async function redis(cmd) {
  const cfg = redisConfig();
  if (!cfg) throw Object.assign(new Error("Database non configurato"), { status: 503 });
  const r = await fetch(cfg.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.error) throw new Error(data.error || `Redis HTTP ${r.status}`);
  return data.result;
}

function normalizeCode(raw) {
  const c = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (c.length !== CODE_LEN) return null;
  for (const ch of c) if (!ALPHABET.includes(ch)) return null;
  return c;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") {
      const code = normalizeCode(req.query.code);
      if (!code) return res.status(404).json({ error: "Mazzo non trovato" });
      const raw = await redis(["GET", `deck:${code}`]);
      if (!raw) return res.status(404).json({ error: "Mazzo non trovato" });
      return res.status(200).json({ code, ...JSON.parse(raw) });
    }

    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Metodo non consentito" });
  } catch (e) {
    return res.status(e.status || 500).json({ error: e.message || "Errore del server" });
  }
}
