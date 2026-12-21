// Le avisa a Lili (WhatsApp gratis con CallMeBot + mail de respaldo con Brevo) que hay una mascota nueva para aprobar.
// No publica nada. Solo avisa si la publicación existe y es de los últimos 20 minutos.
// Variables en Netlify (todas opcionales; el aviso que esté configurado, sale):
//   CALLMEBOT_PHONE, CALLMEBOT_APIKEY   → WhatsApp (gratis)
//   BREVO_API_KEY, BREVO_SENDER_EMAIL, AVISO_EMAIL → mail de respaldo
const SUPABASE_URL = "https://qbihkpseaxctkzsybzgn.supabase.co";
const SUPABASE_KEY = "sb_publishable_vI40ZnrcMQYV3uUhP4mCeA_mKaXmU0H";
const SITE = "https://mascotasperdidasmisiones.netlify.app";
const env = (k) => (typeof Netlify !== "undefined" ? Netlify.env.get(k) : (globalThis.process && process.env[k]));
const avisados = new Set();
const limpio = (s, n) => String(s || "").replace(/[\r\n<>]/g, " ").slice(0, n);

export default async (request) => {
  if (request.method !== "POST") return new Response("Método no permitido", { status: 405 });
  let b; try { b = await request.json(); } catch { return new Response("Datos inválidos", { status: 400 }); }
  const id = String(b.post_id || "");
  if (!/^[0-9a-f-]{36}$/i.test(id) || avisados.has(id)) return new Response(JSON.stringify({ ok: true, omitido: true }), { status: 200 });

  const r = await fetch(`${SUPABASE_URL}/rest/v1/publicaciones?id=eq.${id}&select=id,type,pet_name,species,zona,barrio,created_at`, { headers: { apikey: SUPABASE_KEY, authorization: `Bearer ${SUPABASE_KEY}` } });
  const p = (await r.json().catch(() => []))[0];
  if (!p) return new Response("No existe", { status: 404 });
  if (Date.now() - new Date(p.created_at).getTime() > 20 * 60 * 1000) return new Response("Muy vieja", { status: 410 });
  avisados.add(id);

  const que = p.type === "lost" ? "perdida" : p.type === "found" ? "encontrada" : "vista";
  const nombre = limpio(p.pet_name || p.species || "mascota", 40), donde = limpio(p.barrio || p.zona || "Misiones", 40);
  const texto = `🐾 Mascota ${que} nueva: ${nombre} (${donde}).\nAprobala para publicarla en Facebook e Instagram:\n${SITE}/?admin=redes`;

  const hechos = [];
  const tel = env("CALLMEBOT_PHONE"), key = env("CALLMEBOT_APIKEY");
  if (tel && key) {
    try { const w = await fetch(`https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(tel)}&text=${encodeURIComponent(texto)}&apikey=${encodeURIComponent(key)}`); hechos.push("whatsapp:" + w.status); } catch { hechos.push("whatsapp:error"); }
  }
  const brevo = env("BREVO_API_KEY"), de = env("BREVO_SENDER_EMAIL"), para = env("AVISO_EMAIL");
  if (brevo && de && para) {
    try {
      const m = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": brevo, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ sender: { name: "Mascotas Perdidas Misiones", email: de }, to: [{ email: para }], subject: `🐾 Para aprobar: ${nombre} (${donde})`, textContent: texto }) });
      hechos.push("mail:" + m.status);
    } catch { hechos.push("mail:error"); }
  }
  return new Response(JSON.stringify({ ok: true, avisos: hechos }), { status: 200, headers: { "content-type": "application/json" } });
};

export const config = { path: "/api/avisar-redes" };
