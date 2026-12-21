// Publica UNA mascota aprobada por Lili en la PÁGINA de Facebook y en Instagram.
// Nunca publica en grupos, nunca crea anuncios pagos. Solo acepta el pedido de la cuenta admin.
// Variables en Netlify → Environment variables:
//   META_TOKEN (token de la página, lo pega Lili), FB_PAGE_ID, IG_USER_ID
//   y para probar sin publicar nada real: DRY_RUN=1
const SUPABASE_URL = "https://qbihkpseaxctkzsybzgn.supabase.co";
const SUPABASE_KEY = "sb_publishable_vI40ZnrcMQYV3uUhP4mCeA_mKaXmU0H";
const ADMIN_EMAILS = ["lili.kos28@gmail.com"];
const GRAPH = "https://graph.facebook.com/v21.0";
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
const sinTelefonos = (t) => String(t || "").replace(/(\+?\d[\d\s().-]{6,}\d)/g, "").replace(/[ \t]+\n/g, "\n").trim();
const env = (k) => (typeof Netlify !== "undefined" ? Netlify.env.get(k) : (globalThis.process && process.env[k]));

async function graph(path, params, token) {
  const body = new URLSearchParams({ ...params, access_token: token });
  const r = await fetch(`${GRAPH}/${path}`, { method: "POST", body });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error((j.error && j.error.message) || `Error ${r.status}`);
  return j;
}

export default async (request) => {
  if (request.method !== "POST") return json({ error: "Método no permitido" }, 405);
  const bearer = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!bearer) return json({ error: "Sin sesión" }, 401);
  const u = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_KEY, authorization: `Bearer ${bearer}` } });
  if (!u.ok) return json({ error: "Sesión inválida" }, 401);
  const usuario = await u.json();
  if (!usuario || !ADMIN_EMAILS.includes(usuario.email)) return json({ error: "Solo la administradora" }, 403);

  let b; try { b = await request.json(); } catch { return json({ error: "Datos inválidos" }, 400); }
  const id = String(b.id || "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ error: "Id inválido" }, 400);

  // La fila de la cola (con la sesión de Lili) es la fuente de verdad: textos y afiche aprobados.
  const sb = (path, init = {}) => fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...init, headers: { apikey: SUPABASE_KEY, authorization: `Bearer ${bearer}`, "content-type": "application/json", ...(init.headers || {}) } });
  const rr = await sb(`cola_redes?id=eq.${id}&select=*`);
  const fila = (await rr.json().catch(() => []))[0];
  if (!fila) return json({ error: "No está en la cola" }, 404);
  if (fila.estado !== "pendiente") return json({ error: `Ya está ${fila.estado}` }, 409);
  if (!fila.afiche_url || !/^https:\/\/qbihkpseaxctkzsybzgn\.supabase\.co\/storage\//.test(fila.afiche_url)) return json({ error: "Falta el afiche" }, 400);

  const textoFb = sinTelefonos(fila.texto_fb), textoIg = sinTelefonos(fila.texto_ig);
  const marcar = (cambios) => sb(`cola_redes?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ ...cambios, updated_at: new Date().toISOString() }) });

  if (env("DRY_RUN")) {
    await marcar({ estado: "publicada", detalle: "PRUEBA: no se publicó nada real" });
    return json({ ok: true, prueba: true, facebook: { destino: "página", foto: fila.afiche_url, texto: textoFb }, instagram: { foto: fila.afiche_url, texto: textoIg } });
  }

  const token = env("META_TOKEN"), pageId = env("FB_PAGE_ID"), igId = env("IG_USER_ID");
  if (!token || !pageId || !igId) return json({ error: "Faltan las claves de Meta en Netlify" }, 503);

  // Si ya salió en una red en un intento anterior, no se repite (evita duplicados).
  const res = { fb: fila.fb_post_id || null, ig: fila.ig_media_id || null, errores: [] };
  if (!res.fb) {
    try {
      // Con el token del usuario del sistema, Facebook pide el token de la PÁGINA para publicar.
      const pr = await fetch(`${GRAPH}/${pageId}?fields=access_token&access_token=${encodeURIComponent(token)}`);
      const pj = await pr.json().catch(() => ({}));
      if (!pj.access_token) throw new Error((pj.error && pj.error.message) || "No se pudo obtener el acceso de la página");
      const r = await graph(`${pageId}/photos`, { url: fila.afiche_url, caption: textoFb, published: "true" }, pj.access_token); res.fb = r.post_id || r.id;
    } catch (e) { res.errores.push("Facebook: " + e.message); }
  }
  if (!res.ig) {
    try {
      const c = await graph(`${igId}/media`, { image_url: fila.afiche_url, caption: textoIg }, token);
      const p = await graph(`${igId}/media_publish`, { creation_id: c.id }, token); res.ig = p.id;
    } catch (e) { res.errores.push("Instagram: " + e.message); }
  }

  const ok = res.fb && res.ig;
  await marcar({ estado: ok ? "publicada" : "error", fb_post_id: res.fb, ig_media_id: res.ig, detalle: res.errores.join(" | ") || null });
  return json({ ok: !!ok, facebook: res.fb, instagram: res.ig, errores: res.errores }, ok ? 200 : 502);
};

export const config = { path: "/api/publicar-redes" };
