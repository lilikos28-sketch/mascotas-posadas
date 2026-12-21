import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  PawPrint, MapPin, Search, Plus, Bell, User, Share2, Phone, Shield, ShieldCheck,
  Home, Check, X, Camera, ChevronLeft, ChevronRight, Sparkles, Trash2, EyeOff,
  PartyPopper, Copy, Store, Stethoscope, Settings2, Flag, Info, Navigation, Crosshair,
  Clock, Ruler, Ban, Loader2, Send, MapPinned, ListChecks, AlertTriangle, LogOut,
  LogIn, Pencil, Wallet, Cloud, CloudOff, Mail, KeyRound, CircleUserRound, QrCode, BookOpen, HelpCircle, Syringe, CalendarDays, Download, RotateCw, ZoomIn, Star, BarChart3, ExternalLink, Heart
} from "lucide-react";

/* =========================================================================
   MASCOTAS POSADAS — Etapa 3 (MVP multiusuario, costo $0)
   La app funciona en dos modos:
     • NUBE  → si completás SUPABASE_URL + SUPABASE_ANON_KEY (multiusuario real)
     • LOCAL → si no, guarda en este dispositivo (para probar la interfaz)
   Etiquetas:  🟢 FUNCIONAL · 🟡 PARCIAL · 🔴 PENDIENTE/REQUIERE PAGO
   ========================================================================= */

/* ============================ CONFIG (editar acá) ======================== */
const SUPABASE_URL = "https://qbihkpseaxctkzsybzgn.supabase.co";        // ← pegá tu Project URL (Supabase → Settings → API)
const SUPABASE_ANON_KEY = "sb_publishable_vI40ZnrcMQYV3uUhP4mCeA_mKaXmU0H";   // ← pegá tu anon public key
const ADMIN_EMAILS = ["lili.kos28@gmail.com"];
const FACEBOOK_URL = "https://www.facebook.com/mascotasperdidasmisiones";
const INSTAGRAM_URL = "https://www.instagram.com/macotasperdidasmisiones/";
const ALIAS_APOYO = "celu.fin";
const IgIcon = ({size=16,color="currentColor"})=>(<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill={color} stroke="none"/></svg>);
const FbIcon = ({size=16,color="currentColor"})=>(<svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true"><path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v1.8H7.6v3.2h2.8V22h3.5v-10.3h2.8l.4-3.2H14z"/></svg>); // ← tu email para ser admin en la nube
// Dirección del sitio: se toma de donde está abierta la página (sirve con cualquier nombre en Netlify)
const SITE_URL = (typeof window!=="undefined"&&window.location&&window.location.origin) || "https://mascotasperdidasmisiones.netlify.app";
const SITE_HOST = SITE_URL.replace(/^https?:\/\//,"");
const CLOUD = !!(SUPABASE_URL && SUPABASE_ANON_KEY);

/* -------------------------------- Tokens --------------------------------- */
const C = {
  bg: "#F1F5F3", surface: "#FFFFFF", ink: "#12211C", muted: "#5F726B", line: "#E1E9E5",
  brand: "#0E7C6B", brandDeep: "#0A5A4E", brandSoft: "#E4F1ED",
  lost: "#E23B3B", found: "#159A5A", seen: "#E19A0C", reunited: "#B5387C",
};
const TYPE = {
  lost:  { label: "Perdida",    dot: C.lost,  soft: "#FBE7E7", ico: "🔴" },
  found: { label: "Encontrada", dot: C.found, soft: "#E3F4EA", ico: "🟢" },
  seen:  { label: "Vista",      dot: C.seen,  soft: "#FBF0DA", ico: "🟡" },
};
const STATUS = {
  lost:      { label: "Perdida",             color: C.lost },
  searching: { label: "En búsqueda",         color: C.seen },
  found:     { label: "Encontrada",          color: C.found },
  reunited:  { label: "Reunida con familia", color: C.reunited },
};
const REPORT_REASONS = ["Publicación falsa", "Información incorrecta", "Spam", "Estafa", "Contenido inapropiado", "Otro"];
const POSADAS_CENTER = [-27.3671, -55.8961];
const MISIONES_CENTER = [-26.8, -54.7]; // centro aproximado de la provincia
const MISIONES_ZOOM = 8; // muestra toda la provincia

/* ------------------------------ Barrios ---------------------------------- */
// Localidades de toda la provincia de Misiones (con coordenadas y código postal)
const ZONAS = {
  "Posadas":[-27.3621,-55.8981,"3300"],
  "Garupá":[-27.4667,-55.8167,"3304"],
  "Candelaria":[-27.4560,-55.7440,"3313"],
  "Santa Ana":[-27.3720,-55.5790,"3312"],
  "Oberá":[-27.4871,-55.1199,"3360"],
  "Eldorado":[-26.4009,-54.6156,"3380"],
  "Puerto Iguazú":[-25.5972,-54.5786,"3370"],
  "Apóstoles":[-27.9130,-55.7570,"3350"],
  "Leandro N. Alem":[-27.6010,-55.3260,"3315"],
  "San Vicente":[-26.9970,-54.4880,"3364"],
  "Puerto Rico":[-26.7940,-55.0270,"3334"],
  "Montecarlo":[-26.5670,-54.7590,"3384"],
  "Jardín América":[-27.0430,-55.2280,"3332"],
  "Aristóbulo del Valle":[-27.0950,-54.8990,"3363"],
  "San Pedro":[-26.6220,-54.1080,"3352"],
  "Wanda":[-25.9700,-54.5670,"3376"],
  "Puerto Esperanza":[-26.0190,-54.6120,"3378"],
  "Campo Grande":[-27.2130,-54.9750,"3319"],
  "Dos de Mayo":[-27.0270,-54.6790,"3364"],
  "Cerro Azul":[-27.6360,-55.4970,"3314"],
  "San Javier":[-27.8720,-55.1330,"3357"],
  "Concepción de la Sierra":[-27.9820,-55.5220,"3354"],
  "Bernardo de Irigoyen":[-26.2560,-53.6470,"3372"],
  "Comandante Andresito":[-25.6000,-53.9500,"3374"],
  "25 de Mayo":[-27.3720,-54.7420,"3367"],
  "Alba Posse":[-27.5450,-54.8180,"3365"],
  "Otra localidad":[-27.3621,-55.8981,""],
};
const ZONA_LIST = Object.keys(ZONAS);
const zonaCP = (nombre)=>{ const z=ZONAS[nombre]; return z&&z[2]?z[2]:""; };
const fmtLegajo = (p)=> p&&p.legajo ? "#"+String(p.legajo).padStart(4,"0") : "";
const ubicTxt = (p)=>{ if(!p)return "Misiones"; const z=p.zona||"Posadas"; const b=(z==="Posadas"&&p.barrio)?`${p.barrio}, `:""; return `${b}${z}`; };

// Barrios de Posadas (se ofrecen solo cuando la zona elegida es Posadas)
const BARRIOS = {
  "Centro":[-27.3621,-55.8981],"Bajada Vieja":[-27.3585,-55.8930],"Villa Sarita":[-27.3705,-55.9075],
  "Villa Urquiza":[-27.3760,-55.8925],"Villa Blosset":[-27.3820,-55.9010],"Villa Cabello":[-27.3925,-55.9330],
  "Miguel Lanús":[-27.3800,-55.9450],"Itaembé Miní":[-27.4050,-55.9600],"Itaembé Guazú":[-27.4250,-55.9250],
  "San Isidro":[-27.3730,-55.8760],"Chacra 32-33":[-27.3980,-55.8850],"El Palomar":[-27.3880,-55.9080],
  "Los Paraísos":[-27.4010,-55.9150],"Fátima":[-27.4090,-55.8950],"Nemesio Parma":[-27.4200,-56.0200],
  "Villa Lanús":[-27.3690,-55.9180],"San Lorenzo":[-27.3950,-55.8550],"Villa Poujade":[-27.4150,-55.9050],
};
const BARRIO_LIST = Object.keys(BARRIOS);
// Compat: para el mapa y estadísticas, todas las zonas conocidas
const LUGARES_COORD = { ...BARRIOS };
Object.entries(ZONAS).forEach(([k,v])=>{ LUGARES_COORD[k]=[v[0],v[1]]; });
const coordDe = (nombre)=> LUGARES_COORD[nombre] || ZONAS["Posadas"].slice(0,2);
const BOUNDS = { minLat:-27.435, maxLat:-27.350, minLng:-55.970, maxLng:-55.848 };
const project = (lat,lng)=>({ x:((lng-BOUNDS.minLng)/(BOUNDS.maxLng-BOUNDS.minLng))*1000, y:((BOUNDS.maxLat-lat)/(BOUNDS.maxLat-BOUNDS.minLat))*700 });
const unproject = (px,py)=>({ lng:BOUNDS.minLng+(px/1000)*(BOUNDS.maxLng-BOUNDS.minLng), lat:BOUNDS.maxLat-(py/700)*(BOUNDS.maxLat-BOUNDS.minLat) });

/* ------------------------------ Utilidades ------------------------------- */
const digits = (s)=>(s||"").replace(/\D/g,"");
// Compartir una publicación (link + texto según estado) por WhatsApp o Facebook
const linkPost = (p)=>`${SITE_URL}/${p&&p.id&&!p.demo?`?post=${p.id}`:""}`;
const fraseCompartir = (p)=> p.type==="lost" ? "Si viste a esta mascota, ayudanos a encontrarla" : p.type==="found" ? "¿Es tuya esta mascota? Ayudala a volver a casa" : "Si sabés de quién es esta mascota, avisanos";
const textoPost = (p)=>{ const est=p.type==="lost"?"🔴 PERDIDA":p.type==="found"?"🟢 ENCONTRADA":"🟡 VISTA"; const frase=fraseCompartir(p); const ubic=(p.zona==="Posadas"&&p.barrio)?`${p.barrio}, ${p.zona}`:(p.zona||"Misiones"); return `${est}: ${p.petName||p.species} en ${ubic}. ${frase} 🐾 ${linkPost(p)}`; };
const compartirPost = (p,net)=>{ registrarEvento("compartir",{post_id:p&&!p.demo?p.id:null,barrio:p&&p.barrio}); const text=textoPost(p); const link=linkPost(p); if(net==="wa")window.open(`https://wa.me/?text=${encodeURIComponent(text)}`,"_blank"); else if(net==="fb")window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`,"_blank"); else if(net==="native"){ if(navigator.share)navigator.share({title:"Mascotas Perdidas Misiones",text,url:link}).catch(()=>{}); else if(navigator.clipboard){navigator.clipboard.writeText(text);} } };
const telLocal = (s)=>{ let d=digits(s); if(d.startsWith("549"))d=d.slice(3); else if(d.startsWith("54"))d=d.slice(2); if(d.startsWith("0"))d=d.slice(1); return d; };
const tituloPost = (p)=>{ if(p&&p.petName) return p.petName; const e=((p&&p.species)||"mascota").toString(); return e.charAt(0).toUpperCase()+e.slice(1)+" sin nombre"; };
const fechaAR = (s)=>{ const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s||""); return m?`${m[3]}/${m[2]}/${m[1]}`:(s||"—"); };
const parecido = (n)=>n>=75?"Muy parecida":n>=50?"Parecida":"Algo parecida";
const telValido = (s)=>{ const t=(s||"").toString().trim(); return /^[\d\s()+\-.]+$/.test(t) && telLocal(t).length===10; };
const waNum = (s)=>{ const d=telLocal(s); return d.length===10 ? "549"+d : digits(s); };
const maskPhone = (s)=>{const d=telLocal(s);return d?`${d.slice(0,4)} ••• ${d.slice(-2)}`:"—";};
const sinTildes = (s)=>(s||"").toString().normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const clean = (s,max=400)=>(s||"").toString().replace(/[\u0000-\u001F\u007F]/g,"").trim().slice(0,max);
// Igual que clean pero respeta los saltos de línea (para textos largos: blog, descripciones, mensajes)
const cleanText = (s,max=400)=>(s||"").toString().replace(/\r\n?/g,"\n").replace(/\t/g," ").replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g,"").replace(/\n{3,}/g,"\n\n").trim().slice(0,max);
// Para textos viejos que perdieron los saltos: separa en párrafos cuando un punto va pegado a la oración siguiente
const parrafos = (t)=>(t||"").replace(/([.!?…])(?=[A-ZÁÉÍÓÚÑ¡¿])/g,"$1\n\n");
function haversine(a,b){const R=6371,r=(d)=>d*Math.PI/180;const dLat=r(b[0]-a[0]),dLng=r(b[1]-a[1]);const s=Math.sin(dLat/2)**2+Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(dLng/2)**2;return R*2*Math.atan2(Math.sqrt(s),Math.sqrt(1-s));}
function timeAgo(iso){const d=(Date.now()-new Date(iso).getTime())/1000;if(d<3600)return `hace ${Math.max(1,Math.floor(d/60))} min`;if(d<86400)return `hace ${Math.floor(d/3600)} h`;return `hace ${Math.floor(d/86400)} d`;}
const publicJitter = (lat,lng,id)=>{const n=typeof id==="number"?id:String(id).length*7;return [lat+Math.sin(n*12.9)*0.0016, lng+Math.cos(n*7.3)*0.0016];};
const jit = (p)=>{const [lat,lng]=publicJitter(p.lat,p.lng,p.id);return {lat,lng};};

/* --------------- Fotos: validación + compresión (🟢) --------------------- */
function validateImage(file){ if(!file)return "No se seleccionó archivo.";if(!file.type.startsWith("image/"))return "El archivo debe ser una imagen.";if(file.size>12*1024*1024)return "La imagen supera 12 MB.";return null; }
function compressImage(file,maxDim=1280,quality=0.72){
  return new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{let {width,height}=img;if(width>height&&width>maxDim){height=Math.round(height*maxDim/width);width=maxDim;}else if(height>maxDim){width=Math.round(width*maxDim/height);height=maxDim;}
      const cv=document.createElement("canvas");cv.width=width;cv.height=height;cv.getContext("2d").drawImage(img,0,0,width,height);URL.revokeObjectURL(url);resolve(cv.toDataURL("image/jpeg",quality));};
    img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("No se pudo leer la imagen."));};img.src=url;});
}
/* --------------- Fotos: hasta 3 por publicación + encuadre ------------- */
const MAX_FOTOS=3;
const FOTO_W=1080, FOTO_H=810; // todas las fotos se guardan en 4:3, ya encuadradas
const fotosDe=(p)=>{ if(!p)return []; const a=Array.isArray(p.photos)?p.photos.filter(Boolean):[]; if(a.length)return a.slice(0,MAX_FOTOS); return p.photo?[p.photo]:[]; };
const subirFotos=(c,fotos)=>Promise.all((fotos||[]).map(f=>(f&&f.startsWith("data:"))?uploadPhoto(c,f):f));
// Si la columna "fotos" todavía no existe en Supabase, se guarda igual (solo la principal)
const sinFotos=(row)=>{ const { fotos, fb_url, huella, ...r }=row; return r; };
const esErrorFotos=(e)=>!!e&&/fotos|fb_url|huella/i.test(`${e.message||""} ${e.details||""} ${e.hint||""}`);
/* Publicaciones traídas de Facebook: el contacto es por el posteo original */
const esLinkFb=(u)=>/^https?:\/\/([a-z0-9-]+\.)?(facebook\.com|fb\.com|fb\.me|fb\.watch)\/\S+$/i.test((u||"").trim());
/* ---------------- Medición de uso (gratis): Google Analytics + tabla "eventos" ----------------
   Cuenta visitas y acciones (sin datos personales). La administradora no se cuenta a sí misma. */
const GA_URL = "https://analytics.google.com/analytics/web/#/p550705043/reports/intelligenthome";
const EVENTOS = { visita:"Visitas a la página", ver_publicacion:"Publicaciones vistas", contacto_whatsapp:"Contactos por WhatsApp", contacto_facebook:"Contactos por Facebook", compartir:"Veces compartido", publicar:"Publicaciones nuevas", registrar_mascota:"Mascotas registradas" };
function registrarEvento(tipo, extra={}){
  try{
    if(typeof window==="undefined"||window.__mpEsAdmin)return;
    if(window.gtag)window.gtag("event",tipo,{ ...(extra.post_id?{post_id:String(extra.post_id)}:{}), ...(extra.barrio?{barrio:extra.barrio}:{}) });
    if(!CLOUD)return;
    getClient().then(c=>{ if(c)c.from("eventos").insert({ tipo, post_id:extra.post_id?String(extra.post_id).slice(0,40):null, barrio:extra.barrio?String(extra.barrio).slice(0,60):null }).then(()=>{},()=>{}); }).catch(()=>{});
  }catch{}
}

/* ===================== Backend: NUBE (Supabase) o LOCAL ==================== */
const KEYS = { posts:"mp:posts:v4", reports:"mp:reports:v4", session:"mp:session:v4", lugares:"mp:lugares:v1", mensajes:"mp:mensajes:v1", mascotas:"mp:mascotas:v1", avist:"mp:avist:v1", blog:"mp:blog:v1" };
const hasStore = ()=>typeof window!=="undefined"&&window.storage;
const Local = {
  async get(k,f){ if(!hasStore())return f; try{const r=await window.storage.get(k);return r?JSON.parse(r.value):f;}catch{return f;} },
  async set(k,v){ if(!hasStore())return; try{await window.storage.set(k,JSON.stringify(v));}catch{} },
};
let _client=null, _clientP=null;
// La librería de Supabase viaja con la app (mismo servidor) y empieza a bajar apenas abre la página
const _sbModulo = CLOUD ? import("@supabase/supabase-js").catch(()=>null) : null;
async function getClient(){
  if(!CLOUD)return null; if(_client)return _client;
  if(!_clientP)_clientP=(async()=>{ const m=await _sbModulo; _client=(m&&m.createClient)?m.createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null; return _client; })();
  return _clientP;
}
// Copia local de las últimas publicaciones: la segunda vez que alguien entra, aparecen al instante
const CACHE_POSTS="mp_cache_posts_v1";
const leerCachePosts=()=>{ try{ const a=JSON.parse(window.localStorage.getItem(CACHE_POSTS)||"[]"); return Array.isArray(a)?a:[]; }catch{ return []; } };
const COLS_LISTA="id,legajo,owner_id,type,status,pet_name,species,sex,age_approx,color,features,date,time,place,zona,barrio,cp,description,photo,fb_url,fotos,contact_name,phone,whatsapp,reward,lat,lng,precise_location,recovered_at,created_at,approved,reported,city,mascota_codigo";
const guardarCachePosts=(lista)=>{ try{ const liviana=lista.slice(0,40).map(({huella,...r})=>r).map(r=>({...r,photos:(r.photos||[]).filter(f=>typeof f==="string"&&f.startsWith("http")),photo:(typeof r.photo==="string"&&r.photo.startsWith("http"))?r.photo:null})); window.localStorage.setItem(CACHE_POSTS,JSON.stringify(liviana)); }catch{} };
/* Mapeo fila <-> objeto de la app */
const toRow = (p)=>({ owner_id:p.owner_id??null, type:p.type, status:p.status, pet_name:p.petName, species:p.species, sex:p.sex, age_approx:p.ageApprox, color:p.color, features:p.features, date:p.date, time:p.time, place:p.place, zona:p.zona, barrio:p.barrio, cp:p.cp, description:p.description, photo:p.photo, fb_url:esLinkFb(p.fbUrl)?p.fbUrl.trim():null, huella:p.huella, fotos:(p.photos&&p.photos.length)?p.photos.slice(0,MAX_FOTOS):(p.photo?[p.photo]:null), contact_name:p.contactName, phone:p.phone, whatsapp:p.whatsapp, reward:p.reward, lat:p.lat, lng:p.lng, precise_location:p.preciseLocation, recovered_at:p.recoveredAt, approved:p.approved, reported:p.reported, city:p.city, mascota_codigo:p.mascotaCodigo });
const fromRow = (r)=>({ id:r.id, legajo:r.legajo, owner_id:r.owner_id, type:r.type, status:r.status, petName:r.pet_name, species:r.species, sex:r.sex, ageApprox:r.age_approx, color:r.color, features:r.features, date:r.date, time:r.time, place:r.place, zona:r.zona, barrio:r.barrio, cp:r.cp, description:r.description, photo:r.photo, fbUrl:r.fb_url||"", huella:r.huella||null, photos:(Array.isArray(r.fotos)&&r.fotos.length)?r.fotos:(r.photo?[r.photo]:[]), contactName:r.contact_name, phone:r.phone, whatsapp:r.whatsapp, reward:r.reward, lat:r.lat, lng:r.lng, preciseLocation:r.precise_location, recoveredAt:r.recovered_at, createdAt:r.created_at, approved:r.approved, reported:r.reported, city:r.city, mascotaCodigo:r.mascota_codigo, demo:false, emoji:EMO[r.species]||"🐾" });
/* Miniaturas: cada foto subida tiene una copia chica (_t.jpg) para las listas; la grande se usa solo en la ficha */
const thumbUrl=(u)=>(typeof u==="string"&&/\/storage\/v1\/object\/public\/fotos\/pub\/[^?#]+\.jpg$/i.test(u)&&!/_t\.jpg$/i.test(u))?u.replace(/\.jpg$/i,"_t.jpg"):u;
async function hacerMiniatura(blob,ancho=360){
  const bmp=await createImageBitmap(blob); const k=Math.min(1,ancho/bmp.width); const w=Math.max(1,Math.round(bmp.width*k)),h=Math.max(1,Math.round(bmp.height*k));
  const cv=document.createElement("canvas"); cv.width=w; cv.height=h; cv.getContext("2d").drawImage(bmp,0,0,w,h); if(bmp.close)bmp.close();
  return await new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(new Error("sin miniatura")),"image/jpeg",0.72));
}
async function subirMiniatura(client,blob,name){ try{ const t=await hacerMiniatura(blob); const { error }=await client.storage.from("fotos").upload(name.replace(/\.jpg$/i,"_t.jpg"),t,{contentType:"image/jpeg"}); return !error||/exist|duplicate/i.test(error.message||""); }catch{ return false; } }
async function uploadPhoto(client, dataUrl){
  try{ const blob=await(await fetch(dataUrl)).blob(); const name=`pub/${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`;
    const { error }=await client.storage.from("fotos").upload(name,blob,{contentType:"image/jpeg"}); if(error)throw error;
    const { data }=client.storage.from("fotos").getPublicUrl(name); await subirMiniatura(client,blob,name); return data.publicUrl;
  }catch{ return dataUrl; } // respaldo: guarda el dataURL en la columna
}
const mapUser = (u)=>u?({ id:u.id, email:u.email, name:(u.user_metadata&&u.user_metadata.name)||(u.email||"").split("@")[0] }):null;
const Auth = {
  async current(){ if(CLOUD){const c=await getClient();if(!c)return null;const {data}=await c.auth.getUser();return mapUser(data&&data.user);} return await Local.get(KEYS.session,null); },
  async signUp(email,password,name){ if(CLOUD){const c=await getClient();const {data,error}=await c.auth.signUp({email,password,options:{data:{name}}});if(error)throw error;return mapUser(data.user);} const u={id:"local-"+email,email,name:name||email.split("@")[0]};await Local.set(KEYS.session,u);return u; },
  async signIn(email,password){ if(CLOUD){const c=await getClient();const {data,error}=await c.auth.signInWithPassword({email,password});if(error)throw error;return mapUser(data.user);} const u={id:"local-"+email,email,name:email.split("@")[0]};await Local.set(KEYS.session,u);return u; },
  async signOut(){ if(CLOUD){const c=await getClient();await c.auth.signOut();} else {await Local.set(KEYS.session,null);} },
  async reset(email){ if(CLOUD){const c=await getClient();await c.auth.resetPasswordForEmail(email,{redirectTo:typeof window!=="undefined"?window.location.origin:undefined});} },
  async updateName(name){ if(CLOUD){const c=await getClient();await c.auth.updateUser({data:{name}});return await this.current();} const u=await Local.get(KEYS.session,null);if(u){u.name=name;await Local.set(KEYS.session,u);}return u; },
  async google(){ if(CLOUD){const c=await getClient();await c.auth.signInWithOAuth({provider:"google",options:{redirectTo:typeof window!=="undefined"?window.location.origin:undefined}});} },
};
const isAdmin = (user)=> CLOUD ? !!(user&&ADMIN_EMAILS.includes(user.email)) : true;

/* --------------------- Motor de coincidencia (interfaz) ------------------ */
/* ===== Comparación por foto (v2): "huella visual" del animal =====
   v2: se detecta al animal en la foto (recorte), se calcula su huella con el modelo grande y gratuito de Google
   (MediaPipe) y se promedia con la imagen espejada. Se guarda como "v2|<números>".
   Las huellas viejas (v1: modelo chico sobre la foto completa) se siguen leyendo, pero NO se mezclan con las v2:
   el panel admin las recalcula. Los visitantes solo comparan números: no descargan nada pesado. */
const huellaPack=(v)=>{ let s=""; for(let i=0;i<v.length;i++){ const q=Math.max(-127,Math.min(127,Math.round(v[i]*127))); s+=String.fromCharCode(q&255); } return btoa(s); };
const _huellaCache=new Map();
const huellaVec=(str)=>{ if(!str||typeof str!=="string")return null; if(_huellaCache.has(str))return _huellaCache.get(str); let v=null; try{ const v2=str.startsWith("v2|"); const partes=v2?str.slice(3).split("|"):[str]; const t=atob(partes[0]); v=new Float32Array(t.length); for(let i=0;i<t.length;i++){ let c=t.charCodeAt(i); if(c>127)c-=256; v[i]=c/127; } v.ver=v2?2:1; v.busy=partes[1]==="f"; }catch{ v=null; } _huellaCache.set(str,v); return v; };
const huellaEsV2=(str)=>typeof str==="string"&&str.startsWith("v2|");
const huellaSim=(a,b)=>{ if(!a||!b||a.length!==b.length||a.ver!==b.ver)return null; let d=0,na=0,nb=0; for(let i=0;i<a.length;i++){ d+=a[i]*b[i]; na+=a[i]*a[i]; nb+=b[i]*b[i]; } return d/Math.sqrt((na*nb)||1); };
/* Calibrado con las 86 publicaciones reales (dic 2026): entre mascotas DISTINTAS de la misma especie la similitud v2
   queda casi siempre por debajo de 0.33 (p95) y 0.45 (p99); las mismas mascotas cargadas dos veces dieron 0.48 a 0.79. */
const HUELLA_UMBRAL={ 1:[0.55,0.9], 2:[0.30,0.70] };
const huellaPuntaje=(sim,ver=2)=>{ if(sim==null)return null; const [mn,mx]=HUELLA_UMBRAL[ver]||HUELLA_UMBRAL[2]; return Math.max(0,Math.min(100,Math.round((sim-mn)/(mx-mn)*100))); };
let _emb=null,_det=null,_modelos=null;
async function cargarModelos(){
  if(_emb)return _emb;
  if(!_modelos)_modelos=(async()=>{
    const base="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
    const M=await import(/* @vite-ignore */ base+"/vision_bundle.mjs");
    const fs=await M.FilesetResolver.forVisionTasks(base+"/wasm");
    const embP=M.ImageEmbedder.createFromOptions(fs,{ baseOptions:{ modelAssetPath:"https://storage.googleapis.com/mediapipe-models/image_embedder/mobilenet_v3_large/float32/1/mobilenet_v3_large.tflite", delegate:"CPU" }, runningMode:"IMAGE", l2Normalize:true });
    // Detector de animales: si no carga, se usa la foto completa
    const detP=M.ObjectDetector.createFromOptions(fs,{ baseOptions:{ modelAssetPath:"https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite", delegate:"CPU" }, scoreThreshold:0.2, maxResults:6, runningMode:"IMAGE", categoryAllowlist:["dog","cat","bird","horse","sheep","cow","teddy bear"] }).catch(()=>null);
    _emb=await embP; _det=await detP; return _emb;
  })().catch(e=>{ _modelos=null; throw e; });
  return _modelos;
}
const cargarEmbedder=cargarModelos;
const _lienzo=(src,sx,sy,sw,sh,max=320,flip=false)=>{ const k=Math.min(1,max/Math.max(sw,sh)); const c=document.createElement("canvas"); c.width=Math.max(8,Math.round(sw*k)); c.height=Math.max(8,Math.round(sh*k)); const x=c.getContext("2d"); if(flip){ x.translate(c.width,0); x.scale(-1,1); } x.drawImage(src,sx,sy,sw,sh,0,0,c.width,c.height); return c; };
const _vecDe=(emb,c)=>{ const r=emb.embed(c); const v=r&&r.embeddings&&r.embeddings[0]&&r.embeddings[0].floatEmbedding; if(!v||!v.length)throw new Error("sin embedding"); return Array.from(v); };
async function calcularHuella(src){
  const emb=await cargarModelos();
  const img=await new Promise((res,rej)=>{ const im=new Image(); im.crossOrigin="anonymous"; im.onload=()=>res(im); im.onerror=()=>rej(new Error("img")); im.src=src; });
  const full=_lienzo(img,0,0,img.naturalWidth,img.naturalHeight,480);
  let crop=full;
  if(_det){ try{ const ds=(_det.detect(full).detections)||[]; let best=null,bs=0; for(const t of ds){ const b=t.boundingBox; const s=t.categories[0].score*Math.sqrt(b.width*b.height); if(s>bs){ bs=s; best=b; } }
    if(best&&best.width>40&&best.height>40){ const px=best.width*0.08,py=best.height*0.08; const x0=Math.max(0,best.originX-px),y0=Math.max(0,best.originY-py); const x1=Math.min(full.width,best.originX+best.width+px),y1=Math.min(full.height,best.originY+best.height+py); crop=_lienzo(full,x0,y0,x1-x0,y1-y0,320); } }catch{} }
  const a=_vecDe(emb,crop), b=_vecDe(emb,_lienzo(crop,0,0,crop.width,crop.height,320,true));
  const s=a.map((x,i)=>x+b[i]); const n=Math.sqrt(s.reduce((p,q)=>p+q*q,0))||1;
  // Foto "cargada" (flyer, texto, collage): mucho borde. Se marca para pedirle más parecido y evitar falsas coincidencias.
  let busy=false; try{ const c=document.createElement("canvas"); c.width=64; c.height=64; const g=c.getContext("2d"); g.drawImage(full,0,0,64,64); const px=g.getImageData(0,0,64,64).data; let e=0; for(let y=0;y<63;y++)for(let x=0;x<63;x++){ const i=(y*64+x)*4; e+=Math.abs(px[i]-px[i+4]); } busy=e/4000>=30; }catch{}
  return "v2|"+huellaPack(s.map(x=>x/n))+(busy?"|f":"");
}
const huellaSegura=async(src,ms=25000)=>{ try{ if(!src)return null; return await Promise.race([calcularHuella(src),new Promise((_,rej)=>setTimeout(()=>rej(new Error("tiempo")),ms))]); }catch{ return null; } };
// Con datos móviles lentos o ahorro de datos, la huella no se calcula al publicar: la completa el panel admin
const redLiviana=()=>{ try{ const c=navigator.connection; return !!(c&&(c.saveData||/(^|-)(2g|3g)$/.test(c.effectiveType||""))); }catch{ return false; } };
const huellaPublicar=async(src,user)=>((redLiviana()&&!isAdmin(user))?null:await huellaSegura(src));
const _diasEntre=(a,b)=>{ const ta=Date.parse(a),tb=Date.parse(b); return (isNaN(ta)||isNaN(tb))?null:(tb-ta)/86400000; };
const MatchEngine = {
  visionHook:null,
  // Datos escritos: solo cuenta lo que está cargado en AMBAS publicaciones (lo que falta no penaliza)
  attributeScore(a,b){ let s=0,m=0; const add=(w,ok)=>{ m+=w; if(ok)s+=w; };
    const ac=(a.color||"").toLowerCase(),bc=(b.color||"").toLowerCase();
    if(ac&&bc)add(45,ac.split(/\s|,|\/|y/).some(t=>t.length>2&&bc.includes(t)));
    if(a.sex&&b.sex)add(20,a.sex===b.sex);
    const fa=(a.features||"").toLowerCase(),fb=(b.features||"").toLowerCase();
    if(fa&&fb)add(35,fa.split(/\W+/).some(t=>t.length>3&&fb.includes(t)));
    return m?Math.round(s/m*100):null; },
  // Zona: distancia real si hay mapa; si no, el barrio
  geoScore(a,b){ if(a.lat&&a.lng&&b.lat&&b.lng){ const d=haversine([a.lat,a.lng],[b.lat,b.lng]); return {score:Math.min(100,Math.max(0,Math.round(100*(1-(d-1)/24)))),km:d}; }
    if(a.barrio&&b.barrio)return {score:a.barrio===b.barrio?85:25,km:null}; return {score:null,km:null}; },
  // Tiempo: una encontrada/vista aparece después (o el mismo día) de que se perdió
  timeScore(lost,other){ const d=_diasEntre(lost.date||lost.createdAt,other.date||other.createdAt); if(d==null)return null;
    if(d<-2)return 20; if(d<=7)return 100; if(d<=30)return Math.round(100-(d-7)/23*60); return 25; },
  // Una perdida se compara con encontradas/avistadas, y al revés. La foto es lo que más pesa; zona y tiempo ordenan.
  rank(target,cands,soloFuertes=false){ const tv=huellaVec(target.huella); const opp=target.type==="lost"?["found","seen"]:["lost"];
    return cands.filter(p=>opp.includes(p.type)&&p.id!==target.id&&p.status!=="reunited"&&(!p.species||!target.species||p.species===target.species))
    .map(p=>{ const attr=this.attributeScore(target,p); const g=this.geoScore(target,p); const lost=target.type==="lost"?target:p; const other=target.type==="lost"?p:target; const tm=this.timeScore(lost,other);
      const pv=tv?huellaVec(p.huella):null; const sim=(tv&&pv)?huellaSim(tv,pv):null; const vs=huellaPuntaje(sim,tv&&tv.ver);
      const part=[]; if(vs!=null)part.push([0.60,vs]); if(g.score!=null)part.push([vs!=null?0.20:0.35,g.score]); if(attr!=null)part.push([vs!=null?0.12:0.45,attr]); if(tm!=null)part.push([vs!=null?0.08:0.20,tm]);
      const w=part.reduce((a,x)=>a+x[0],0); let score=w?Math.round(part.reduce((a,x)=>a+x[0]*x[1],0)/w):0; if(vs==null)score=Math.min(score,70); // sin foto comparable nunca es "muy parecida"
      return {post:p,score,visualScore:vs,sim,busy:!!((tv&&tv.busy)||(pv&&pv.busy)),distanceKm:g.km,ago:p.createdAt}; })
    .filter(m=>m.visualScore!=null?(m.visualScore>=30&&m.score>=(soloFuertes?60:45)&&(!m.busy||m.sim>=0.6)):(!soloFuertes&&m.score>=55)).sort((a,b)=>b.score-a.score).slice(0,4); },
};

/* ----------------------------- Datos DEMO -------------------------------- */
const EMO = { perro:"🐕", gato:"🐈", otro:"🐾" };
function mk(id,type,o){const base=BARRIOS[o.barrio]||POSADAS_CENTER;const lat=base[0]+Math.sin(id*9.7)*0.0022,lng=base[1]+Math.cos(id*5.1)*0.0022;
  return { id:"demo-"+id, type, city:"posadas", status:type==="found"?"found":type==="lost"?"lost":"searching", petName:o.name||"", species:o.sp, sex:o.sex, ageApprox:o.age||"", color:o.color, features:o.feat||"", date:o.date, time:o.time||"", place:o.place||"", barrio:o.barrio, description:o.desc||"", photo:null, emoji:EMO[o.sp]||"🐾", contactName:o.who, phone:o.phone, whatsapp:o.phone, reward:o.reward||"", lat, lng, preciseLocation:false, recoveredAt:null, createdAt:new Date(Date.now()-(id%10)*5.4e6).toISOString(), approved:true, reported:false, demo:true, owner_id:null }; }
function seedPosts(){
  const L=[mk(1,"lost",{name:"Rocco",sp:"perro",sex:"Macho",age:"3 años",color:"Marrón y blanco",feat:"Collar rojo, orejas caídas",date:"2026-08-07",time:"18:30",place:"Plaza San Martín",barrio:"Centro",desc:"Se asustó y salió corriendo.",who:"Lucía",phone:"5493764111001",reward:"Recompensa"}),
    mk(2,"lost",{name:"Mia",sp:"gato",sex:"Hembra",age:"2 años",color:"Atigrada gris",feat:"Tímida, ojos verdes",date:"2026-08-06",time:"21:00",place:"Tucumán 1200",barrio:"Villa Sarita",desc:"Salió por una ventana.",who:"Diego",phone:"5493764111002"}),
    mk(3,"lost",{name:"Thor",sp:"perro",sex:"Macho",age:"5 años",color:"Negro",feat:"Grande, cicatriz en pata",date:"2026-08-05",time:"07:15",place:"Av. Uruguay",barrio:"Villa Cabello",desc:"Responde a su nombre.",who:"Marta",phone:"5493764111003"}),
    mk(4,"lost",{name:"Luna",sp:"perro",sex:"Hembra",age:"1 año",color:"Blanca",feat:"Caniche, pañuelo celeste",date:"2026-08-08",time:"12:00",place:"Feria Miguel Lanús",barrio:"Miguel Lanús",desc:"Muy mansa.",who:"Sofía",phone:"5493764111004",reward:"Recompensa"}),
    mk(5,"lost",{name:"Simón",sp:"gato",sex:"Macho",age:"4 años",color:"Naranja",feat:"Cola larga",date:"2026-08-04",time:"20:30",place:"Itaembé Miní B",barrio:"Itaembé Miní",desc:"Escapó en mudanza.",who:"Ramón",phone:"5493764111005"}),
    mk(6,"lost",{name:"Kira",sp:"perro",sex:"Hembra",age:"6 años",color:"Marrón",feat:"Ovejero, cadera",date:"2026-08-03",time:"16:40",place:"Cerca del río",barrio:"Bajada Vieja",desc:"Necesita medicación.",who:"Pablo",phone:"5493764111006"}),
    mk(7,"lost",{name:"Pelusa",sp:"gato",sex:"Hembra",age:"3 años",color:"Blanca y negra",feat:"Manchas tipo vaca",date:"2026-08-07",time:"22:10",place:"San Isidro 2",barrio:"San Isidro",desc:"Asustadiza.",who:"Elena",phone:"5493764111007"}),
    mk(8,"lost",{name:"Toby",sp:"perro",sex:"Macho",age:"2 años",color:"Beige",feat:"Cachorro, collar azul",date:"2026-08-08",time:"09:20",place:"Chacra 32",barrio:"Chacra 32-33",desc:"Juguetón.",who:"Nadia",phone:"5493764111008",reward:"Recompensa"}),
    mk(9,"lost",{name:"Frida",sp:"perro",sex:"Hembra",age:"7 años",color:"Negra y marrón",feat:"Dóberman mayor",date:"2026-08-02",time:"19:00",place:"El Palomar",barrio:"El Palomar",desc:"Sorda de un oído.",who:"Andrés",phone:"5493764111009"}),
    mk(10,"lost",{name:"Nino",sp:"otro",sex:"Macho",age:"1 año",color:"Verde",feat:"Loro hablador",date:"2026-08-06",time:"08:00",place:"Fátima mz 5",barrio:"Fátima",desc:"Dice 'hola'.",who:"Carla",phone:"5493764111010"})];
  const F=[mk(11,"found",{sp:"perro",sex:"Macho",color:"Marrón y blanco",feat:"Collar rojo gastado",date:"2026-08-08",time:"10:00",place:"Terminal",barrio:"Villa Urquiza",desc:"Apareció solo.",who:"Refugio Patitas",phone:"5493764222001"}),
    mk(12,"found",{sp:"gato",sex:"Hembra",color:"Atigrada gris",feat:"Ojos verdes",date:"2026-08-07",time:"08:30",place:"Patio",barrio:"Villa Sarita",desc:"La cuidamos.",who:"Vicky",phone:"5493764222002"}),
    mk(13,"found",{sp:"perro",sex:"Hembra",color:"Blanca",feat:"Caniche, pañuelo",date:"2026-08-08",time:"13:20",place:"Almacén",barrio:"Miguel Lanús",desc:"Mansa.",who:"Don José",phone:"5493764222003"}),
    mk(14,"found",{sp:"perro",sex:"Macho",color:"Negro",feat:"Cicatriz en pata",date:"2026-08-06",time:"17:00",place:"Cancha",barrio:"Villa Cabello",desc:"Responde a silbidos.",who:"Club Barrial",phone:"5493764222004"}),
    mk(15,"found",{sp:"gato",sex:"Macho",color:"Naranja",feat:"Cola larga",date:"2026-08-05",time:"12:00",place:"Galpón",barrio:"Itaembé Miní",desc:"Baja de noche.",who:"Sole",phone:"5493764222005"}),
    mk(16,"found",{sp:"perro",sex:"Macho",color:"Beige",feat:"Collar azul",date:"2026-08-08",time:"11:15",place:"Escuela",barrio:"Chacra 32-33",desc:"Chiquito.",who:"Maestra Ana",phone:"5493764222006"}),
    mk(17,"found",{sp:"perro",sex:"Hembra",color:"Marrón claro",feat:"Orejas paradas",date:"2026-08-04",time:"15:30",place:"Parque",barrio:"Los Paraísos",desc:"Con hambre.",who:"Marcos",phone:"5493764222007"}),
    mk(18,"found",{sp:"gato",sex:"Hembra",color:"Blanca y negra",feat:"Manchas grandes",date:"2026-08-07",time:"20:00",place:"Bajo un auto",barrio:"San Isidro",desc:"Sana.",who:"Flor",phone:"5493764222008"}),
    mk(19,"found",{sp:"perro",sex:"Macho",color:"Atigrado",feat:"Robusto",date:"2026-08-03",time:"09:45",place:"Ruta",barrio:"Nemesio Parma",desc:"Buen carácter.",who:"Vet. San Roque",phone:"5493764222009"}),
    mk(20,"found",{sp:"perro",sex:"Hembra",color:"Negra y marrón",feat:"Mayor, tranquila",date:"2026-08-02",time:"18:20",place:"Plazita",barrio:"El Palomar",desc:"Camina despacio.",who:"Vecinos",phone:"5493764222010"})];
  const S=[mk(21,"seen",{sp:"perro",sex:"Macho",color:"Marrón",feat:"Correa colgando",date:"2026-08-08",time:"07:40",place:"Av. Quaranta",barrio:"Villa Blosset",desc:"No lo pude agarrar.",who:"Anónimo",phone:"5493764333001"}),
    mk(22,"seen",{sp:"gato",sex:"Macho",color:"Naranja",feat:"Sin collar",date:"2026-08-07",time:"19:10",place:"Techo",barrio:"Itaembé Miní",desc:"Maúlla fuerte.",who:"Vecina",phone:"5493764333002"}),
    mk(23,"seen",{sp:"perro",sex:"Hembra",color:"Blanca",feat:"Chiquita",date:"2026-08-08",time:"12:30",place:"Feria",barrio:"Miguel Lanús",desc:"Escondida.",who:"Puesto 14",phone:"5493764333003"}),
    mk(24,"seen",{sp:"perro",sex:"Macho",color:"Negro",feat:"Grande",date:"2026-08-06",time:"06:50",place:"Arroyo",barrio:"Villa Cabello",desc:"Tomaba agua.",who:"Runner",phone:"5493764333004"}),
    mk(25,"seen",{sp:"otro",sex:"",color:"Verde",feat:"Loro en árbol",date:"2026-08-06",time:"09:30",place:"Vereda",barrio:"Fátima",desc:"Repetía palabras.",who:"Vecino",phone:"5493764333005"}),
    mk(26,"seen",{sp:"perro",sex:"Hembra",color:"Beige",feat:"Cachorra",date:"2026-08-08",time:"10:10",place:"Kiosco",barrio:"Chacra 32-33",desc:"Jugando.",who:"Kiosquero",phone:"5493764333006"}),
    mk(27,"seen",{sp:"gato",sex:"Hembra",color:"Gris",feat:"Atigrada",date:"2026-08-07",time:"21:30",place:"Patio",barrio:"Villa Sarita",desc:"Buscaba comida.",who:"Anónimo",phone:"5493764333007"}),
    mk(28,"seen",{sp:"perro",sex:"Macho",color:"Marrón y blanco",feat:"Collar rojo",date:"2026-08-08",time:"08:15",place:"Parada",barrio:"Villa Urquiza",desc:"En la parada.",who:"Chofer",phone:"5493764333008"}),
    mk(29,"seen",{sp:"perro",sex:"Hembra",color:"Negra y marrón",feat:"Mansa",date:"2026-08-05",time:"17:00",place:"Esquina",barrio:"El Palomar",desc:"A la sombra.",who:"Vecina",phone:"5493764333009"}),
    mk(30,"seen",{sp:"perro",sex:"Macho",color:"Beige",feat:"Collar azul",date:"2026-08-08",time:"14:00",place:"Escuela",barrio:"Chacra 32-33",desc:"Seguía a los chicos.",who:"Portero",phone:"5493764333010"})];
  return [...L,...F,...S];
}
const DEMO_POSTS = seedPosts();
const VETS = [
  { name:"Veterinaria San Roque", kind:"Veterinaria", barrio:"Centro", phone:"5493764555001", hours:"Lun a Sáb 8–20", emerg:true },
  { name:"Clínica Animal Misiones", kind:"Veterinaria 24h", barrio:"Villa Sarita", phone:"5493764555002", hours:"24 horas", emerg:true },
  { name:"Refugio Patitas Posadas", kind:"Refugio", barrio:"Villa Urquiza", phone:"5493764555003", hours:"Todos los días 9–18", emerg:false },
  { name:"Protectora Huellas del Paraná", kind:"Protectora", barrio:"Miguel Lanús", phone:"5493764555004", hours:"Sáb y Dom 10–16", emerg:false },
  { name:"Pet Center Cabello", kind:"Pet shop + Vet", barrio:"Villa Cabello", phone:"5493764555005", hours:"Lun a Sáb 9–19", emerg:false },
];

/* ============================ Leaflet (runtime) ========================= */
function useLeaflet(){
  const [status,setStatus]=useState(typeof window!=="undefined"&&window.L?"ready":"loading");
  useEffect(()=>{
    if(typeof window==="undefined")return; if(window.L){setStatus("ready");return;}
    if(!document.getElementById("leaflet-css")){const css=document.createElement("link");css.id="leaflet-css";css.rel="stylesheet";css.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";document.head.appendChild(css);}
    let done=false;const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";s.async=true;
    s.onload=()=>{ if(!window.L){done=true;setStatus("error");return;}
      if(!document.getElementById("mc-css")){const c2=document.createElement("link");c2.id="mc-css";c2.rel="stylesheet";c2.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/MarkerCluster.min.css";document.head.appendChild(c2);}
      const mc=document.createElement("script");mc.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/leaflet.markercluster.js";mc.async=true;
      const fin=()=>{done=true;setStatus("ready");};mc.onload=fin;mc.onerror=fin;document.body.appendChild(mc); };s.onerror=()=>{done=true;setStatus("error");};document.body.appendChild(s);
    const to=setTimeout(()=>{if(!done)setStatus("error");},7000);return ()=>clearTimeout(to);
  },[]);
  return status;
}
function GeoMap({ markers=[], center=POSADAS_CENTER, zoom=13, onMarkerClick, onPick, picked, height=340, locate=false, fitToMarkers=false, cluster=false }){
  const status=useLeaflet();const elRef=useRef(),mapRef=useRef(),layerRef=useRef(),pickRef=useRef(),meRef=useRef();const [tileError,setTileError]=useState(false);const fittedRef=useRef(false);
  useEffect(()=>{ if(status!=="ready"||!elRef.current||mapRef.current)return;const L=window.L;const map=L.map(elRef.current,{zoomControl:true,scrollWheelZoom:false}).setView(center,zoom);
    const tiles=L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"});let e=0;tiles.on("tileerror",()=>{if(++e>4)setTileError(true);});tiles.addTo(map);
    layerRef.current=(cluster&&L.markerClusterGroup)?L.markerClusterGroup({showCoverageOnHover:false,maxClusterRadius:45,spiderfyOnMaxZoom:true,iconCreateFunction:(cl)=>{const n=cl.getChildCount();const d=n<10?34:n<50?40:46;return L.divIcon({className:"mp-pin",html:`<span style="display:flex;align-items:center;justify-content:center;width:${d}px;height:${d}px;border-radius:50%;background:${C.brand};color:#fff;font-weight:800;font-size:13px;border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.4)">${n}</span>`,iconSize:[d,d],iconAnchor:[d/2,d/2]});}}):L.layerGroup();layerRef.current.addTo(map);if(onPick)map.on("click",(ev)=>onPick(+ev.latlng.lat.toFixed(6),+ev.latlng.lng.toFixed(6)));mapRef.current=map;const t=setTimeout(()=>map.invalidateSize(),250);
    return ()=>{clearTimeout(t);map.remove();mapRef.current=null;}; },[status]);
  useEffect(()=>{ if(status!=="ready"||!layerRef.current)return;const L=window.L;layerRef.current.clearLayers();markers.forEach(m=>{const icon=L.divIcon({className:"mp-pin",html:`<span style="display:block;width:18px;height:18px;border-radius:50%;background:${m.color};border:2.5px solid #fff;box-shadow:0 1px 5px rgba(0,0,0,.45)"></span>`,iconSize:[18,18],iconAnchor:[9,9]});const mk=L.marker([m.lat,m.lng],{icon}).addTo(layerRef.current);if(onMarkerClick)mk.on("click",()=>onMarkerClick(m.post));});
    if(fitToMarkers&&!fittedRef.current&&markers.length>0&&mapRef.current){ fittedRef.current=true; try{ const b=L.latLngBounds(markers.map(m=>[m.lat,m.lng])); mapRef.current.fitBounds(b.pad(0.2),{maxZoom:13}); }catch(e){} } },[markers,status]);
  useEffect(()=>{ if(status!=="ready"||!mapRef.current)return;const L=window.L;if(pickRef.current){mapRef.current.removeLayer(pickRef.current);pickRef.current=null;}if(picked){const icon=L.divIcon({className:"mp-pin",html:`<span style="display:block;width:22px;height:22px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${C.brand};border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.5)"></span>`,iconSize:[22,22],iconAnchor:[11,11]});pickRef.current=L.marker([picked.lat,picked.lng],{icon}).addTo(mapRef.current);mapRef.current.setView([picked.lat,picked.lng],Math.max(mapRef.current.getZoom(),15));} },[picked,status]);
  const goToMe=()=>{ if(!navigator.geolocation)return;navigator.geolocation.getCurrentPosition((pos)=>{const {latitude,longitude}=pos.coords;if(mapRef.current){mapRef.current.setView([latitude,longitude],15);const L=window.L;if(meRef.current)mapRef.current.removeLayer(meRef.current);meRef.current=L.circleMarker([latitude,longitude],{radius:8,color:"#1f6feb",fillColor:"#1f6feb",fillOpacity:.9}).addTo(mapRef.current);}if(onPick)onPick(+latitude.toFixed(6),+longitude.toFixed(6));}); };
  if(status==="loading")return <div style={{height,background:"#DCEBE6"}} className="rounded-2xl flex items-center justify-center"><Loader2 className="animate-spin" color={C.brand} /></div>;
  if(status==="error")return (<div className="relative"><SvgMap markers={markers} onMarkerClick={onMarkerClick} onPick={onPick} picked={picked} height={height} /><div className="absolute top-2 left-2 right-2 rounded-xl px-3 py-2 text-[11px] flex items-center gap-1.5" style={{background:"#FFF7E6",color:"#7A5B14",border:"1px solid #F3E1B5"}}><Info size={13}/> Mapa esquemático (el entorno bloqueó el mapa real). En un hosting funciona con Leaflet + OpenStreetMap.</div></div>);
  return (<div className="relative rounded-2xl overflow-hidden" style={{border:`1px solid ${C.line}`,isolation:"isolate",zIndex:0}}><div ref={elRef} style={{height}}/>{tileError&&<div className="absolute top-2 left-2 right-2 z-[500] rounded-xl px-3 py-2 text-[11px] flex items-center gap-1.5" style={{background:"#FFF7E6",color:"#7A5B14",border:"1px solid #F3E1B5"}}><Info size={13}/> Mapa activo, pero el sandbox bloqueó las imágenes de OpenStreetMap. Al publicarla se ven normalmente.</div>}{locate&&<button onClick={goToMe} className="absolute bottom-3 right-3 z-[500] w-11 h-11 rounded-full flex items-center justify-center shadow-lg" style={{background:C.surface}}><Crosshair size={20} color={C.brand}/></button>}</div>);
}
function SvgMap({ markers, onMarkerClick, onPick, picked, height }){
  const ref=useRef();const click=(e)=>{if(!onPick)return;const r=ref.current.getBoundingClientRect();const px=(e.clientX-r.left)/r.width*1000,py=(e.clientY-r.top)/r.height*700;const {lat,lng}=unproject(px,py);onPick(+lat.toFixed(6),+lng.toFixed(6));};
  const pk=picked?project(picked.lat,picked.lng):null;
  return (<svg ref={ref} viewBox="0 0 1000 700" onClick={click} className="w-full rounded-2xl" style={{height,background:"#DCEBE6",cursor:onPick?"crosshair":"default",border:`1px solid ${C.line}`}}>
    <rect x="0" y="0" width="1000" height="700" fill="#DCEBE6"/><path d="M0,90 Q250,40 500,80 T1000,60 L1000,0 L0,0 Z" fill="#9FD0E8"/><text x="60" y="45" fill="#3E7DA0" fontSize="20" fontWeight="700">Río Paraná</text>
    {Object.entries(BARRIOS).map(([n,c])=>{const p=project(c[0],c[1]);return (<g key={n}><circle cx={p.x} cy={p.y} r="3" fill="#B7C9C2"/><text x={p.x+6} y={p.y+4} fill="#6E837B" fontSize="13">{n}</text></g>);})}
    {markers.map(m=>{const p=project(m.lat,m.lng);return <circle key={m.id} cx={p.x} cy={p.y} r="11" fill={m.color} stroke="#fff" strokeWidth="2.5" style={{cursor:"pointer"}} onClick={(e)=>{e.stopPropagation();onMarkerClick&&onMarkerClick(m.post);}}/>;})}
    {pk&&<circle cx={pk.x} cy={pk.y} r="13" fill={C.brand} stroke="#fff" strokeWidth="3"/>}
  </svg>);
}

/* ================================ APP =================================== */
export default function App(){
  const [cacheInicial]=useState(()=>{ try{ if(typeof window==="undefined"||window.location.search)return []; return leerCachePosts(); }catch{ return []; } });
  const [realPosts,setRealPosts]=useState(cacheInicial);
  const [demoPosts,setDemoPosts]=useState([]); // publicaciones de ejemplo desactivadas
  const [reports,setReports]=useState([]);
  const [mensajes,setMensajes]=useState([]);
  const [lugares,setLugares]=useState([]);
  const [user,setUser]=useState(null);
  useEffect(()=>{ if(typeof window!=="undefined")window.__mpEsAdmin=CLOUD&&isAdmin(user); },[user]);
  useEffect(()=>{ const t=setTimeout(()=>{ try{ if(sessionStorage.getItem("mp:visita"))return; sessionStorage.setItem("mp:visita","1"); }catch{} registrarEvento("visita"); },4000); return ()=>clearTimeout(t); },[]);
  const [conn,setConn]=useState("pending"); // cloud | local | error | pending
  const [huellasListas,setHuellasListas]=useState(false);
  const [ready,setReady]=useState(()=>cacheInicial.length>0);
  const [view,setView]=useState("home");
  const [newType,setNewType]=useState("lost");
  const [editPost,setEditPost]=useState(null);
  const [current,setCurrent]=useState(null);
  const [toast,setToast]=useState(null);
  const [celebrate,setCelebrate]=useState(false);
  const [reportFor,setReportFor]=useState(null);
  const [misMascotas,setMisMascotas]=useState([]);
  const [avistamientos,setAvistamientos]=useState([]);
  const [avisosVistos,setAvisosVistos]=useState(()=>{ try{ return JSON.parse(window.localStorage.getItem("mp_avisos_vistos")||"{}"); }catch{ return {}; } });
  const marcarAvisosVistos=(codigo)=>{ setAvisosVistos(prev=>{ const n={...prev,[codigo]:new Date().toISOString()}; try{ window.localStorage.setItem("mp_avisos_vistos",JSON.stringify(n)); }catch{} return n; }); };
  const [coincVistas,setCoincVistas]=useState(()=>{ try{ return JSON.parse(window.localStorage.getItem("mp_coinc_vistas")||"{}"); }catch{ return {}; } });
  const [blog,setBlog]=useState([]);
  const [resenas,setResenas]=useState([]);
  const [colabs,setColabs]=useState([]);
  const [qrMascota,setQrMascota]=useState(null);
  const [notaInicial,setNotaInicial]=useState(null);
  const [busquedaInicial,setBusquedaInicial]=useState("");
  const [dniMascota,setDniMascota]=useState(null);
  const [vacMascota,setVacMascota]=useState(null); // mascota cuyo calendario de vacunas se está viendo
  const [guia,setGuia]=useState(false); // mascota abierta desde un QR

  const posts = useMemo(()=>[...realPosts,...demoPosts],[realPosts,demoPosts]);
  const flash=(m)=>{setToast(m);setTimeout(()=>setToast(null),2600);};
  const [apoyo,setApoyo]=useState(false);
  const [aliasCopiado,setAliasCopiado]=useState(false);
  const copiarAlias=()=>{ try{ navigator.clipboard.writeText(ALIAS_APOYO); }catch{} setAliasCopiado(true); setTimeout(()=>setAliasCopiado(false),2200); };
  const postsRef=useRef(posts); postsRef.current=posts;
  const currentRef=useRef(current); currentRef.current=current;
  const go=(v,extra)=>{ if(extra&&extra.post)setCurrent(extra.post); if(extra&&extra.type)setNewType(extra.type); if(extra&&"edit" in extra)setEditPost(extra.edit); setView(v); if(typeof window!=="undefined"){ window.scrollTo(0,0);
    try{ const post=(extra&&extra.post)||(v==="detail"||v==="share"?currentRef.current:null); const st={v,postId:post?post.id:null}; const url=(v==="detail"&&post&&!post.demo)?`/?post=${post.id}`:"/"; window.history.pushState(st,"",url); }catch{} } };
  // ===== Pantalla de BIENVENIDA (solo la primera visita, nunca en links compartidos) =====
  const [bienvenida,setBienvenida]=useState(()=>{ try{ if(typeof window==="undefined")return false; const ps=new URLSearchParams(window.location.search); const rastreo=["fbclid","igshid","utm_source","utm_medium","utm_campaign","utm_content","utm_term","gclid","mibextid"]; for(const k of ps.keys()){ if(!rastreo.includes(k))return false; } return !window.localStorage.getItem("mp_bienvenida_vista"); }catch{ return false; } });
  // Cinta corta para quien entra directo a una ficha (links de Facebook/Instagram): se puede cerrar y no vuelve
  const [cintaVista,setCintaVista]=useState(()=>{ try{ return !!window.localStorage.getItem("mp_cinta_vista"); }catch{ return true; } });
  const cerrarCinta=()=>{ try{ window.localStorage.setItem("mp_cinta_vista","1"); }catch{} setCintaVista(true); };
  const cerrarBienvenida=(v,extra)=>{ try{ window.localStorage.setItem("mp_bienvenida_vista","1"); }catch{} setBienvenida(false); if(v)go(v,extra); };

  // Botón "atrás" del celular o del navegador: vuelve a la pantalla anterior de la app
  useEffect(()=>{ if(typeof window==="undefined")return;
    try{ if(!window.history.state)window.history.replaceState({v:"home"},"",window.location.pathname+window.location.search); }catch{}
    const onPop=(e)=>{ const st=e.state||{v:"home"}; const v=st.v||"home";
      if((v==="detail"||v==="share")&&st.postId!=null){ const p=postsRef.current.find(x=>String(x.id)===String(st.postId))||(currentRef.current&&String(currentRef.current.id)===String(st.postId)?currentRef.current:null); if(!p){ setView("home"); return; } setCurrent(p); }
      setView(v); window.scrollTo(0,0); };
    window.addEventListener("popstate",onPop); return ()=>window.removeEventListener("popstate",onPop); },[]);

  const loadReal = async ()=>{
    if(CLOUD){ try{ const c=await getClient(); if(!c){setConn("error");await loadLocal();return;}
      // La lista se pide SIN la huella (pesa mucho); las huellas llegan después, en segundo plano
      let [pub,rr]=await Promise.all([ c.from("publicaciones").select(COLS_LISTA).order("created_at",{ascending:false}), c.from("reportes").select("*").order("created_at",{ascending:false}) ]);
      let conHuella=true;
      if(pub.error){ pub=await c.from("publicaciones").select("*").order("created_at",{ascending:false}); conHuella=false; }
      if(pub.error)throw pub.error;
      const mapeadas=(pub.data||[]).map(fromRow); setRealPosts(mapeadas); guardarCachePosts(mapeadas);
      if(conHuella){ c.from("publicaciones").select("id,huella").not("huella","is",null).then(({data,error})=>{ if(!error&&data){ const m=new Map(data.map(x=>[x.id,x.huella])); setRealPosts(prev=>prev.map(x=>(!x.huella&&m.has(x.id))?{...x,huella:m.get(x.id)}:x)); setHuellasListas(true); } },()=>{}); } else setHuellasListas(true);
      setReports(((rr.data)||[]).map(r=>({id:r.id,postId:r.post_id,reason:r.reason,note:r.note,date:r.created_at,postName:r.post_name,barrio:r.barrio})));
      setConn("cloud");
      // lo demás carga en segundo plano, sin hacer esperar a nadie
      c.from("lugares").select("*").order("created_at",{ascending:false}).then(({data})=>setLugares(data||[]),()=>{});
      c.from("mensajes").select("*").order("created_at",{ascending:false}).then(({data})=>setMensajes(data||[]),()=>{});
    }catch{ setConn("error"); await loadLocal(); } }
    else { setConn("local"); await loadLocal(); }
  };
  const loadLocal = async ()=>{ setRealPosts(await Local.get(KEYS.posts,[])); setReports(await Local.get(KEYS.reports,[])); setLugares(await Local.get(KEYS.lugares,[])); setMensajes(await Local.get(KEYS.mensajes,[])); };

  useEffect(()=>{ (async()=>{ await Promise.all([ Auth.current().then(setUser).catch(()=>{}), loadReal() ]); setReady(true); loadMascotas();
    if(CLOUD){ const c=await getClient(); if(c&&c.auth&&c.auth.onAuthStateChange){ c.auth.onAuthStateChange((_e,session)=>setUser(mapUser(session&&session.user))); } }
    // ¿Se abrió desde un QR? La URL trae ?m=CODIGO
    try{ const params=new URLSearchParams(window.location.search); const code=params.get("m"); if(code){ await abrirMascotaPorCodigo(code); } }catch{}
    // ¿Se abrió el enlace de una publicación compartida? La URL trae ?post=ID
    try{ const params=new URLSearchParams(window.location.search); const pid=params.get("post"); if(pid){ await abrirPublicacionPorId(pid); } }catch{}
    try{ if(new URLSearchParams(window.location.search).get("admin")==="redes"){ window.__abrirRedes=true; setView("admin"); try{ window.history.replaceState({v:"admin"},"","/"); }catch{} } }catch{}
    try{ const params=new URLSearchParams(window.location.search); const nota=params.get("nota"); const v=params.get("v"); const buscar=params.get("buscar"); if(buscar){ setBusquedaInicial(buscar.slice(0,40)); setView("search"); try{ window.history.replaceState({v:"home"},"","/"); window.history.pushState({v:"search"},"",`/?buscar=${encodeURIComponent(buscar)}`); }catch{} return; } const dest=nota?"blog":v==="blog"?"blog":v==="registrar"?"registrar_mascota":v==="dni"?"dni_mascota":v==="historia"?"historia":v==="resenas"?"resenas":v==="colaborar"?"colaborar":v==="refugios"?"refugios":null; if(dest){ if(nota)setNotaInicial(nota); setView(dest); try{ window.history.replaceState({v:"home"},"","/"); window.history.pushState({v:dest},"",nota?`/?nota=${encodeURIComponent(nota)}`:`/?v=${v}`); }catch{} } }catch{}
  })(); },[]);

  // Al volver a la página (por ejemplo, desde WhatsApp), se buscan avisos nuevos
  useEffect(()=>{ if(typeof document==="undefined")return; const f=()=>{ if(document.visibilityState==="visible")loadMascotas(); }; document.addEventListener("visibilitychange",f); const t=setInterval(f,120000); return ()=>{ document.removeEventListener("visibilitychange",f); clearInterval(t); }; },[]);
  const loadMascotas = async ()=>{
    if(CLOUD){ try{ const c=await getClient(); if(!c)return;
      const q=(t,set)=>c.from(t).select("*").order("created_at",{ascending:false}).then(({data})=>set(data||[]),()=>{});
      await Promise.all([ q("mascotas",setMisMascotas), q("avistamientos",setAvistamientos), q("blog",setBlog), q("resenas",setResenas), q("colaboradores",setColabs) ]);
    }catch{} }
    else { setMisMascotas(await Local.get(KEYS.mascotas,[])); setAvistamientos(await Local.get(KEYS.avist,[])); setBlog(await Local.get(KEYS.blog,[])); }
  };

  const abrirMascotaPorCodigo = async (code)=>{
    if(CLOUD){ try{ const c=await getClient(); const {data}=await c.from("mascotas").select("*").eq("codigo",code).single(); if(data){ setQrMascota(data); setView("mascota_publica"); try{ window.history.replaceState({v:"home"},"","/"); window.history.pushState({v:"mascota_publica"},"",`/?m=${code}`); }catch{} return; } }catch{} }
    const locales=await Local.get(KEYS.mascotas,[]); const m=locales.find(x=>x.codigo===code); if(m){ setQrMascota(m); setView("mascota_publica"); }
  };

  const abrirPublicacionPorId = async (pid)=>{
    // Buscar primero en las publicaciones ya cargadas
    let encontrada = realPosts.find(p=>String(p.id)===String(pid));
    if(!encontrada && CLOUD){ try{ const c=await getClient(); const {data}=await c.from("publicaciones").select("*").eq("id",pid).single(); if(data)encontrada=fromRow(data); }catch{} }
    if(encontrada){ setCurrent(encontrada); setView("detail"); try{ window.history.replaceState({v:"home"},"","/"); window.history.pushState({v:"detail",postId:encontrada.id},"",`/?post=${encontrada.id}`); }catch{} }
  };

  /* ---- Auth handlers ---- */
  const onSignUp=async(email,password,name)=>{ try{ const u=await Auth.signUp(email,password,name); setUser(u); if(CLOUD&&!u)flash("Revisá tu email para confirmar la cuenta."); else go("home"); return true; }catch(e){ flash(e.message||"No se pudo registrar."); return false; } };
  const onSignIn=async(email,password)=>{ try{ const u=await Auth.signIn(email,password); setUser(u); go("home"); return true; }catch(e){ flash(e.message||"Datos incorrectos."); return false; } };
  const onSignOut=async()=>{ await Auth.signOut(); setUser(null); flash("Sesión cerrada."); };
  const onReset=async(email)=>{ await Auth.reset(email); flash(CLOUD?"Te enviamos un email para restablecer.":"En la nube se envía un email de recuperación."); };
  const onUpdateName=async(name)=>{ const u=await Auth.updateName(clean(name,40)); setUser(u); flash("Perfil actualizado."); };

  /* ---- Post handlers (nube o local) ---- */
  const routeDemo=(post)=>post&&post.demo;
  const createPost=async(p)=>{
    // Revisión automática: sin animal en la foto o foto repetida => queda en revisión
    let aprobada=true;
    if(p.photo){ const otras=realPosts.filter(x=>x.photo&&typeof x.photo==="string"&&x.photo.startsWith("http")&&(!user||x.owner_id!==user.id)); const rv=await revisarFoto(p.photo,otras); if(!rv.animal||rv.repetida){ aprobada=false; flash(rv.repetida?"Tu publicación quedó en revisión: la foto ya aparece en otra publicación. La aprobamos a la brevedad.":"Tu publicación quedó en revisión porque no detectamos un animal en la foto. La aprobamos a la brevedad."); } }
    const partial={ ...p, city:"posadas", approved:aprobada, reported:false, recoveredAt:null, status:p.type==="found"?"found":p.type==="lost"?"lost":"searching", emoji:EMO[p.species]||"🐾", owner_id:(user&&user.id)||(conn==="cloud"?null:"local"), contactName:(user&&user.name)||"Vecino/a" };
    if(conn==="cloud"){ try{ const c=await getClient(); const fotosP=fotosDe(p); const photos=await subirFotos(c,fotosP); const photo=photos[0]||null; const row=toRow({...partial,photo,photos,huella:null}); let {data,error}=await c.from("publicaciones").insert(row).select().single(); if(error&&esErrorFotos(error))({data,error}=await c.from("publicaciones").insert(sinFotos(row)).select().single()); if(error)throw error; const np=fromRow(data); setRealPosts(prev=>[np,...prev]); setCurrent(np); huellaPublicar(fotosP[0],user).then(h=>{ if(h)guardarHuella(np.id,h); }); if(aprobada)anotarEnCola(np); return np; }catch(e){ flash("No se pudo guardar en la nube."); return null; } }
    const id=Math.max(1000,...realPosts.filter(x=>typeof x.id==="number").map(x=>x.id))+1; const np={...partial,id,createdAt:new Date().toISOString()}; const next=[np,...realPosts]; setRealPosts(next); Local.set(KEYS.posts,next); setCurrent(np); if(aprobada)anotarEnCola(np); return np;
  };
  const guardarHuella=async(id,huella)=>{ try{ const c=await getClient(); const {error}=await c.from("publicaciones").update({huella}).eq("id",id); if(error)throw error; setRealPosts(prev=>prev.map(x=>x.id===id?{...x,huella}:x)); return true; }catch{ return false; } };
  const updatePost=async(id,fields)=>{
    const existing=realPosts.find(x=>x.id===id); if(!existing){flash("Solo podés editar tus publicaciones.");return null;}
    const merged={...existing,...fields};
    if(conn==="cloud"){ try{ const c=await getClient(); const fotosM=fotosDe(merged); const cambio=!(fotosM[0]&&fotosM[0]===existing.photo); const huella=cambio?null:existing.huella; const photos=await subirFotos(c,fotosM); const photo=photos[0]||null; const row=toRow({...merged,photo,photos,huella}); if(!cambio)delete row.huella; let {data,error}=await c.from("publicaciones").update(row).eq("id",id).select().single(); if(error&&esErrorFotos(error))({data,error}=await c.from("publicaciones").update(sinFotos(row)).eq("id",id).select().single()); if(error)throw error; const np=fromRow(data); setRealPosts(prev=>prev.map(x=>x.id===id?np:x)); setCurrent(np); if(cambio)huellaPublicar(fotosM[0],user).then(h=>{ if(h)guardarHuella(id,h); }); return np; }catch{ flash("No se pudo actualizar."); return null; } }
    const next=realPosts.map(x=>x.id===id?merged:x); setRealPosts(next); Local.set(KEYS.posts,next); setCurrent(merged); return merged;
  };
  const submitPost=async(payload)=>{ if(payload.__edit)return await updatePost(payload.id,payload.fields); const np=await createPost(payload); if(np)registrarEvento("publicar",{post_id:np.id,barrio:np.barrio}); return np; };
  const setStatus=async(post,status)=>{
    const recoveredAt=(status==="found"||status==="reunited")?(post.recoveredAt||new Date().toISOString()):null;
    if(routeDemo(post)){ const next=demoPosts.map(p=>p.id===post.id?{...p,status,recoveredAt}:p); setDemoPosts(next); setCurrent(next.find(p=>p.id===post.id)); }
    else if(conn==="cloud"){ try{ const c=await getClient(); const {data,error}=await c.from("publicaciones").update({status,recovered_at:recoveredAt}).eq("id",post.id).select().single(); if(error)throw error; const np=fromRow(data); setRealPosts(prev=>prev.map(p=>p.id===post.id?np:p)); setCurrent(np); }catch{ flash("No se pudo cambiar el estado."); } }
    else { const next=realPosts.map(p=>p.id===post.id?{...p,status,recoveredAt}:p); setRealPosts(next); Local.set(KEYS.posts,next); setCurrent(next.find(p=>p.id===post.id)); }
    if(status==="reunited"||status==="found"){ setCelebrate(true); setTimeout(()=>setCelebrate(false),2600); }
  };
  const removePost=async(id)=>{
    const post=posts.find(p=>p.id===id);
    if(routeDemo(post)){ setDemoPosts(demoPosts.filter(p=>p.id!==id)); flash("Publicación demo ocultada."); return; }
    if(conn==="cloud"){ try{ const c=await getClient(); await c.from("publicaciones").delete().eq("id",id); await c.from("reportes").delete().eq("post_id",String(id)); }catch{ flash("No se pudo eliminar."); return; } setRealPosts(realPosts.filter(p=>p.id!==id)); setReports(reports.filter(r=>r.postId!==id)); }
    else { const next=realPosts.filter(p=>p.id!==id); setRealPosts(next); Local.set(KEYS.posts,next); const nr=reports.filter(r=>r.postId!==id); setReports(nr); Local.set(KEYS.reports,nr); }
    flash("Publicación eliminada.");
  };
  const approve=async(id,val)=>{
    const post=posts.find(p=>p.id===id);
    if(routeDemo(post)){ setDemoPosts(demoPosts.map(p=>p.id===id?{...p,approved:val}:p)); return; }
    if(conn==="cloud"){ try{ const c=await getClient(); const {data}=await c.from("publicaciones").update({approved:val}).eq("id",id).select().single(); if(data){ setRealPosts(prev=>prev.map(p=>p.id===id?fromRow(data):p)); if(val)anotarEnCola(fromRow(data)); } }catch{ flash("No se pudo moderar."); } }
    else { const next=realPosts.map(p=>p.id===id?{...p,approved:val}:p); setRealPosts(next); Local.set(KEYS.posts,next); if(val){ const pp=next.find(p=>p.id===id); if(pp)anotarEnCola(pp); } }
  };
  const submitReport=async(post,reason,note)=>{
    try{ const ya=JSON.parse(window.localStorage.getItem("mp_reportados")||"[]"); if(ya.includes(String(post.id))){ setReportFor(null); flash("Ya reportaste esta publicación. Gracias."); return; } window.localStorage.setItem("mp_reportados",JSON.stringify([...ya,String(post.id)])); }catch{}
    const rec={ postId:post.id, reason, note:clean(note,200), postName:post.petName||post.species, barrio:post.barrio };
    if(conn==="cloud"){ try{ const c=await getClient(); const {data}=await c.from("reportes").insert({post_id:String(post.id),reason,note:rec.note,post_name:rec.postName,barrio:rec.barrio}).select().single(); if(data)setReports(prev=>[{...rec,id:data.id,date:data.created_at},...prev]); }catch{} }
    else { const full={...rec,id:Date.now(),date:new Date().toISOString()}; const nr=[full,...reports]; setReports(nr); Local.set(KEYS.reports,nr); }
    if(!routeDemo(post)){ if(conn==="cloud")getClient().then(c=>c.from("publicaciones").update({reported:true}).eq("id",post.id)); }
    setReportFor(null); flash("Gracias. El equipo revisará el reporte.");
  };
  const clearReport=async(rid)=>{ if(conn==="cloud"){try{const c=await getClient();await c.from("reportes").delete().eq("id",rid);}catch{}} const nr=reports.filter(r=>r.id!==rid); setReports(nr); if(conn!=="cloud")Local.set(KEYS.reports,nr); };

  /* ---- Mensajes de contacto (buzón privado del admin) ---- */
  const enviarMensaje=async(m)=>{
    const rec={ nombre:clean(m.nombre,60), contacto:clean(m.contacto,60), tipo:m.tipo, mensaje:cleanText(m.mensaje,m.tipo==="Historia para el blog"?3000:800) };
    if(conn==="cloud"){ try{ const c=await getClient(); const {error}=await c.from("mensajes").insert(rec); if(error)throw error; return true; }catch{ flash("No se pudo enviar. Reintentá."); return false; } }
    const full={...rec,id:Date.now(),created_at:new Date().toISOString()}; const nm=[full,...mensajes]; setMensajes(nm); Local.set(KEYS.mensajes,nm); return true;
  };
  const borrarMensaje=async(id)=>{ if(conn==="cloud"){try{const c=await getClient();await c.from("mensajes").delete().eq("id",id);}catch{}} const nm=mensajes.filter(x=>x.id!==id); setMensajes(nm); if(conn!=="cloud")Local.set(KEYS.mensajes,nm); };

  /* ---- Reseñas: la gente deja su opinión; se publica cuando la administradora la aprueba ---- */
  const enviarResena=async(r)=>{
    const rec={ nombre:clean(r.nombre,40), estrellas:Math.max(1,Math.min(5,parseInt(r.estrellas)||5)), texto:cleanText(r.texto,500), aprobada:false };
    if(conn==="cloud"){ try{ const c=await getClient(); const {error}=await c.from("resenas").insert(rec); if(error)throw error; return true; }catch{ flash("No se pudo enviar. Reintentá."); return false; } }
    return true;
  };
  /* ---- Colaboradores: la gente se anota; la administradora aprueba y asigna rol y permisos (los permisos se activan a futuro) ---- */
  const enviarColab=async(c0)=>{
    const rec={ nombre:clean(c0.nombre,60), barrio:clean(c0.barrio,60), ayudas:(c0.ayudas||[]).filter(a=>COLAB_AYUDAS.some(x=>x[0]===a)), contacto:clean(c0.contacto,80), mensaje:cleanText(c0.mensaje,500), estado:"pendiente", rol:"colaborador", permisos:[] };
    if(conn==="cloud"){ try{ const c=await getClient(); const {error}=await c.from("colaboradores").insert(rec); if(error)throw error; return true; }catch{ flash("No se pudo enviar. Reintentá."); return false; } }
    return true;
  };
  const actualizarColab=async(id,patch)=>{ if(conn==="cloud"){ try{ const c=await getClient(); const {error}=await c.from("colaboradores").update(patch).eq("id",id); if(error)throw error; }catch{ flash("No se pudo guardar."); return; } } setColabs(prev=>prev.map(x=>x.id===id?{...x,...patch}:x)); };
  const borrarColab=async(id)=>{ if(conn==="cloud"){ try{ const c=await getClient(); await c.from("colaboradores").delete().eq("id",id); }catch{} } setColabs(prev=>prev.filter(x=>x.id!==id)); };
  const moderarResena=async(id,aprobada)=>{ if(conn==="cloud"){ try{ const c=await getClient(); await c.from("resenas").update({aprobada}).eq("id",id); }catch{} } setResenas(prev=>prev.map(x=>x.id===id?{...x,aprobada}:x)); flash(aprobada?"Reseña publicada ✓":"Reseña oculta."); };
  const borrarResena=async(id)=>{ if(conn==="cloud"){ try{ const c=await getClient(); await c.from("resenas").delete().eq("id",id); }catch{} } setResenas(prev=>prev.filter(x=>x.id!==id)); };

  /* ---- Lugares (vets/refugios/negocios) administrados por vos ---- */
  const guardarLugar=async(l)=>{
    const rec={ kind:l.kind, name:clean(l.name,80), barrio:l.barrio||"", address:clean(l.address,120), phone:digits(l.phone), whatsapp:digits(l.whatsapp||l.phone), hours:clean(l.hours,60), emerg:!!l.emerg, tier:l.tier||"gratuito", approved:true };
    if(conn==="cloud"){ try{ const c=await getClient();
        if(l.id){ const {data,error}=await c.from("lugares").update(rec).eq("id",l.id).select().single(); if(error)throw error; setLugares(prev=>prev.map(x=>x.id===l.id?data:x)); }
        else { const {data,error}=await c.from("lugares").insert(rec).select().single(); if(error)throw error; setLugares(prev=>[data,...prev]); }
        flash("Guardado ✓"); return true;
      }catch{ flash("No se pudo guardar el lugar."); return false; } }
    if(l.id){ const nl=lugares.map(x=>x.id===l.id?{...x,...rec}:x); setLugares(nl); Local.set(KEYS.lugares,nl); }
    else { const full={...rec,id:Date.now(),created_at:new Date().toISOString()}; const nl=[full,...lugares]; setLugares(nl); Local.set(KEYS.lugares,nl); }
    flash("Guardado ✓"); return true;
  };
  const borrarLugar=async(id)=>{ if(conn==="cloud"){try{const c=await getClient();await c.from("lugares").delete().eq("id",id);}catch{}} const nl=lugares.filter(x=>x.id!==id); setLugares(nl); if(conn!=="cloud")Local.set(KEYS.lugares,nl); flash("Lugar eliminado."); };

  /* ---- Registro de mascotas + QR ---- */
  const genCodigo=()=>{ const s="ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let r=""; for(let i=0;i<7;i++)r+=s[Math.floor(Math.random()*s.length)]; return r; };
  const registrarMascota=async(m)=>{
    const codigo=m.codigo||genCodigo();
    const rec={ owner_id:user?user.id:null, codigo, pet_name:clean(m.petName,40), species:m.species, sex:m.sex||"", color:clean(m.color,40), features:clean(m.features,200), zona:m.zona||"", phone:digits(m.phone), whatsapp:digits(m.whatsapp||m.phone), photo:m.photo, notas:clean(m.notas,200) };
    if(conn==="cloud"){ try{ const c=await getClient(); let photo=rec.photo; if(photo&&photo.startsWith("data:"))photo=await uploadPhoto(c,photo); const guardado={...rec,photo}; const {error}=await c.from("mascotas").insert(guardado); if(error)throw error; const full={...guardado,id:Date.now(),created_at:new Date().toISOString()}; setMisMascotas(prev=>[full,...prev]); registrarEvento("registrar_mascota"); return full; }catch(e){ flash("No se pudo registrar la mascota."); return null; } }
    const full={...rec,id:Date.now(),created_at:new Date().toISOString()}; const nm=[full,...misMascotas]; setMisMascotas(nm); Local.set(KEYS.mascotas,nm); return full;
  };
  const borrarMascota=async(id)=>{ if(conn==="cloud"){try{const c=await getClient();await c.from("mascotas").delete().eq("id",id);}catch{}} const nm=misMascotas.filter(x=>x.id!==id); setMisMascotas(nm); if(conn!=="cloud")Local.set(KEYS.mascotas,nm); };

  // Guarda el calendario de vacunas dentro de la ficha de la mascota (columna jsonb "vacunas" en Supabase)
  const guardarVacunas=async(m,lista)=>{
    if(conn==="cloud"){ try{ const c=await getClient(); const {error}=await c.from("mascotas").update({vacunas:lista}).eq("codigo",m.codigo); if(error)throw error; }catch(e){ flash("No se pudo guardar. Revisá tu conexión."); return false; } }
    const nm=misMascotas.map(x=>x.codigo===m.codigo?{...x,vacunas:lista}:x); setMisMascotas(nm); if(conn!=="cloud")Local.set(KEYS.mascotas,nm);
    setVacMascota(prev=>prev&&prev.codigo===m.codigo?{...prev,vacunas:lista}:prev); return true;
  };
  const reportarAvistamiento=async(mascota,a)=>{
    const rec={ mascota_id:mascota.id, mascota_codigo:mascota.codigo, mascota_nombre:mascota.pet_name||mascota.petName, owner_id:mascota.owner_id||null, quien:clean(a.quien,60), contacto:clean(a.contacto,60), zona:clean(a.zona,60), nota:cleanText(a.nota,400) };
    if(conn==="cloud"){ try{ const c=await getClient(); const {error}=await c.from("avistamientos").insert(rec); if(error)throw error; return true; }catch{ flash("No se pudo enviar el aviso."); return false; } }
    const full={...rec,id:Date.now(),created_at:new Date().toISOString()}; const na=[full,...avistamientos]; setAvistamientos(na); Local.set(KEYS.avist,na); return true;
  };
  const borrarAvistamiento=async(id)=>{ if(conn==="cloud"){try{const c=await getClient();await c.from("avistamientos").delete().eq("id",id);}catch{}} const na=avistamientos.filter(x=>x.id!==id); setAvistamientos(na); if(conn!=="cloud")Local.set(KEYS.avist,na); };

  /* ---- Blog (solo la admin carga entradas) ---- */
  const guardarBlog=async(entrada)=>{
    const rec={ titulo:clean(entrada.titulo,120), texto:cleanText(entrada.texto,6000), foto:entrada.foto||null };
    if(conn==="cloud"){ try{ const c=await getClient(); let foto=rec.foto; if(foto&&foto.startsWith("data:"))foto=await uploadPhoto(c,foto);
      if(entrada.id){ const {error}=await c.from("blog").update({...rec,foto}).eq("id",entrada.id); if(error)throw error; setBlog(prev=>prev.map(b=>b.id===entrada.id?{...b,...rec,foto}:b)); }
      else { const {data:nueva,error}=await c.from("blog").insert({...rec,foto}).select().single(); if(error)throw error; const full=nueva||{...rec,foto,id:Date.now(),created_at:new Date().toISOString()}; setBlog(prev=>[full,...prev]); }
      return true; }catch(e){ flash("No se pudo guardar la entrada."); return false; } }
    if(entrada.id){ const nb=blog.map(b=>b.id===entrada.id?{...b,...rec}:b); setBlog(nb); Local.set(KEYS.blog,nb); }
    else { const full={...rec,id:Date.now(),created_at:new Date().toISOString()}; const nb=[full,...blog]; setBlog(nb); Local.set(KEYS.blog,nb); }
    return true;
  };
  const borrarBlog=async(id)=>{ if(conn==="cloud"){try{const c=await getClient();await c.from("blog").delete().eq("id",id);}catch{}} const nb=blog.filter(x=>x.id!==id); setBlog(nb); if(conn!=="cloud")Local.set(KEYS.blog,nb); flash("Entrada eliminada."); };

  const requireAuthToPublish = CLOUD && !user;

  const bienvenidaUI = bienvenida ? (
<div className="fixed inset-0 z-[9999] overflow-y-auto" style={{background:C.bg}}>
        <div className="max-w-md mx-auto min-h-full relative pb-8">
          <div className="relative overflow-hidden text-center text-white px-6 pt-12" style={{height:340,background:"linear-gradient(160deg,#12927E 0%,"+C.brand+" 55%,"+C.brandDeep+" 100%)"}}>
            <PawPrint size={90} color="#fff" className="absolute" style={{left:-10,top:30,opacity:.1}}/>
            <PawPrint size={110} color="#fff" className="absolute" style={{right:-14,top:150,opacity:.1,transform:"rotate(25deg)"}}/>
            <div className="mx-auto mb-3.5 w-[76px] h-[76px] rounded-full bg-white flex items-center justify-center shadow-xl"><PawPrint size={42} color={C.brand} fill={C.brand}/></div>
            <div className="text-[13px] font-bold tracking-[3px] opacity-85">MASCOTAS PERDIDAS MISIONES</div>
            <h1 className="text-[30px] font-extrabold mt-1.5 leading-tight">¡Bienvenido/a! 💚</h1>
            <p className="text-[14.5px] font-medium leading-snug mt-3 opacity-95">Somos una página <b>gratuita y comunitaria</b> para que las mascotas perdidas de Misiones vuelvan a casa.</p>
          </div>
          <div className="relative -mt-7 mx-4 bg-white rounded-3xl px-[18px] pt-5 pb-4" style={{boxShadow:"0 12px 32px rgba(14,124,107,.15)"}}>
            <div className="text-[13px] font-extrabold tracking-[1.5px] mb-3" style={{color:C.brand}}>¿QUÉ PODÉS HACER ACÁ?</div>
            {[
              [<svg key="a" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={C.brand} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>,"Publicar gratis","si perdiste o encontraste una mascota"],
              [<QrCode key="b" size={22} color={C.brand} strokeWidth={2.2}/>,"Registrar a tu mascota","y obtener su código QR gratis para el collar"],
              [<svg key="c" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={C.brand} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>,"Avisar si la viste","tu aviso le llega directo a la familia"],
              [<MapPin key="d" size={22} color={C.brand} strokeWidth={2.2}/>,"Buscar por zona y en el mapa","en 26 localidades de Misiones"],
            ].map(([ico,t,sub],i)=>(
              <div key={i} className="flex gap-3 items-center mb-3">
                <div className="shrink-0 w-[42px] h-[42px] rounded-[13px] flex items-center justify-center" style={{background:C.brandSoft}}>{ico}</div>
                <div><div className="text-[14.5px] font-bold" style={{color:C.ink}}>{t}</div><div className="text-[12.5px] font-medium leading-tight" style={{color:C.muted}}>{sub}</div></div>
              </div>
            ))}
            <div className="flex justify-center gap-2 mt-1 mb-3.5">
              <span className="text-[11.5px] font-bold px-2.5 py-1.5 rounded-full" style={{color:C.brand,background:C.brandSoft}}>✓ 100% gratis</span>
              <span className="text-[11.5px] font-bold px-2.5 py-1.5 rounded-full" style={{color:C.brand,background:C.brandSoft}}>✓ Hecho por vecinos</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button onClick={()=>cerrarBienvenida("new",{type:"lost",edit:null})} className="rounded-2xl py-3.5 px-1.5 font-extrabold text-sm text-white" style={{background:C.lost}}>Perdí mi mascota</button>
              <button onClick={()=>cerrarBienvenida("new",{type:"found",edit:null})} className="rounded-2xl py-3.5 px-1.5 font-extrabold text-sm text-white" style={{background:C.found}}>Encontré una</button>
              <button onClick={()=>cerrarBienvenida("registrar_mascota")} className="col-span-2 rounded-2xl py-3.5 px-1.5 font-extrabold text-sm text-white" style={{background:C.brand}}>Registrar mi mascota · QR gratis</button>
            </div>
            <button onClick={()=>cerrarBienvenida()} className="block w-full text-center mt-3 text-[13.5px] font-bold" style={{color:C.brand}}>Entrar a la página →</button>
          </div>
        </div>
      </div>
  ) : null;
  const esqueleto=(<div style={{background:C.bg,color:C.ink,fontFamily:"'Plus Jakarta Sans', system-ui, -apple-system, Segoe UI, Roboto, sans-serif"}} className="min-h-screen w-full">
    {bienvenidaUI}
    <div className="max-w-md mx-auto px-4 pt-4">
      <div className="flex items-center gap-2 mb-4"><div className="w-9 h-9 rounded-2xl flex items-center justify-center" style={{background:C.brand}}><PawPrint size={19} color="#fff"/></div><div className="font-extrabold text-[15px]">Mascotas Perdidas Misiones</div></div>
      {[0,1,2].map(k=><div key={k} className="rounded-2xl mb-3 overflow-hidden animate-pulse" style={{background:C.surface,border:`1px solid ${C.line}`}}><div style={{height:150,background:C.brandSoft}}/><div className="p-3"><div className="h-3 rounded mb-2" style={{background:C.brandSoft,width:"55%"}}/><div className="h-3 rounded" style={{background:C.brandSoft,width:"80%"}}/></div></div>)}
    </div>
  </div>);
  // (Hook: debe ir ANTES del return temprano de abajo, si no la página queda en blanco al cargar sin datos guardados)
  const coincNuevas=useMemo(()=>{ if(!user)return []; const mias=realPosts.filter(x=>x.owner_id===user.id&&x.status!=="reunited"&&x.huella); const out=[]; for(const m of mias){ for(const r of MatchEngine.rank(m,realPosts,true)){ const k=m.id+":"+r.post.id; if(!coincVistas[k])out.push({mia:m,otra:r.post,score:r.score,k}); } } return out; },[user,realPosts,coincVistas]);
  if(!ready) return esqueleto;
  // Con 3 reportes o más, la publicación se oculta sola hasta que la administradora la revise
  const reportesPorPost=reports.reduce((m,r)=>{ const k=String(r.postId); m[k]=(m[k]||0)+1; return m; },{});
  const visible=posts.filter(p=>p.approved!==false&&(reportesPorPost[String(p.id)]||0)<3);
  // Avisos que dejaron personas que escanearon el QR de MIS mascotas y que todavía no vi
  const misCodigos=user?misMascotas.filter(m=>m.owner_id===user.id).map(m=>m.codigo):[];
  // Posibles coincidencias fuertes (foto + zona + tiempo) para MIS publicaciones, que todavía no vi
  const marcarCoincVistas=(idMia)=>{ setCoincVistas(prev=>{ const n={...prev}; coincNuevas.filter(c=>c.mia.id===idMia).forEach(c=>{ n[c.k]=true; }); try{ window.localStorage.setItem("mp_coinc_vistas",JSON.stringify(n)); }catch{} return n; }); };
  const avisosNuevos=avistamientos.filter(a=>misCodigos.includes(a.mascota_codigo)&&(!avisosVistos[a.mascota_codigo]||new Date(a.created_at)>new Date(avisosVistos[a.mascota_codigo])));

  return (
    <div style={{background:C.bg,color:C.ink,fontFamily:"'Plus Jakarta Sans', system-ui, -apple-system, Segoe UI, Roboto, sans-serif"}} className="min-h-screen w-full">
      {bienvenidaUI}

      <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        *{box-sizing:border-box}.mp-scroll::-webkit-scrollbar{height:6px}.leaflet-container{font:inherit}
        @keyframes pop{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}
        @keyframes latido{0%,100%{transform:scale(1)}50%{transform:scale(1.025)}}
        @keyframes huella{0%{opacity:0;transform:scale(.5)}15%{opacity:1;transform:scale(1)}45%{opacity:1;transform:scale(1)}65%{opacity:0;transform:scale(1)}100%{opacity:0}}
        .mp-huella{animation:huella 2.2s ease-in-out infinite;display:inline-block}
        .mp-huella:nth-child(1){animation-delay:0s}
        .mp-huella:nth-child(2){animation-delay:.28s}
        .mp-huella:nth-child(3){animation-delay:.56s}
        .mp-huella:nth-child(4){animation-delay:.84s}
        .mp-huella:nth-child(5){animation-delay:1.12s}
        .mp-huella:nth-child(6){animation-delay:1.4s}
        @keyframes flotaMapa{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
        .mp-mapa{animation:flotaMapa 3s ease-in-out infinite}
        .mp-mapa:active{transform:scale(.98)}
        @keyframes aparecer{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
        .mp-aparece{animation:aparecer .5s ease-out both}
        @keyframes brillo{0%{background-position:-200% 0}100%{background-position:200% 0}}
        .mp-registro{animation:latido 2.4s ease-in-out infinite}
        .mp-registro:active{transform:scale(.97)}
        .mp-brillo{background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.25) 50%,transparent 70%);background-size:200% 100%;animation:brillo 3s linear infinite}
        .inp{width:100%;padding:11px 13px;border-radius:14px;border:1px solid ${C.line};background:${C.surface};font-size:14px;outline:none;color:${C.ink}}`}</style>

      <div className="mx-auto max-w-[480px] md:max-w-[680px] relative pb-24" style={{background:C.bg}}>
        <Header abrirGuia={()=>setGuia(true)} abrirApoyo={()=>setApoyo(true)} go={go} count={avisosNuevos.length+coincNuevas.length} conn={conn} />

        {view==="home" && avisosNuevos.length>0 && (<button onClick={()=>go("mis_mascotas")} className="mx-4 mt-3 w-[calc(100%-2rem)] rounded-2xl p-3.5 flex items-center gap-3 text-left text-white" style={{background:C.lost}}><Bell size={22} className="shrink-0"/><div className="flex-1"><div className="font-extrabold text-[14px]">¡Tenés {avisosNuevos.length} aviso{avisosNuevos.length>1?"s":""} nuevo{avisosNuevos.length>1?"s":""}!</div><div className="text-[12px] opacity-95">Alguien escaneó el QR de tu mascota. Tocá para ver dónde la vieron.</div></div><ChevronRight size={18}/></button>)}
        {view==="home" && coincNuevas.length>0 && (<button onClick={()=>{ const c=coincNuevas[0]; marcarCoincVistas(c.mia.id); go("detail",{post:c.mia}); }} className="mx-4 mt-3 w-[calc(100%-2rem)] rounded-2xl p-3.5 flex items-center gap-3 text-left text-white" style={{background:C.reunited}}><Sparkles size={22} className="shrink-0"/><div className="flex-1"><div className="font-extrabold text-[14px]">¡Posible coincidencia para {coincNuevas[0].mia.petName||"tu publicación"}!</div><div className="text-[12px] opacity-95">Encontramos una publicación parecida a la tuya, por foto, zona y fecha. Tocá para verla.</div></div><ChevronRight size={18}/></button>)}
        {view==="home" && user && <BannerVacunas urgentes={vacunasUrgentes(misMascotas.filter(m=>m.owner_id===user.id))} onOpen={(m)=>{setVacMascota(m);go("vacunas");}} />}
        {view==="home"    && <HomeView posts={visible} go={go} conn={conn} user={user} realPosts={realPosts} abrirVacunas={()=>{ const mias=user?misMascotas.filter(m=>m.owner_id===user.id):[]; if(mias.length===1){ setVacMascota(mias[0]); go("vacunas"); } else { go("mis_mascotas"); } }} />}
        {view==="map"     && <MapView posts={visible} go={go} />}
        {view==="search"  && <SearchView posts={visible} go={go} qInicial={busquedaInicial} tipoInicial={busquedaInicial?"lost":"all"} />}
        {view==="new"     && (requireAuthToPublish ? <AuthGate go={go} /> : <NewView type={newType} setType={setNewType} onSubmit={submitPost} go={go} flash={flash} editPost={editPost} esAdmin={isAdmin(user)} misMascotas={misMascotas.filter(m=>!user||m.owner_id===user.id||m.owner_id==null)} />)}
        {view==="detail" && !cintaVista && !bienvenida && (<div className="mx-4 mt-3 rounded-2xl p-3 flex items-start gap-2.5" style={{background:C.brandSoft,border:`1px solid ${C.line}`}}><PawPrint size={18} color={C.brand} className="shrink-0 mt-0.5"/><div className="flex-1 text-[12.5px] leading-snug"><b>Mascotas Perdidas Misiones</b> · Página gratuita y comunitaria para que las mascotas de Misiones vuelvan a casa.</div><button onClick={cerrarCinta} aria-label="Cerrar" className="shrink-0 text-[18px] leading-none px-1" style={{color:C.muted}}>×</button></div>)}
        {view==="detail"  && current && <DetailView post={realPosts.find(x=>x.id===current.id)||current} all={visible} go={go} setStatus={setStatus} flash={flash} onReport={()=>setReportFor(current)} user={user} onDelete={removePost} />}
        {view==="share"   && current && <ShareView post={current} go={go} flash={flash} />}
        {view==="help"    && <HelpView go={go} lugares={lugares} />}
        {view==="business"&& <BusinessView go={go} />}
        {view==="contacto"&& <ContactoView go={go} onSend={enviarMensaje} />}
        {view==="historia"&& <HistoriaView go={go} onSend={enviarMensaje} />}
        {view==="colaborar"&& <ColaborarView go={go} onSend={enviarColab} />}
        {view==="resenas"&& <ResenasView go={go} resenas={resenas.filter(r=>r.aprobada)} onSend={enviarResena} />}
        {view==="refugios"&& <RefugiosView go={go} />}
        {view==="blog"&& <BlogView go={go} flash={flash} notaInicial={notaInicial} entradas={[...blog,...BLOG_FIJO.filter(f=>!blog.some(b=>b.titulo===f.titulo))].filter(e=>!e.created_at||new Date(e.created_at)<=new Date()).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at))} />}
        {view==="registrar_mascota"&& (requireAuthToPublish ? <AuthGate go={go} registrar /> : <RegistrarMascotaView go={go} onSave={async(f)=>{ const m=await registrarMascota(f); if(m){ setQrMascota(m); } return m; }} flash={flash} />)}
        {view==="mis_mascotas"&& <MisMascotasView go={go} mascotas={misMascotas.filter(m=>!user||m.owner_id===user.id||m.owner_id==null)} user={user} onDelete={borrarMascota} avistamientos={avistamientos} avisosVistos={avisosVistos} marcarVistos={marcarAvisosVistos} setQr={setQrMascota} irQr={(m)=>{setQrMascota(m);go("qr_mascota");}} irDni={(m)=>{setDniMascota(m);go("dni_mascota");}} irVacunas={(m)=>{setVacMascota(m);go("vacunas");}} />}
        {view==="vacunas"&& (vacMascota ? <VacunasView key={vacMascota.codigo} go={go} mascota={vacMascota} onSave={(lista)=>guardarVacunas(vacMascota,lista)} flash={flash} /> : <VistaVacia go={go} texto="Elegí una mascota desde Mis mascotas." />)}
        {view==="dni_mascota"&& <DNIMascotaView go={go} user={user} mascotas={misMascotas} inicial={dniMascota} flash={flash} />}
        {view==="qr_mascota"&& (qrMascota ? <QRMascotaView go={go} mascota={qrMascota} flash={flash} /> : <VistaVacia go={go} texto="No se encontró la mascota. Volvé a Mis mascotas." />)}
        {view==="mascota_publica"&& (qrMascota ? <MascotaPublicaView go={go} mascota={qrMascota} onReport={reportarAvistamiento} flash={flash} /> : <VistaVacia go={go} texto="No se encontró esta mascota." />)}
        {view==="auth"    && <AuthView onSignIn={onSignIn} onSignUp={onSignUp} onReset={onReset} onGoogle={Auth.google} go={go} />}
        {view==="costs"   && <CostsView go={go} conn={conn} />}
        {view==="profile" && <ProfileView posts={posts} go={go} user={user} conn={conn} onSignOut={onSignOut} onUpdateName={onUpdateName} />}
        {view==="admin"   && (isAdmin(user) ? <AdminView mascotas={misMascotas} posts={posts} reports={reports} approve={approve} removePost={removePost} go={go} clearReport={clearReport} conn={conn} mensajes={mensajes} borrarMensaje={borrarMensaje} lugares={lugares} guardarLugar={guardarLugar} borrarLugar={borrarLugar} avistamientos={avistamientos} borrarAvistamiento={borrarAvistamiento} blog={blog} guardarBlog={guardarBlog} borrarBlog={borrarBlog} onPublicar={submitPost} guardarHuella={guardarHuella} huellasListas={huellasListas} resenas={resenas} moderarResena={moderarResena} borrarResena={borrarResena} colabs={colabs} actualizarColab={actualizarColab} borrarColab={borrarColab} /> : <AdminLocked go={go} />)}

        <BottomNav view={view} go={go} />
        {guia && <GuiaView onClose={()=>setGuia(false)} />}
        {!["new","admin","auth","registrar_mascota","mascota_publica","contacto","dni_mascota","historia","resenas","colaborar"].includes(view) && <AyudaBot go={go} abrirGuia={()=>setGuia(true)} abrirNota={(id)=>{ setNotaInicial(id); go("blog"); }} />}

        {toast && <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[999] px-4 py-2.5 rounded-full text-white text-sm font-medium shadow-lg" style={{background:C.ink,animation:"pop .25s ease"}}>{toast}</div>}
      {apoyo&&<div className="fixed inset-0 z-[900] flex items-end justify-center" style={{background:"rgba(0,0,0,.45)"}} onClick={()=>setApoyo(false)}><div className="w-full max-w-[480px] rounded-t-3xl p-5" style={{background:C.surface}} onClick={e=>e.stopPropagation()}>
        <div className="flex items-center justify-between mb-2"><div className="flex items-center gap-2 font-extrabold text-[15px]"><Heart size={18} fill="#F5B800" color="#F5B800"/> Ayudá a sostener Mascotas Perdidas Misiones 💛</div><button onClick={()=>setApoyo(false)} aria-label="Cerrar"><X size={20} color={C.muted}/></button></div>
        <p className="text-[13px] leading-relaxed" style={{color:C.ink||"#222"}}>La app es gratis y la mantiene una sola persona. Tu aporte (voluntario) ayuda a pagar el sistema, la difusión y que sigamos reuniendo mascotas con sus familias.</p>
        <div className="mt-4 rounded-2xl p-3.5 text-center" style={{background:C.brandSoft}}><div className="text-[11px] font-semibold" style={{color:C.muted}}>Alias</div><div className="text-xl font-extrabold tracking-wide" style={{color:C.brandDeep}}>{ALIAS_APOYO}</div></div>
        <button onClick={copiarAlias} className="mt-3 w-full py-3 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2" style={{background:C.brand}}>{aliasCopiado?<><Check size={16}/> ¡Alias copiado!</>:<><Copy size={16}/> Copiar alias</>}</button>
        <p className="text-[11px] text-center mt-3" style={{color:C.muted}}>¡Gracias por ayudar! 🐾</p>
      </div></div>}
        {celebrate && (<div className="fixed inset-0 z-[999] flex items-center justify-center pointer-events-none"><div className="bg-white rounded-3xl px-8 py-7 text-center shadow-2xl" style={{animation:"pop .3s ease"}}><PartyPopper size={44} color={C.reunited} className="mx-auto"/><p className="mt-2 font-extrabold text-lg">¡Una mascota volvió a casa! 🎉</p><p className="text-sm" style={{color:C.muted}}>Gracias por ser parte de la comunidad.</p></div></div>)}
        {reportFor && <ReportModal post={reportFor} onClose={()=>setReportFor(null)} onSubmit={submitReport} />}
      </div>
    </div>
  );
}

/* ------------------------------- Header ---------------------------------- */
function Header({ go, count, conn, abrirGuia=()=>{}, abrirApoyo=()=>{} }){
  return (
    <div className="sticky top-0 z-[600] px-4 pt-3 pb-3" style={{background:C.bg,borderBottom:`1px solid ${C.line}`}}>
      <div className="flex items-center justify-between">
        <button onClick={()=>go("home")} className="flex items-center gap-2"><div className="w-9 h-9 rounded-2xl flex items-center justify-center" style={{background:C.brand}}><PawPrint size={19} color="#fff"/></div><div className="leading-tight text-left"><div className="font-extrabold text-[15px]">Mascotas Perdidas Misiones</div><div className="text-[10px] font-semibold tracking-wide flex items-center gap-1" style={{color:C.muted}}>MISIONES · AR {conn==="cloud"?<Cloud size={11} color={C.found}/>:<CloudOff size={11} color={C.seen}/>}</div></div></button>
        <div className="flex items-center gap-1">
          <button onClick={abrirGuia} aria-label="Cómo funciona la página" title="Cómo funciona" className="w-9 h-9 rounded-full flex items-center justify-center" style={{background:C.brandSoft}}><PawPrint size={17} color={C.brandDeep}/></button>
          <a href={FACEBOOK_URL} target="_blank" rel="noreferrer" aria-label="Seguinos en Facebook" className="w-6 h-9 flex items-center justify-center"><FbIcon size={17} color="#1877F2"/></a><a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="Seguinos en Instagram" className="w-6 h-9 flex items-center justify-center"><IgIcon size={17} color="#E1306C"/></a><button onClick={abrirApoyo} aria-label="Colaborar con Mascotas Perdidas Misiones" className="w-6 h-9 flex items-center justify-center"><Heart size={17} fill="#F5B800" color="#F5B800"/></button>
          <button onClick={()=>go("mis_mascotas")} aria-label="Avisos de mis mascotas" className="relative w-9 h-9 rounded-xl flex items-center justify-center" style={{background:C.surface,border:`1px solid ${C.line}`}}><Bell size={17} color={C.ink}/>{count>0&&<span className="absolute -top-1 -right-1 text-[10px] font-bold text-white rounded-full min-w-[16px] h-[16px] px-1 flex items-center justify-center" style={{background:C.lost}}>{count}</span>}</button>
          <button onClick={()=>go("admin")} className="w-9 h-9 rounded-xl flex items-center justify-center" style={{background:C.surface,border:`1px solid ${C.line}`}}><Settings2 size={17} color={C.ink}/></button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- Home ----------------------------------- */
function HomeView({ posts, go, conn, user, realPosts=[], abrirVacunas=()=>{} }){
  const lost=posts.filter(p=>p.type==="lost"&&p.status!=="reunited");
  const found=posts.filter(p=>p.type==="found"&&p.status!=="reunited");
  const reunited=posts.filter(p=>p.status==="reunited").length;
  const activas=posts.filter(p=>p.status!=="reunited").length;
  // Mis publicaciones activas (para que el dueño encuentre su anuncio al entrar)
  const misActivas = (user ? realPosts.filter(p=>p.owner_id===user.id && p.status!=="reunited") : []).slice(0,3);
  const [verMisActivas,setVerMisActivas]=useState(false);
  return (
    <div className="px-4">
      {(conn==="local"||conn==="error") && (
        <div className="mt-4 rounded-2xl p-3 flex gap-2.5 text-[12px]" style={{background:"#FFF7E6",border:"1px solid #F3E1B5",color:"#7A5B14"}}>
          <CloudOff size={18} className="shrink-0 mt-0.5"/><p><b>Modo local:</b> las publicaciones se guardan solo en este dispositivo. Para que otras personas las vean, configurá Supabase (gratis) — ver <button onClick={()=>go("costs")} className="underline font-bold">Control de costos</button>.</p>
        </div>
      )}

      {/* Botón PROTAGONISTA: registrar mascota (el fuerte de la app) */}
      <button onClick={()=>go("registrar_mascota")} className="mp-registro mt-4 w-full rounded-3xl p-5 pb-3 text-left text-white relative overflow-hidden shadow-lg" style={{background:`linear-gradient(135deg, #0E7C6B, #0A5C50)`,boxShadow:"0 8px 24px rgba(14,124,107,.35)"}}>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0" style={{background:"rgba(255,255,255,.2)"}}><QrCode size={32}/></div>
          <div className="flex-1">
            <div className="text-[10px] font-extrabold tracking-wide opacity-90 mb-0.5">⭐ LO MÁS IMPORTANTE</div>
            <div className="font-extrabold text-lg leading-tight">Registrá tu mascota 🐾</div>
            <div className="text-[12px] opacity-90 mt-0.5 leading-snug">Creá su ficha con QR para el collar. Si se pierde, quien la encuentre te avisa al instante.</div>
          </div>
          <ChevronRight size={22} className="opacity-90 shrink-0"/>
        </div>
        {/* Patitas caminando (franja visible) */}
        <div className="flex items-center justify-center gap-4 mt-2.5 pt-2" style={{borderTop:"1px solid rgba(255,255,255,.15)"}}>
          <span className="mp-huella text-lg" style={{transform:"rotate(20deg)"}}>🐾</span>
          <span className="mp-huella text-lg" style={{transform:"rotate(-12deg) translateY(4px)"}}>🐾</span>
          <span className="mp-huella text-lg" style={{transform:"rotate(20deg)"}}>🐾</span>
          <span className="mp-huella text-lg" style={{transform:"rotate(-12deg) translateY(4px)"}}>🐾</span>
          <span className="mp-huella text-lg" style={{transform:"rotate(20deg)"}}>🐾</span>
          <span className="mp-huella text-lg" style={{transform:"rotate(-12deg) translateY(4px)"}}>🐾</span>
        </div>
      </button>
      <button onClick={()=>go("mis_mascotas")} className="mt-2 w-full text-center text-[12px] font-bold py-1" style={{color:C.brand}}>Ver mis mascotas registradas →</button>
      <div className="mt-2"><BotonVacunasHome onClick={abrirVacunas}/></div>
      <div className="mt-2"><BotonDNI onClick={()=>go("dni_mascota")}/></div>
      {misActivas.length>0 && <style>{`@keyframes mpActPulso{0%,100%{box-shadow:0 0 0 0 rgba(229,57,53,.45)}50%{box-shadow:0 0 0 9px rgba(229,57,53,0)}}
@keyframes mpActCampana{0%,70%,100%{transform:rotate(0)}75%{transform:rotate(-16deg)}80%{transform:rotate(14deg)}85%{transform:rotate(-10deg)}90%{transform:rotate(6deg)}}
@keyframes mpActAbre{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
.mp-act-btn{animation:mpActPulso 2s ease-out infinite}
.mp-act-campana{display:inline-flex;animation:mpActCampana 2.4s ease-in-out infinite;transform-origin:50% 10%}
.mp-act-lista{animation:mpActAbre .25s ease-out}
@media (prefers-reduced-motion: reduce){.mp-act-btn,.mp-act-campana,.mp-act-lista{animation:none}}`}</style>}
      {misActivas.length>0 && <div className="mt-4">
        <button onClick={()=>setVerMisActivas(v=>!v)} aria-expanded={verMisActivas} className={`${verMisActivas?"":"mp-act-btn"} w-full rounded-2xl px-4 py-3 flex items-center gap-3 text-left text-white`} style={{background:C.lost}}>
          <span className="mp-act-campana"><Bell size={20}/></span>
          <span className="flex-1"><span className="block font-extrabold text-[14px]">Tus publicaciones activas ({misActivas.length})</span><span className="block text-[11px] opacity-95">{verMisActivas?"Tocá para ocultarlas":"Tocá para verlas y compartirlas"}</span></span>
          <ChevronRight size={18} style={{transform:verMisActivas?"rotate(90deg)":"none",transition:"transform .2s"}}/>
        </button>
        {verMisActivas && <div className="mp-act-lista mt-2 rounded-2xl p-3.5" style={{background:"#FFF0F0",border:`1.5px solid ${C.lost}`}}>
        <div className="space-y-2">{misActivas.map(p=>(
          <div key={p.id} className="rounded-xl overflow-hidden" style={{background:"#fff",border:`1px solid ${C.line}`}}>
            <button onClick={()=>go("detail",{post:p})} className="w-full flex items-center gap-2.5 p-2 text-left">
              {p.photo? <Fotito src={p.photo} alt={`${p.petName||p.species||"Mascota"}`} className="w-11 h-11 rounded-lg object-cover"/> : <div className="w-11 h-11 rounded-lg flex items-center justify-center" style={{background:C.brandSoft}}>{EMO[p.species]||"🐾"}</div>}
              <div className="flex-1 min-w-0"><div className="font-bold text-[13px] truncate">{tituloPost(p)}</div><div className="text-[10px]" style={{color:C.muted}}>{ubicTxt(p)} · {fechaAR(p.date)}</div></div>
              <ChevronRight size={15} color={C.muted}/>
            </button>
            <div className="flex gap-1.5 px-2 pb-2">
              <button onClick={()=>compartirPost(p,"wa")} className="flex-1 py-1.5 rounded-lg text-[10px] font-bold text-white flex items-center justify-center gap-1" style={{background:"#25D366"}}><Share2 size={11}/> Compartir</button>
              <button onClick={()=>compartirPost(p,"fb")} className="flex-1 py-1.5 rounded-lg text-[10px] font-bold text-white flex items-center justify-center gap-1" style={{background:"#1877F2"}}>Facebook</button>
            </div>
          </div>
        ))}</div>
      </div>}
      </div>}

      <div className="mt-5 mb-1 text-[13px] font-bold" style={{color:C.muted}}>¿Perdiste o encontraste una mascota?</div>
      <div className="grid grid-cols-3 gap-2.5 mt-4"><BigBtn color={C.lost} label="Perdí mi mascota" sub="Se escapó o no aparece" ico="🔴" onClick={()=>go("new",{type:"lost",edit:null})}/><BigBtn color={C.found} label="Encontré una" sub="La tengo conmigo" ico="🟢" onClick={()=>go("new",{type:"found",edit:null})}/><BigBtn color={C.seen} label="Vi una mascota" sub="La vi en la calle" ico="🟡" onClick={()=>go("new",{type:"seen",edit:null})}/></div>
      <button onClick={()=>go("search")} className="mt-4 w-full flex items-center gap-2.5 px-4 py-3 rounded-2xl text-left" style={{background:C.surface,border:`1px solid ${C.line}`,color:C.muted}}><Search size={18}/> <span className="text-sm">Buscar por barrio, nombre, color…</span></button>
      <button onClick={()=>go("map")} className="mp-mapa mt-3 w-full rounded-2xl p-3.5 flex items-center gap-3 text-white relative overflow-hidden" style={{background:`linear-gradient(135deg, #2B7A6B, #1E5D52)`}}>
        <div className="absolute inset-0 pointer-events-none flex items-center gap-6 justify-end pr-4" style={{opacity:.18}}><MapPin size={40}/><MapPin size={28}/></div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{background:"rgba(255,255,255,.2)"}}><MapPinned size={20}/></div>
        <div className="flex-1 text-left relative"><div className="font-extrabold text-sm">Ver mapa de Misiones 🗺️</div><div className="text-[11px] opacity-90">Mirá dónde se reportaron mascotas cerca tuyo</div></div>
        <ChevronRight size={18} className="opacity-90 relative"/>
      </button>
      <StatStrip reunited={reunited} total={activas}/>
      <CarruselPerdidas title={`🔴 Perdidas (${lost.length})`} posts={lost} go={go}/>
      <Row title={`🟢 Encontradas (${found.length})`} sub="Deslizá hacia el costado para verlas todas →" posts={found} go={go}/>
      {/* Botones "Ayuda" y "Negocios amigos" ocultos temporalmente (a pedido). Para reactivarlos, quitar el comentario de abajo.
      <div className="mt-4 grid grid-cols-2 gap-2.5"><QuickCard ico={<Stethoscope size={18}/>} title="Ayuda" sub="Vets y refugios" onClick={()=>go("help")}/><QuickCard ico={<Store size={18}/>} title="Negocios amigos" sub="Comercios locales" onClick={()=>go("business")}/></div>
      */}
      <button onClick={()=>go("colaborar")} className="mt-4 w-full rounded-2xl p-3.5 text-left flex items-center gap-3" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background:C.brandSoft,color:C.brand}}><Heart size={18}/></div><div className="flex-1"><div className="font-bold text-sm">Sumate como colaborador/a 🤝</div><div className="text-[11px]" style={{color:C.muted}}>Ayudá a que más mascotas vuelvan a casa</div></div><ChevronRight size={16} color={C.muted}/></button>

      <button onClick={()=>go("blog")} className="mt-2.5 w-full rounded-2xl p-3.5 text-left flex items-center gap-3" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background:C.brandSoft,color:C.brand}}><BookOpen size={18}/></div><div className="flex-1"><div className="font-bold text-sm">Blog 📝</div><div className="text-[11px]" style={{color:C.muted}}>Historias, novedades y consejos de Mascotas Perdidas Misiones</div></div><ChevronRight size={16} color={C.muted}/></button>
      <button onClick={()=>go("resenas")} className="mt-2.5 w-full rounded-2xl p-3.5 text-left flex items-center gap-3" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg" style={{background:C.brandSoft}}>⭐</div><div className="flex-1"><div className="font-bold text-sm">Dejanos tu reseña</div><div className="text-[11px]" style={{color:C.muted}}>Tu opinión ayuda a que más mascotas vuelvan a casa</div></div><ChevronRight size={16} color={C.muted}/></button>
      <div className="mt-4 mb-2 rounded-2xl p-3.5 flex gap-2.5 text-[12px]" style={{background:"#FFF7E6",border:"1px solid #F3E1B5",color:"#7A5B14"}}><AlertTriangle size={18} className="shrink-0 mt-0.5"/><p>Cuidado con quienes pidan dinero antes de demostrar que tienen a tu mascota. No compartas datos sensibles sin verificar.</p></div>

      <a href="https://posadas.gov.ar/imusa" target="_blank" rel="noreferrer" className="mb-2 w-full rounded-2xl p-3 flex items-center gap-3" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{background:C.brandSoft,color:C.brand}}><Stethoscope size={17}/></div><div className="flex-1"><div className="font-bold text-[13px]">IMUSA Posadas · Castraciones y vacunas gratis</div><div className="text-[10px]" style={{color:C.muted}}>Instituto Municipal de Sanidad Animal</div></div><ChevronRight size={15} color={C.muted}/></a>
      <button onClick={()=>go("refugios")} className="mb-2 w-full rounded-2xl p-3 flex items-center gap-3 text-left" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{background:C.brandSoft,color:C.brand}}><PawPrint size={17}/></div><div className="flex-1"><div className="font-bold text-[13px]">Refugios 🐾</div><div className="text-[10px]" style={{color:C.muted}}>Protectoras y refugios de Misiones · Adopción y tránsito</div></div><ChevronRight size={15} color={C.muted}/></button>
<div className="mt-3 mb-1 flex items-center justify-center gap-4 text-[12px] font-semibold py-2" style={{color:C.muted}}><span>Seguinos en</span><a href={FACEBOOK_URL} target="_blank" rel="noreferrer" className="flex items-center gap-1.5"><FbIcon size={14} color="#1877F2"/> Facebook</a><a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="flex items-center gap-1.5"><IgIcon size={14} color="#E1306C"/> Instagram</a></div>
    </div>
  );
}
function BigBtn({ color, label, sub, ico, onClick }){ return <button onClick={onClick} className="rounded-2xl p-3 text-white text-left flex flex-col justify-between h-[104px] active:scale-95 transition" style={{background:color}}><span className="text-lg">{PUNTOS[ico]?<span aria-hidden="true" style={{display:"inline-flex",width:22,height:22,borderRadius:"50%",background:"rgba(255,255,255,.95)",alignItems:"center",justifyContent:"center"}}><span style={{width:10,height:10,borderRadius:"50%",background:PUNTOS[ico]}}/></span>:ico}</span><span><span className="text-[12px] font-bold leading-tight block">{label}</span>{sub&&<span className="text-[9px] opacity-90 leading-tight block mt-0.5">{sub}</span>}</span></button>; }
function QuickCard({ ico, title, sub, onClick }){ return <button onClick={onClick} className="rounded-2xl p-3.5 text-left flex items-center gap-3" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background:C.brandSoft,color:C.brand}}>{ico}</div><div><div className="font-bold text-sm">{title}</div><div className="text-[11px]" style={{color:C.muted}}>{sub}</div></div></button>; }
function StatStrip({ reunited, total }){ return <div className="mt-3 rounded-2xl p-4 flex items-center justify-between" style={{background:C.brandSoft}}><div><div className="text-2xl font-extrabold" style={{color:C.brandDeep}}>{total}</div><div className="text-[11px] font-semibold" style={{color:C.brand}}>publicaciones activas</div></div><div className="text-right text-[11px]" style={{color:C.brand}}>{reunited>0?<><div className="font-bold text-base">{reunited} 🎉</div>volvieron a casa</>:<><div className="font-bold text-sm">¡Compartí!</div>así más mascotas vuelven</>}</div></div>; }
/* Carrusel de perdidas: tarjetas grandes, avanza solo, se desliza con el dedo y se frena al tocarlo */
function CarruselPerdidas({ title, posts, go }){
  const ref=useRef(null); const idxRef=useRef(0); const ultimo=useRef(0); const [idx,setIdx]=useState(0);
  const lista=posts.slice(0,12); const n=lista.length;
  const ir=(k)=>{ const el=ref.current; const c=el&&el.children[k]; if(!c)return; el.scrollTo({left:c.offsetLeft-(el.clientWidth-c.clientWidth)/2,behavior:"smooth"}); };
  const onScroll=()=>{ const el=ref.current; if(!el)return; const centro=el.scrollLeft+el.clientWidth/2; let mejor=0,dm=1e9; for(let k=0;k<el.children.length;k++){ const c=el.children[k]; const d=Math.abs(c.offsetLeft+c.clientWidth/2-centro); if(d<dm){dm=d;mejor=k;} } if(mejor!==idxRef.current){ idxRef.current=mejor; setIdx(mejor); } };
  const tocado=()=>{ ultimo.current=Date.now(); };
  useEffect(()=>{
    if(n<2)return;
    let quieto=false; try{ quieto=window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch{}
    if(quieto)return;
    const t=setInterval(()=>{ if(document.hidden||Date.now()-ultimo.current<6000)return; ir((idxRef.current+1)%n); },3800);
    return ()=>clearInterval(t);
  },[n]);
  if(!n)return null;
  return <div className="mt-5">
    <h3 className="font-extrabold text-[15px]">{conPunto(title)}</h3>
    <div className="text-[11px] mb-2.5" style={{color:C.muted}}>{n>1?"Pasan solas · deslizá para ver más →":"Tocá la foto para ver el aviso"}</div>
    <div ref={ref} onScroll={onScroll} onTouchStart={tocado} onPointerDown={tocado} onMouseEnter={tocado} onWheel={tocado} className="flex gap-3 overflow-x-auto mp-scroll -mx-4 px-4 pb-1" style={{scrollSnapType:"x mandatory",scrollPaddingInline:"16px"}}>
      {lista.map((p,i)=>{ const t=TYPE[p.type]; return <button key={p.id} onClick={()=>go("detail",{post:p})} className="mp-aparece shrink-0 rounded-3xl overflow-hidden text-left relative" style={{width:n>1?"78%":"100%",scrollSnapAlign:"center",background:C.surface,border:`1px solid ${C.line}`,boxShadow:"0 6px 18px rgba(18,33,28,.12)",animationDelay:(Math.min(i,4)*0.08)+"s"}}>
        <Thumb post={p} h={230}/>
        <span className="absolute top-3 left-3 text-[11px] font-extrabold px-2.5 py-1 rounded-full text-white" style={{background:t.dot}}>{t.label}</span>
        <div className="p-3.5"><div className="font-extrabold text-[17px] truncate">{tituloPost(p)}</div><div className="text-[12px] flex items-center gap-1 truncate mt-0.5" style={{color:C.muted}}><MapPin size={13}/> {ubicTxt(p)} · {fechaAR(p.date)}</div><div className="mt-2.5 w-full py-2.5 rounded-xl text-center text-[13px] font-bold text-white" style={{background:C.lost}}>La vi / Tengo información</div></div>
      </button>; })}
    </div>
    {n>1&&<div className="flex justify-center gap-1.5 mt-2.5">{lista.map((p,i)=><button key={p.id} aria-label={`Ir a la mascota ${i+1}`} onClick={()=>{ tocado(); ir(i); }} className="rounded-full" style={{width:i===idx?18:7,height:7,background:i===idx?C.lost:C.line,transition:"all .25s"}}/>)}</div>}
    {posts.length>n&&<div className="text-[11px] text-center mt-2" style={{color:C.muted}}>Mostrando las {n} más recientes de {posts.length} · usá Buscar o el Mapa para ver todas</div>}
  </div>;
}
function Row({ title, sub, posts, go }){ if(!posts.length)return null; return <div className="mt-5"><h3 className="font-extrabold text-[15px]">{conPunto(title)}</h3>{sub&&posts.length>2&&<div className="text-[11px] mb-2.5" style={{color:C.muted}}>{sub}</div>}{!(sub&&posts.length>2)&&<div className="mb-2.5"/>}<div className="flex gap-3 overflow-x-auto mp-scroll pb-1 -mx-4 px-4">{posts.map((p,i)=><MiniCard key={p.id} post={p} go={go} idx={i}/>)}</div></div>; }
function MiniCard({ post, go, idx=0 }){ const t=TYPE[post.type]; return <button onClick={()=>go("detail",{post})} className="mp-aparece shrink-0 w-[140px] rounded-2xl overflow-hidden text-left" style={{background:C.surface,border:`1px solid ${C.line}`,animationDelay:(Math.min(idx,6)*0.08)+"s"}}><Thumb post={post} h={100}/><div className="p-2.5"><div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{background:t.dot}}/><span className="text-[10px] font-bold" style={{color:t.dot}}>{t.label}</span></div><div className="font-bold text-sm truncate mt-0.5">{tituloPost(post)}</div><div className="text-[11px] flex items-center gap-1 truncate" style={{color:C.muted}}><MapPin size={11}/> {ubicTxt(post)}</div></div></button>; }
function Fotito({ src, alt="", className, style, loading="lazy" }){
  const [fb,setFb]=useState(false);
  return <img src={fb?src:thumbUrl(src)} alt={alt} loading={loading} style={style} className={className} onError={()=>{ if(!fb)setFb(true); }}/>;
}
function Thumb({ post, h=110 }){
  return (<div className="relative w-full">
    {post.photo? <Fotito src={post.photo} alt={`${TYPE[post.type]?TYPE[post.type].label:"Mascota"}: ${post.petName||post.species||"mascota"}`} style={{height:h}} className="w-full object-cover"/> : <div style={{height:h,background:TYPE[post.type].soft}} className="w-full flex items-center justify-center text-4xl">{post.emoji}</div>}
    {post.demo && <span className="absolute top-1.5 left-1.5 text-[9px] font-extrabold px-1.5 py-0.5 rounded-md" style={{background:"rgba(18,33,28,.75)",color:"#fff"}}>DEMO</span>}
  </div>);
}

/* --------------------------------- Mapa ---------------------------------- */
function MapView({ posts, go }){
  const [f,setF]=useState({lost:true,found:true,seen:true,perro:true,gato:true,otro:true});const [sel,setSel]=useState(null);const cardRef=useRef();
  const chips=[["lost","🔴 Perdidas"],["found","🟢 Encontradas"],["seen","🟡 Vistas"],["perro","🐕 Perros"],["gato","🐈 Gatos"],["otro","🐾 Otras"]];
  const markers=useMemo(()=>posts.filter(p=>!p.demo&&p.lat&&p.lng&&f[p.type]&&f[p.species]&&p.status!=="reunited").map(p=>({id:p.id,...jit(p),color:TYPE[p.type].dot,post:p})),[posts,f]);
  useEffect(()=>{ if(sel&&cardRef.current)cardRef.current.scrollIntoView({behavior:"smooth",block:"nearest"}); },[sel]);
  return (
    <div className="px-4">
      <Title back={()=>go("home")} title="Mapa de Misiones" tag="FUNCIONAL"/>
      <div className="flex gap-2 overflow-x-auto mp-scroll pb-1 -mx-4 px-4">{chips.map(([k,l])=><Chip key={k} on={f[k]} onClick={()=>setF({...f,[k]:!f[k]})}>{l}</Chip>)}</div>
      <div className="mt-3 relative">
        <GeoMap markers={markers} onMarkerClick={setSel} height={360} locate center={MISIONES_CENTER} zoom={MISIONES_ZOOM} fitToMarkers cluster/>
        
      </div>
      {sel&&(<div ref={cardRef} className="mt-3 rounded-2xl p-2.5 flex items-center gap-3 shadow-lg" style={{background:C.surface,border:`1px solid ${C.line}`,scrollMarginBottom:"110px"}}><div className="w-14 h-14 rounded-xl overflow-hidden shrink-0"><Thumb post={sel} h={56}/></div><div className="flex-1 min-w-0"><div className="text-[10px] font-bold" style={{color:TYPE[sel.type].dot}}>{TYPE[sel.type].label}</div><div className="font-bold text-sm truncate">{tituloPost(sel)}</div><div className="text-[11px] truncate" style={{color:C.muted}}>{ubicTxt(sel)} · {sel.date}</div></div><button onClick={()=>go("detail",{post:sel})} className="px-3 py-2 rounded-xl text-xs font-bold text-white shrink-0" style={{background:C.brand}}>Ver</button><button onClick={()=>setSel(null)} className="shrink-0"><X size={16} color={C.muted}/></button></div>)}
      <p className="text-[11px] mt-2 flex items-center gap-1.5" style={{color:C.muted}}><ShieldCheck size={13}/> Ubicaciones mostradas de forma aproximada para proteger la privacidad.</p>
      <AlertRadius posts={posts} go={go}/>
    </div>
  );
}
function AlertRadius({ posts, go }){
  const [r,setR]=useState(3);const [me,setMe]=useState(null);
  const locate=()=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>setMe([p.coords.latitude,p.coords.longitude]),()=>setMe(POSADAS_CENTER)):setMe(POSADAS_CENTER);
  const near=me?posts.filter(p=>p.type==="lost"&&p.status!=="reunited"&&p.lat).map(p=>({p,km:haversine(me,[p.lat,p.lng])})).filter(x=>x.km<=r).sort((a,b)=>a.km-b.km):[];
  return (
    <div className="mt-3 rounded-2xl p-4" style={{background:C.surface,border:`1px solid ${C.line}`}}>
      <div className="flex items-center gap-2 font-bold text-sm"><Bell size={16} color={C.brand}/> Alertas por zona <Tag t="PARCIAL"/></div>
      <p className="text-[12px] mt-1" style={{color:C.muted}}>Elegí una distancia y mirá las mascotas perdidas cerca tuyo.</p>
      <div className="flex gap-2 mt-3">{[1,3,5,10].map(km=><button key={km} onClick={()=>setR(km)} className="flex-1 py-2 rounded-xl text-sm font-bold" style={{background:r===km?C.brandSoft:C.bg,color:r===km?C.brandDeep:C.muted,border:`1px solid ${r===km?C.brand:C.line}`}}>{km} km</button>)}</div>
      <button onClick={locate} className="mt-3 w-full py-2.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2" style={{background:C.brand}}><Navigation size={16}/> Ver perdidas cerca mío</button>
      {me&&(<div className="mt-3 space-y-2"><div className="text-[12px] font-bold">{near.length} perdida{near.length!==1?"s":""} a menos de {r} km</div>{near.slice(0,4).map(({p,km})=><button key={p.id} onClick={()=>go("detail",{post:p})} className="w-full flex items-center gap-3 p-2 rounded-xl text-left" style={{background:C.bg}}><div className="w-10 h-10 rounded-lg overflow-hidden shrink-0"><Thumb post={p} h={40}/></div><div className="flex-1 min-w-0"><div className="font-bold text-sm truncate">🐾 {p.petName||p.species} · {ubicTxt(p)}</div><div className="text-[11px]" style={{color:C.muted}}>a {km.toFixed(1)} km · {timeAgo(p.createdAt)}</div></div><ChevronRight size={16} color={C.muted}/></button>)}</div>)}
    </div>
  );
}

/* ------------------------------- Buscador -------------------------------- */
function SearchView({ posts, go, qInicial="", tipoInicial="all" }){
  const [q,setQ]=useState(qInicial),[type,setType]=useState(tipoInicial),[sp,setSp]=useState("all");
  const res=useMemo(()=>{const t=sinTildes(q.trim());return posts.filter(p=>{if(p.status==="reunited")return false;if(type!=="all"&&p.type!==type)return false;if(sp!=="all"&&p.species!==sp)return false;if(!t)return true;const texto=sinTildes([p.petName,p.barrio,p.zona,ubicTxt(p),p.cp,p.color,p.species,p.sex,p.features,p.place,p.description].join(" "));return t.split(/\s+/).every(w=>texto.includes(w));});},[q,type,sp,posts]);
  return (
    <div className="px-4">
      <Title back={()=>go("home")} title="Buscar mascotas" tag="FUNCIONAL"/>
      <div className="flex items-center gap-2 px-3.5 py-3 rounded-2xl" style={{background:C.surface,border:`1px solid ${C.line}`}}><Search size={18} color={C.muted}/><input autoFocus value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscá por nombre, barrio, localidad o código postal" className="flex-1 outline-none text-sm bg-transparent"/>{q&&<button onClick={()=>setQ("")}><X size={16} color={C.muted}/></button>}</div>
      <div className="flex gap-2 mt-3 overflow-x-auto mp-scroll pb-1 -mx-4 px-4">{[["all","Todas"],["lost","🔴 Perdidas"],["found","🟢 Encontradas"],["seen","🟡 Vistas"]].map(([k,l])=><Chip key={k} on={type===k} onClick={()=>setType(k)}>{l}</Chip>)}{[["all","Especie"],["perro","🐕"],["gato","🐈"],["otro","🐾"]].map(([k,l])=><Chip key={"s"+k} on={sp===k} onClick={()=>setSp(k)}>{l}</Chip>)}</div>
      <div className="mt-3 text-[12px] font-semibold" style={{color:C.muted}}>{res.length} resultado{res.length!==1?"s":""}</div>
      <div className="mt-2 grid grid-cols-2 gap-3 mb-2">{res.map(p=><GridCard key={p.id} post={p} go={go}/>)}</div>
      {!res.length&&<Empty text="No hay publicaciones que coincidan. Probá con otros filtros."/>}
    </div>
  );
}
// Los emoji 🔴🟢🟡 se ven pixelados/con borde en Windows: se dibujan como puntos de color
const PUNTOS={"🔴":"#E5484D","🟢":"#1E9E5A","🟡":"#F0B429"};
const Punto=({e,size=10,borde=false})=><span aria-hidden="true" style={{display:"inline-block",width:size,height:size,borderRadius:"50%",background:PUNTOS[e],border:borde?"2px solid rgba(255,255,255,.9)":"none",verticalAlign:"middle"}}/>;
const conPunto=(txt)=>{ if(typeof txt!=="string")return txt; const e=[...txt][0]; if(!PUNTOS[e])return txt; return <><Punto e={e}/>{" "}{txt.slice(e.length).trimStart()}</>; };
function Chip({ on, onClick, children }){ children=conPunto(children); return <button onClick={onClick} className="shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold" style={{background:on?C.brand:C.surface,color:on?"#fff":C.muted,border:`1px solid ${on?C.brand:C.line}`}}>{children}</button>; }
function GridCard({ post, go }){ const t=TYPE[post.type]; return <button onClick={()=>go("detail",{post})} className="rounded-2xl overflow-hidden text-left" style={{background:C.surface,border:`1px solid ${C.line}`}}><Thumb post={post} h={110}/><div className="p-2.5"><div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{background:t.dot}}/><span className="text-[10px] font-bold" style={{color:t.dot}}>{t.label}</span></div><div className="font-bold text-sm truncate mt-0.5">{tituloPost(post)}</div><div className="text-[11px] flex items-center gap-1 truncate" style={{color:C.muted}}><MapPin size={11}/> {ubicTxt(post)}</div></div></button>; }

/* ---------------------------- Auth (login) ------------------------------- */
function AuthGate({ go, registrar=false }){
  return (<div className="px-4"><Title back={()=>go("home")} title={registrar?"Registrar mi mascota":"Publicar"} tag="PARCIAL"/><div className="rounded-2xl p-6 text-center" style={{background:C.surface,border:`1px solid ${C.line}`}}><CircleUserRound size={40} className="mx-auto" color={C.brand}/><p className="font-bold mt-2">{registrar?"Necesitás una cuenta para registrar a tu mascota":"Necesitás una cuenta para publicar"}</p><p className="text-[13px] mt-1" style={{color:C.muted}}>{registrar?"Así su ficha, su QR y su DNI quedan guardados a tu nombre y los podés ver desde cualquier celular.":"Así tu publicación queda asociada a vos y podés editarla o marcarla como encontrada."}</p><button onClick={()=>go("auth")} className="mt-4 w-full py-3 rounded-2xl font-bold text-white" style={{background:C.brand}}>Ingresar / Registrarme</button></div></div>);
}
function AuthView({ onSignIn, onSignUp, onReset, onGoogle, go }){
  const [mode,setMode]=useState("login");const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [name,setName]=useState("");const [busy,setBusy]=useState(false);
  const submit=async()=>{ if(!email){return;} setBusy(true); if(mode==="login")await onSignIn(email,password); else await onSignUp(email,password,name); setBusy(false); };
  return (
    <div className="px-4">
      <Title back={()=>go("home")} title={mode==="login"?"Ingresar":"Crear cuenta"} tag={CLOUD?"FUNCIONAL":"PARCIAL"}/>
      {!CLOUD && <div className="rounded-2xl p-3 mb-3 text-[12px] flex gap-2" style={{background:"#FFF7E6",border:"1px solid #F3E1B5",color:"#7A5B14"}}><Info size={16} className="shrink-0 mt-0.5"/>Modo local (demo): la sesión se guarda en este dispositivo. Con Supabase configurado, el login es real (email/Google).</div>}
      <div className="flex gap-2 mb-4">{[["login","Ingresar"],["register","Registrarme"]].map(([k,l])=><button key={k} onClick={()=>setMode(k)} className="flex-1 py-2.5 rounded-xl text-sm font-bold" style={{background:mode===k?C.ink:C.surface,color:mode===k?"#fff":C.muted,border:`1px solid ${mode===k?C.ink:C.line}`}}>{l}</button>)}</div>
      <div className="space-y-3">
        {mode==="register"&&<Field label="Nombre"><input value={name} onChange={e=>setName(e.target.value)} className="inp" placeholder="Tu nombre"/></Field>}
        <Field label="Email"><div className="relative"><Mail size={16} color={C.muted} className="absolute left-3 top-1/2 -translate-y-1/2"/><input value={email} onChange={e=>setEmail(e.target.value)} className="inp pl-9" placeholder="vos@email.com" inputMode="email"/></div></Field>
        <Field label="Contraseña"><div className="relative"><KeyRound size={16} color={C.muted} className="absolute left-3 top-1/2 -translate-y-1/2"/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="inp pl-9" placeholder="••••••••"/></div></Field>
      </div>
      <button onClick={submit} disabled={busy} className="mt-4 w-full py-3.5 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:C.brand}}>{busy?<Loader2 size={18} className="animate-spin"/>:<LogIn size={18}/>}{mode==="login"?"Ingresar":"Crear cuenta"}</button>
      {/* Botón "Continuar con Google" quitado: requiere configuración adicional en Supabase (Google Cloud). Reactivar cuando esté configurado el proveedor. */}
      {mode==="login"&&<button onClick={()=>email?onReset(email):null} className="mt-3 w-full text-center text-[12px] font-semibold" style={{color:C.brand}}>¿Olvidaste tu contraseña?</button>}
    </div>
  );
}

/* --------------------- Fotos: selector, editor y galería ------------------- */
function FotosPicker({ photos, busy, onAdd, onEdit, onRemove, onMain }){
  if(!photos.length) return (
    <button type="button" onClick={onAdd} className="w-full rounded-2xl mb-3 overflow-hidden flex items-center justify-center" style={{height:170,background:C.surface,border:`1.5px dashed ${C.line}`}}>
      {busy?<Loader2 className="animate-spin" color={C.brand}/>:<div className="text-center" style={{color:C.muted}}><Camera size={30} className="mx-auto"/><div className="text-sm font-semibold mt-1">Agregar foto</div><div className="text-[11px]">Hasta {MAX_FOTOS} fotos · las podés acomodar</div></div>}
    </button>);
  return (
    <div className="mb-3">
      <div className="relative rounded-2xl overflow-hidden" style={{aspectRatio:"4/3",background:C.surface}}>
        <img src={photos[0]} alt="Foto principal" className="w-full h-full object-cover"/>
        <span className="absolute top-2 left-2 text-[10px] font-extrabold px-2 py-1 rounded-full text-white" style={{background:"rgba(18,33,28,.75)"}}>★ Principal</span>
        <button type="button" onClick={()=>onEdit(0)} className="absolute bottom-2 right-2 px-3 py-2 rounded-full text-[12px] font-bold flex items-center gap-1.5 shadow" style={{background:"rgba(255,255,255,.95)",color:C.ink}}><Crosshair size={14} color={C.brand}/> Acomodar</button>
      </div>
      <div className="grid grid-cols-3 gap-2 mt-2">
        {photos.map((ph,i)=>(
          <div key={i} className="relative rounded-xl overflow-hidden" style={{aspectRatio:"4/3",boxShadow:i===0?`0 0 0 2px ${C.brand}`:"none"}}>
            <button type="button" onClick={()=>onEdit(i)} className="w-full h-full" aria-label={`Acomodar foto ${i+1}`}><img src={ph} alt="" className="w-full h-full object-cover"/></button>
            <button type="button" onClick={()=>onRemove(i)} aria-label={`Quitar foto ${i+1}`} className="absolute top-1 right-1 w-6 h-6 rounded-full flex items-center justify-center" style={{background:"rgba(18,33,28,.75)"}}><X size={13} color="#fff"/></button>
            {i>0&&<button type="button" onClick={()=>onMain(i)} aria-label="Usar como principal" className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-0.5" style={{background:"rgba(255,255,255,.95)",color:C.ink}}><Star size={9}/> Principal</button>}
          </div>))}
        {photos.length<MAX_FOTOS&&<button type="button" onClick={onAdd} className="rounded-xl flex flex-col items-center justify-center" style={{aspectRatio:"4/3",background:C.surface,border:`1.5px dashed ${C.line}`,color:C.muted}}>{busy?<Loader2 size={18} className="animate-spin" color={C.brand}/>:<><Plus size={18}/><span className="text-[10px] font-semibold">{photos.length}/{MAX_FOTOS}</span></>}</button>}
      </div>
      <p className="text-[11px] mt-1.5" style={{color:C.muted}}>Tocá una foto para acomodarla. La principal es la que se ve en las tarjetas.</p>
    </div>);
}

/* Editor de encuadre: arrastrar para mover, pellizcar / rueda / barra para acercar, girar. */
function FotoEditor({ src, onDone, onCancel, flash }){
  const boxRef=useRef(); const [img,setImg]=useState(null); const [bw,setBw]=useState(320);
  const [v,setV]=useState({s:1,x:0,y:0}); const ptrs=useRef(new Map()); const ini=useRef(null); const [saving,setSaving]=useState(false);
  useEffect(()=>{ const im=new Image(); if(/^https?:/.test(src))im.crossOrigin="anonymous"; im.onload=()=>setImg(im); im.onerror=()=>{flash&&flash("No se pudo abrir la foto.");onCancel();}; im.src=src; },[src]);
  useEffect(()=>{ const m=()=>boxRef.current&&setBw(boxRef.current.clientWidth); m(); window.addEventListener("resize",m); return ()=>window.removeEventListener("resize",m); },[]);
  useEffect(()=>{ const prev=document.body.style.overflow; document.body.style.overflow="hidden"; return ()=>{document.body.style.overflow=prev;}; },[]);
  const bh=bw*FOTO_H/FOTO_W;
  const cover=img?Math.max(bw/img.width,bh/img.height):1;
  const fix=(n)=>{ if(!img)return n; const s=Math.min(4,Math.max(1,n.s)); const sc=cover*s; const mx=Math.max(0,(img.width*sc-bw)/2), my=Math.max(0,(img.height*sc-bh)/2); return {s,x:Math.min(mx,Math.max(-mx,n.x)),y:Math.min(my,Math.max(-my,n.y))}; };
  const snap=()=>{ const pts=[...ptrs.current.values()]; ini.current={v,pts}; };
  const down=(e)=>{ e.currentTarget.setPointerCapture&&e.currentTarget.setPointerCapture(e.pointerId); ptrs.current.set(e.pointerId,{x:e.clientX,y:e.clientY}); snap(); };
  const up=(e)=>{ ptrs.current.delete(e.pointerId); snap(); };
  const move=(e)=>{ if(!ptrs.current.has(e.pointerId)||!ini.current)return; ptrs.current.set(e.pointerId,{x:e.clientX,y:e.clientY}); const pts=[...ptrs.current.values()], a=ini.current;
    if(pts.length===1&&a.pts.length===1){ setV(fix({...a.v,x:a.v.x+pts[0].x-a.pts[0].x,y:a.v.y+pts[0].y-a.pts[0].y})); }
    else if(pts.length>=2&&a.pts.length>=2){ const d=(p)=>Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)||1; const mid=(p)=>({x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2}); const r=d(pts)/d(a.pts); const m0=mid(a.pts),m1=mid(pts); setV(fix({s:a.v.s*r,x:a.v.x*r+m1.x-m0.x,y:a.v.y*r+m1.y-m0.y})); } };
  const wheel=(e)=>{ const r=e.deltaY<0?1.08:1/1.08; setV(o=>fix({s:o.s*r,x:o.x*r,y:o.y*r})); };
  const zoomTo=(s)=>setV(o=>{ const r=s/o.s; return fix({s,x:o.x*r,y:o.y*r}); });
  const girar=()=>{ if(!img)return; const cv=document.createElement("canvas"); cv.width=img.height; cv.height=img.width; const x=cv.getContext("2d"); x.translate(cv.width/2,cv.height/2); x.rotate(Math.PI/2); x.drawImage(img,-img.width/2,-img.height/2); const im=new Image(); im.onload=()=>{setImg(im);setV({s:1,x:0,y:0});}; try{ im.src=cv.toDataURL("image/jpeg",0.9); }catch{ flash&&flash("No se pudo girar esta foto."); } };
  const listo=()=>{ if(!img)return; setSaving(true); try{ const k=FOTO_W/bw, sc=cover*v.s*k; const cv=document.createElement("canvas"); cv.width=FOTO_W; cv.height=FOTO_H; const x=cv.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,FOTO_W,FOTO_H); x.imageSmoothingQuality="high"; const w=img.width*sc,h=img.height*sc; x.drawImage(img,FOTO_W/2+v.x*k-w/2,FOTO_H/2+v.y*k-h/2,w,h); onDone(cv.toDataURL("image/jpeg",0.8)); }catch{ setSaving(false); flash&&flash("No se pudo guardar el encuadre."); } };
  const sc=cover*v.s;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4" style={{background:"rgba(10,18,15,.88)"}} role="dialog" aria-modal="true" aria-label="Acomodar foto">
      <div className="w-full max-w-md rounded-3xl p-4" style={{background:C.surface}}>
        <div className="font-extrabold text-[16px]">Acomodá la foto</div>
        <div className="text-[12px] mb-3" style={{color:C.muted}}>Arrastrá para mover y pellizcá (o usá la barra) para acercar. Que se vea bien la carita y el cuerpo.</div>
        <div ref={boxRef} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={wheel} className="relative w-full overflow-hidden rounded-2xl select-none" style={{aspectRatio:`${FOTO_W}/${FOTO_H}`,background:"#12211C",touchAction:"none",cursor:"grab"}}>
          {img?<img src={img.src} alt="" draggable={false} style={{position:"absolute",left:"50%",top:"50%",width:img.width*sc,height:img.height*sc,maxWidth:"none",transform:`translate(calc(-50% + ${v.x}px), calc(-50% + ${v.y}px))`,pointerEvents:"none"}}/>:<div className="absolute inset-0 flex items-center justify-center"><Loader2 className="animate-spin" color="#fff"/></div>}
          <div className="absolute inset-0 pointer-events-none" style={{backgroundImage:"linear-gradient(to right, rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.35) 1px, transparent 1px)",backgroundSize:"33.333% 33.333%",backgroundPosition:"-1px -1px"}}/>
        </div>
        <div className="flex items-center gap-3 mt-3">
          <ZoomIn size={18} color={C.muted}/>
          <input type="range" min="1" max="4" step="0.01" value={v.s} onChange={e=>zoomTo(+e.target.value)} className="flex-1" aria-label="Acercar"/>
          <button type="button" onClick={girar} className="w-10 h-10 rounded-full flex items-center justify-center" style={{background:C.brandSoft,color:C.brand}} aria-label="Girar foto"><RotateCw size={18}/></button>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-4">
          <button type="button" onClick={onCancel} className="py-3 rounded-2xl font-bold" style={{background:C.surface,border:`1px solid ${C.line}`}}>Cancelar</button>
          <button type="button" onClick={listo} disabled={!img||saving} className="py-3 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:C.brand,opacity:(!img||saving)?.6:1}}>{saving?<Loader2 size={16} className="animate-spin"/>:<Check size={16}/>} Listo</button>
        </div>
      </div>
    </div>);
}

/* Galería de la ficha: fotos completas (sin recortar), se pasan deslizando. */
function Galeria({ post, h=300 }){
  const fotos=fotosDe(post); const [i,setI]=useState(0); const ref=useRef();
  if(!fotos.length) return <Thumb post={post} h={h}/>;
  const onScroll=()=>{ const el=ref.current; if(el)setI(Math.round(el.scrollLeft/Math.max(1,el.clientWidth))); };
  const ir=(k)=>{ const el=ref.current; if(el)el.scrollTo({left:k*el.clientWidth,behavior:"smooth"}); };
  const nombre=post.petName||post.species||"mascota";
  return (
    <div className="relative">
      <div ref={ref} onScroll={onScroll} className="flex overflow-x-auto" style={{height:h,scrollSnapType:"x mandatory",scrollbarWidth:"none"}}>
        {fotos.map((f,k)=>(
          <div key={k} className="relative shrink-0 w-full h-full overflow-hidden" style={{scrollSnapAlign:"center",background:"#12211C"}}>
            <img src={f} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover" style={{filter:"blur(18px)",transform:"scale(1.2)",opacity:.6}}/>
            <img src={f} alt={`${TYPE[post.type]?TYPE[post.type].label:"Mascota"}: ${nombre}${fotos.length>1?` (foto ${k+1} de ${fotos.length})`:""}`} loading={k?"lazy":"eager"} className="relative w-full h-full object-contain"/>
          </div>))}
      </div>
      {post.demo&&<span className="absolute top-14 left-3 text-[9px] font-extrabold px-1.5 py-0.5 rounded-md" style={{background:"rgba(18,33,28,.75)",color:"#fff"}}>DEMO</span>}
      {fotos.length>1&&<div className="absolute bottom-3 right-3 flex items-center gap-1.5 px-2 py-1.5 rounded-full" style={{background:"rgba(18,33,28,.6)"}}>{fotos.map((_,k)=><button key={k} type="button" onClick={()=>ir(k)} aria-label={`Ver foto ${k+1}`} className="rounded-full" style={{width:k===i?16:7,height:7,background:k===i?"#fff":"rgba(255,255,255,.55)",transition:"width .2s"}}/>)}</div>}
    </div>);
}

/* ------------------------------ Publicar --------------------------------- */
function NewView(props){ useEffect(()=>{ const t=setTimeout(()=>{ cargarDetector(); },1500); return ()=>clearTimeout(t); },[]); return <NewViewInner {...props}/>; }
function NewViewInner({ type, setType, onSubmit, go, flash, editPost, misMascotas=[], esAdmin=false }){
  const [fotoUrl,setFotoUrl]=useState("");
  const fotoDesdeEnlace=async()=>{ const u=fotoUrl.trim(); if(!u)return; setBusy(true); try{ const r=await fetch(`/api/img?u=${encodeURIComponent(u)}`); if(!r.ok)throw new Error(); const b=await r.blob(); const src=await compressImage(new File([b],"foto.jpg",{type:b.type||"image/jpeg"}),1600,0.85); setFotoUrl(""); if(photos.length>=MAX_FOTOS){flash(`Máximo ${MAX_FOTOS} fotos.`);}else setEditor({src,idx:photos.length}); }catch{ flash("No se pudo traer esa foto. Usá el enlace de la imagen de Facebook."); } setBusy(false); };
  const editing=!!editPost; const t=TYPE[editing?editPost.type:type];
  const init = editing ? { petName:editPost.petName||"", species:editPost.species||"perro", sex:editPost.sex||"", ageApprox:editPost.ageApprox||"", color:editPost.color||"", features:editPost.features||"", date:editPost.date||new Date().toISOString().slice(0,10), time:editPost.time||"", place:editPost.place||"", zona:editPost.zona||"Posadas", barrio:editPost.barrio||"", cp:editPost.cp||"", description:editPost.description||"", phone:editPost.phone||editPost.whatsapp||"", whatsapp:editPost.whatsapp||"", reward:editPost.reward||"", mascotaCodigo:editPost.mascotaCodigo||"", fbUrl:editPost.fbUrl||"" }
    : { petName:"", species:"", sex:"", ageApprox:"", color:"", features:"", date:new Date().toISOString().slice(0,10), time:"", place:"", zona:"Posadas", barrio:"", cp:"3300", description:"", phone:"", whatsapp:"", reward:"", mascotaCodigo:"", fbUrl:"" };
  const [f,setF]=useState(init);const [photos,setPhotos]=useState(editing?fotosDe(editPost):[]);const photo=photos[0]||null;const [editor,setEditor]=useState(null);const [coords,setCoords]=useState(editing&&editPost.preciseLocation?{lat:editPost.lat,lng:editPost.lng}:null);const [precise,setPrecise]=useState(editing?!!editPost.preciseLocation:false);const [locMode,setLocMode]=useState("barrio");const [busy,setBusy]=useState(false);const [saving,setSaving]=useState(false);const [done,setDone]=useState(null);const fileRef=useRef();
  const curType=editing?editPost.type:type;const set=(k,v)=>setF(s=>({...s,[k]:v}));
  // Para "Perdí mi mascota": ofrecer elegir una mascota registrada y autocompletar
  const hayRegistradas = curType==="lost" && !editing && misMascotas.length>0;
  const [mostrarSelector,setMostrarSelector]=useState(hayRegistradas);
  const elegirMascota=(m)=>{
    setF(s=>({...s, petName:m.pet_name||m.petName||"", species:m.species||"perro", sex:m.sex||"", color:m.color||"", features:m.features||"", zona:m.zona||"Posadas", cp:zonaCP(m.zona||"Posadas"), phone:digits(m.phone)||"", whatsapp:digits(m.whatsapp||m.phone)||"", mascotaCodigo:m.codigo||"" }));
    if(m.photo)setPhotos([m.photo]);
    setMostrarSelector(false);
    flash(`Datos de ${m.pet_name||m.petName||"tu mascota"} cargados ✓`);
  };
  const onFile=async(e)=>{const file=e.target.files&&e.target.files[0];e.target.value="";const err=validateImage(file);if(err){flash(err);return;}if(photos.length>=MAX_FOTOS){flash(`Podés subir hasta ${MAX_FOTOS} fotos.`);return;}setBusy(true);try{const src=await compressImage(file,1600,0.85);setEditor({src,idx:photos.length});}catch{flash("No se pudo procesar la imagen.");}setBusy(false);};
  const guardarEncuadre=(dataUrl)=>{ const idx=editor.idx; setPhotos(prev=>{ const n=[...prev]; n[idx]=dataUrl; return n.filter(Boolean).slice(0,MAX_FOTOS); }); setEditor(null); flash("Foto lista ✓"); };
  const quitarFoto=(i)=>setPhotos(prev=>prev.filter((_,k)=>k!==i));
  const hacerPrincipal=(i)=>setPhotos(prev=>[prev[i],...prev.filter((_,k)=>k!==i)]);
  const useGps=()=>{ if(!navigator.geolocation){flash("El navegador no permite geolocalización.");return;} setLocMode("gps"); navigator.geolocation.getCurrentPosition(p=>{setCoords({lat:+p.coords.latitude.toFixed(6),lng:+p.coords.longitude.toFixed(6)});setPrecise(true);flash("Ubicación tomada ✓");},()=>flash("No pudimos obtener tu ubicación.")); };
  const barrioCoords=()=>{ if(f.zona==="Posadas"&&f.barrio&&BARRIOS[f.barrio]){const b=BARRIOS[f.barrio];return {lat:b[0],lng:b[1]};} const z=coordDe(f.zona);return {lat:z[0],lng:z[1]}; };
  const fbOk=esAdmin&&esLinkFb(f.fbUrl);
  const telOk=telValido(f.phone)||(fbOk&&!f.phone);
  // Qué falta para poder publicar (se muestra debajo del botón)
  const faltan=[ (!photo&&curType!=="seen")&&"una foto", (!f.species&&curType!=="seen")&&"la especie", !f.color&&"el color", !f.zona&&"la zona", !telOk&&(esAdmin?"un WhatsApp válido o el link de Facebook":"un WhatsApp válido") ].filter(Boolean);
  const listaFaltan=faltan.length>1?faltan.slice(0,-1).join(", ")+" y "+faltan[faltan.length-1]:faltan[0]||"";
  const canSubmit=faltan.length===0;
  const submit=async()=>{
    if(!canSubmit){flash(`Para publicar falta: ${listaFaltan}.`);return;}
    setSaving(true);const c=coords||barrioCoords();
    const fields={ petName:clean(f.petName,40), species:f.species, sex:f.sex, ageApprox:clean(f.ageApprox,20), color:clean(f.color,80), features:clean(f.features,120), date:f.date, time:f.time, place:clean(f.place,80), zona:f.zona, barrio:f.barrio, cp:clean(f.cp,10), description:cleanText(f.description,600), phone:telValido(f.phone)?telLocal(f.phone):"", whatsapp:telValido(f.phone)?telLocal(f.phone):"", reward:clean(f.reward,40), lat:c.lat, lng:c.lng, preciseLocation:precise, photo, photos, mascotaCodigo:f.mascotaCodigo||"", fbUrl:esLinkFb(f.fbUrl)?f.fbUrl.trim():"" };
    const saved = editing ? await onSubmit({__edit:true,id:editPost.id,fields}) : await onSubmit({...fields,type:curType});
    setSaving(false);
    if(!saved){return;}
    if(editing)go("detail",{post:saved}); else setDone(saved);
  };
  if(done)return <PublishedView post={done} go={go} flash={flash}/>;
  if(mostrarSelector){
    return (<div className="px-4 pb-6">
      <Title back={()=>go("home")} title="¿Cuál se perdió?" tag="FUNCIONAL"/>
      <div className="rounded-2xl p-3 mb-4 text-[12px] flex gap-2" style={{background:TYPE.lost.soft,color:C.ink}}><Sparkles size={16} className="shrink-0 mt-0.5" style={{color:TYPE.lost.dot}}/><span>Elegí una de tus mascotas registradas y cargamos sus datos solos. Solo vas a agregar dónde y cuándo se perdió.</span></div>
      <div className="space-y-2.5">
        {misMascotas.map(m=>(
          <button key={m.id} onClick={()=>elegirMascota(m)} className="w-full rounded-2xl p-3 flex items-center gap-3 text-left" style={{background:C.surface,border:`1px solid ${C.line}`}}>
            {m.photo? <img src={m.photo} alt="" className="w-14 h-14 rounded-xl object-cover"/> : <div className="w-14 h-14 rounded-xl flex items-center justify-center" style={{background:C.brandSoft}}>🐾</div>}
            <div className="flex-1 min-w-0"><div className="font-bold text-sm">{m.pet_name||m.petName}</div><div className="text-[11px]" style={{color:C.muted}}>{m.species}{m.color?" · "+m.color:""}</div></div>
            <ChevronRight size={18} color={C.muted}/>
          </button>
        ))}
      </div>
      <button onClick={()=>setMostrarSelector(false)} className="mt-4 w-full py-3 rounded-2xl font-bold" style={{background:C.surface,border:`1px solid ${C.line}`}}>No está registrada / cargar desde cero</button>
    </div>);
  }
  return (
    <div className="px-4 pb-6">
      <Title back={()=>go(editing?"detail":"home",editing?{post:editPost}:undefined)} title={editing?"Editar publicación":"Publicar"} tag="FUNCIONAL"/>
      {!editing&&<div className="grid grid-cols-3 gap-2 mb-4">{Object.entries(TYPE).map(([k,v])=><button key={k} onClick={()=>setType(k)} className="py-2.5 rounded-xl text-xs font-bold" style={{background:type===k?v.dot:C.surface,color:type===k?"#fff":C.muted,border:`1px solid ${type===k?v.dot:C.line}`}}>{v.ico} {v.label}</button>)}</div>}
      {curType==="lost"&&!editing&&misMascotas.length>0&&<button onClick={()=>setMostrarSelector(true)} className="w-full mb-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5" style={{background:C.brandSoft,color:C.brandDeep}}><PawPrint size={14}/> Elegir una de mis mascotas registradas</button>}
      <div className="rounded-2xl p-3 mb-4 text-[12px] flex gap-2" style={{background:t.soft,color:C.ink}}><Sparkles size={16} className="shrink-0 mt-0.5" style={{color:t.dot}}/><span>{curType==="found"?"No publiques datos privados que identifiquen al dueño sin verificar primero su identidad.":"Publicá en menos de 2 minutos. Lo esencial: foto, ubicación y contacto."}</span></div>
      <FotosPicker photos={photos} busy={busy} onAdd={()=>fileRef.current&&fileRef.current.click()} onEdit={(i)=>setEditor({src:photos[i],idx:i})} onRemove={quitarFoto} onMain={hacerPrincipal}/>
      {editor&&<FotoEditor src={editor.src} onDone={guardarEncuadre} onCancel={()=>setEditor(null)} flash={flash}/>}
      <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden"/>
      {esAdmin&&<div className="flex gap-2 mb-3"><input value={fotoUrl} onChange={e=>setFotoUrl(e.target.value)} className="inp flex-1" placeholder="Admin: enlace de la imagen de Facebook" aria-label="Enlace de la imagen de Facebook"/><button type="button" onClick={fotoDesdeEnlace} className="px-3 rounded-xl text-[12px] font-bold text-white" style={{background:C.brand}}>Cargar</button></div>}
      <div className="rounded-2xl p-3 mb-4" style={{background:C.surface,border:`1px solid ${C.line}`}}>
        <div className="text-[12px] font-bold mb-2 flex items-center gap-1.5"><MapPinned size={15} color={C.brand}/> Ubicación</div>
        <div className="grid grid-cols-3 gap-2"><LocBtn on={locMode==="gps"} onClick={useGps} ico={<Navigation size={15}/>} label="Mi ubicación"/><LocBtn on={locMode==="pick"} onClick={()=>setLocMode("pick")} ico={<MapPin size={15}/>} label="En el mapa"/><LocBtn on={locMode==="barrio"} onClick={()=>{setLocMode("barrio");setCoords(null);setPrecise(false);}} ico={<ListChecks size={15}/>} label="Barrio/dirección"/></div>
        {locMode==="pick"&&<div className="mt-3"><GeoMap markers={[]} onPick={(lat,lng)=>{setCoords({lat,lng});setPrecise(true);}} picked={coords} height={240} locate/><p className="text-[11px] mt-1.5" style={{color:C.muted}}>Tocá el mapa para marcar dónde fue.</p></div>}
        {coords&&<div className="mt-2 text-[11px] flex items-center gap-1.5" style={{color:C.found}}><Check size={13}/> Coordenadas guardadas ({coords.lat.toFixed(4)}, {coords.lng.toFixed(4)})</div>}
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Field label="Localidad *"><select value={f.zona} onChange={e=>{const z=e.target.value; set("zona",z); set("cp",zonaCP(z)); if(z!=="Posadas")set("barrio","");}} className="inp">{ZONA_LIST.map(z=><option key={z}>{z}</option>)}</select></Field>
          <Field label="Código postal"><input value={f.cp} onChange={e=>set("cp",e.target.value)} className="inp" placeholder="Ej: 3300" inputMode="numeric"/></Field>
        </div>
        {f.zona==="Posadas" && <div className="mt-3"><Field label="Barrio (opcional)"><select value={f.barrio} onChange={e=>set("barrio",e.target.value)} className="inp"><option value="">— Elegir barrio —</option>{BARRIO_LIST.map(b=><option key={b}>{b}</option>)}</select></Field></div>}
        <div className="mt-2"><Field label={curType==="lost"?"Zona / referencia (visto por última vez)":"Zona / referencia"}><input value={f.place} onChange={e=>set("place",e.target.value)} className="inp" placeholder="Plaza, esquina, referencia…"/></Field></div>
      </div>
      <div className="space-y-3">
        {curType!=="found"&&<Field label="Nombre (si lo sabés)"><input value={f.petName} onChange={e=>set("petName",e.target.value)} className="inp" placeholder="Ej: Rocco"/></Field>}
        <div className="grid grid-cols-2 gap-3"><Field label="Especie *"><select value={f.species} onChange={e=>set("species",e.target.value)} className="inp"><option value="" disabled>Elegí…</option><option value="perro">🐕 Perro</option><option value="gato">🐈 Gato</option><option value="otro">🐾 Otro</option></select></Field><Field label="Sexo"><select value={f.sex} onChange={e=>set("sex",e.target.value)} className="inp"><option value="">—</option><option>Macho</option><option>Hembra</option></select></Field></div>
        <div className="grid grid-cols-2 gap-3"><Field label="Color *"><input value={f.color} onChange={e=>set("color",e.target.value)} className="inp" placeholder="Marrón y blanco"/></Field><Field label="Edad aprox."><input value={f.ageApprox} onChange={e=>set("ageApprox",e.target.value)} className="inp" placeholder="2 años"/></Field></div>
        <Field label="Características"><input value={f.features} onChange={e=>set("features",e.target.value)} className="inp" placeholder="Collar rojo, cicatriz, tímido…"/></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Fecha"><input type="date" value={f.date} onChange={e=>set("date",e.target.value)} className="inp"/></Field><Field label="Hora aprox."><input type="time" value={f.time} onChange={e=>set("time",e.target.value)} className="inp"/></Field></div>
        <Field label="Descripción"><textarea value={f.description} onChange={e=>set("description",e.target.value)} rows={3} className="inp" placeholder="Contá lo que pasó…"/></Field>
        {esAdmin&&<Field label="Link de la publicación de Facebook (admin)"><input inputMode="url" value={f.fbUrl} onChange={e=>set("fbUrl",e.target.value)} className="inp" placeholder="https://www.facebook.com/…"/>{f.fbUrl&&!esLinkFb(f.fbUrl)&&<div className="text-[11px] mt-1 font-semibold" style={{color:C.lost}}>Pegá el enlace completo del posteo de Facebook.</div>}{fbOk&&<div className="text-[11px] mt-1" style={{color:C.muted}}>Se va a mostrar el botón "Contactar en Facebook". El WhatsApp pasa a ser opcional: no publiques el número sin permiso de la persona.</div>}</Field>}
        <Field label={fbOk?"WhatsApp de contacto (opcional)":"WhatsApp de contacto *"}><input inputMode="tel" value={f.phone} onChange={e=>set("phone",e.target.value)} className="inp" placeholder="Ej: 3764 123456"/>{f.phone&&!telValido(f.phone)&&<div className="text-[11px] mt-1 font-semibold" style={{color:C.lost}}>Escribí el número con la característica, sin 0 ni 15. Ej: 3764 123456</div>}</Field>
        {curType==="lost"&&<Field label="Recompensa (opcional)"><input value={f.reward} onChange={e=>set("reward",e.target.value)} className="inp" placeholder="Ej: $20.000 (dejalo vacío si no hay)"/></Field>}
      </div>
      <button onClick={submit} disabled={saving} className="mt-5 w-full py-3.5 rounded-2xl font-bold text-white text-[15px] flex items-center justify-center gap-2" style={{background:canSubmit?t.dot:C.line}}>{saving&&<Loader2 size={18} className="animate-spin"/>}{editing?"Guardar cambios":"Publicar alerta"}</button>
      {!canSubmit&&<p className="text-[12px] mt-2 text-center font-semibold" style={{color:C.lost}}>Para publicar falta: {listaFaltan}.</p>}
    </div>
  );
}
function LocBtn({ on, onClick, ico, label }){ return <button onClick={onClick} className="py-2.5 rounded-xl text-[11px] font-bold flex flex-col items-center gap-1" style={{background:on?C.brandSoft:C.bg,color:on?C.brandDeep:C.muted,border:`1px solid ${on?C.brand:C.line}`}}>{ico}{label}</button>; }
function Field({ label, children }){ return <label className="block"><span className="text-[12px] font-semibold" style={{color:C.muted}}>{label}</span><div className="mt-1">{children}</div></label>; }
function PublishedView({ post, go, flash }){
  return (<div className="px-4 pt-8 text-center"><div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center" style={{background:C.brandSoft}}><Check size={32} color={C.brand}/></div><h2 className="text-xl font-extrabold mt-3">Tu alerta fue publicada 🎉</h2><p className="text-sm mt-1" style={{color:C.muted}}>Compartila para que llegue a más vecinos.</p><div className="rounded-2xl overflow-hidden mt-5 text-left" style={{background:C.surface,border:`1px solid ${C.line}`}}><Thumb post={post} h={150}/><div className="p-3"><div className="font-bold">{tituloPost(post)}</div><div className="text-[12px]" style={{color:C.muted}}>{ubicTxt(post)} · {post.date}</div></div></div><button onClick={()=>go("share",{post})} className="mt-4 w-full py-3.5 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:C.brand}}><Share2 size={18}/> Compartir alerta</button><button onClick={()=>go("detail",{post})} className="mt-2 w-full py-3 rounded-2xl font-bold text-white" style={{background:C.ink}}>Ver publicación</button><button onClick={()=>go("home")} className="mt-2 w-full py-3 rounded-2xl font-bold" style={{background:C.surface,border:`1px solid ${C.line}`}}>Volver al inicio</button></div>);
}

/* -------------------------------- Detalle -------------------------------- */
function DetailView({ post, all, go, setStatus, flash, onReport, user, onDelete }){
  const t=TYPE[post.type],st=STATUS[post.status];
  const [shareOpen,setShareOpen]=useState(false);
  const owner = !post.demo && user && post.owner_id && post.owner_id===user.id;
  const canManage = owner || isAdmin(user);
  const matches=useMemo(()=>post.status!=="reunited"?MatchEngine.rank(post,all):[],[post,all]);
  useEffect(()=>{ if(!post.demo)registrarEvento("ver_publicacion",{post_id:post.id,barrio:post.barrio}); },[post.id]);
  const wa=()=>{registrarEvento("contacto_whatsapp",{post_id:post.id,barrio:post.barrio});const est=post.type==="lost"?"🔴 PERDIDA":post.type==="found"?"🟢 ENCONTRADA":"🟡 VISTA";const esp=post.species&&post.species!=="otro"?post.species:"mascota";const quien=post.petName?`${post.petName} (${esp})`:esp.charAt(0).toUpperCase()+esp.slice(1);const msg=`Hola 👋 Te escribo por tu publicación en Mascotas Perdidas Misiones:\n${est}: ${quien} en ${ubicTxt(post)}\n${linkPost(post)}\n\nCreo que tengo información que te puede servir.`;window.open(`https://wa.me/${waNum(post.whatsapp)}?text=${encodeURIComponent(msg)}`,"_blank");};
  return (
    <div>
      {shareOpen&&<ShareSheet post={post} flash={flash} onClose={()=>setShareOpen(false)}/>}
      <div className="relative"><Galeria post={post} h={300}/><button onClick={()=>go("home")} className="absolute top-3 left-3 w-10 h-10 rounded-full bg-white/95 flex items-center justify-center shadow"><ChevronLeft size={20}/></button><button onClick={()=>setShareOpen(true)} aria-label="Compartir" className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/95 flex items-center justify-center shadow"><Share2 size={18}/></button><div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-full text-white text-xs font-bold" style={{background:t.dot}}><Punto e={t.ico} borde/> {t.label}</div></div>
      <div className="px-4 -mt-4 relative">
        <div className="rounded-3xl p-4" style={{background:C.surface,border:`1px solid ${C.line}`}}>
          <div className="flex items-start justify-between"><div>{fmtLegajo(post)&&<div className="text-[11px] font-extrabold mb-0.5" style={{color:C.brand}}>Legajo {fmtLegajo(post)}</div>}<h2 className="text-xl font-extrabold">{tituloPost(post)}</h2><div className="text-[13px] flex items-center gap-1 mt-0.5" style={{color:C.muted}}><MapPin size={13}/> {ubicTxt(post)}{post.cp?` (CP ${post.cp})`:""} <span className="opacity-70">· aprox.</span></div></div>{st.label!==t.label&&<span className="px-2.5 py-1 rounded-full text-[11px] font-bold text-white" style={{background:st.color}}>{st.label}</span>}</div>
          <div className="flex gap-1.5 mt-1.5">{post.demo&&<span className="text-[10px] px-2 py-0.5 rounded-full font-bold" style={{background:"#EEF1F0",color:C.muted}}>DEMO</span>}<span className="text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1" style={{background:C.brandSoft,color:C.brand}}><Clock size={10}/> {timeAgo(post.createdAt)}</span></div>
          <div className="grid grid-cols-2 gap-2.5 mt-4"><Spec label="Especie" v={post.species}/><Spec label="Sexo" v={post.sex||"—"}/><Spec label="Color" v={post.color} plain/><Spec label="Edad" v={post.ageApprox||"—"}/><Spec label="Fecha" v={fechaAR(post.date)}/><Spec label="Hora" v={post.time||"—"}/></div>
          {post.features&&<p className="mt-3 text-sm"><b>Señas:</b> {post.features}</p>}
          {post.description&&<p className="mt-1.5 text-sm" style={{color:C.muted}}>{post.description}</p>}
          {post.reward&&!/^\s*(no|ninguna|sin|-|0)\s*$/i.test(post.reward)&&<div className="mt-3 inline-block px-3 py-1 rounded-full text-xs font-bold" style={{background:"#FFF3D6",color:"#8A6A0F"}}>Recompensa: {post.reward}</div>}
        </div>
        {post.fbUrl
          ? <div className="rounded-2xl p-3.5 mt-3 flex items-center gap-3" style={{background:C.surface,border:`1px solid ${C.line}`}}><FbIcon size={18} color="#1877F2"/><div className="flex-1"><div className="text-[12px] font-bold">Publicado originalmente en Facebook</div><div className="text-[11px]" style={{color:C.muted}}>Escribile a la persona en su publicación original.</div></div></div>
          : <div className="rounded-2xl p-3.5 mt-3 flex items-center gap-3" style={{background:C.surface,border:`1px solid ${C.line}`}}><Shield size={18} color={C.brand}/><div className="flex-1"><div className="text-[12px] font-bold">Contacto: {post.contactName}</div><div className="text-[11px]" style={{color:C.muted}}>{maskPhone(post.whatsapp)} — protegido</div></div></div>}
        {post.fbUrl&&<div className="mt-3 rounded-2xl overflow-hidden flex justify-center" style={{background:C.surface,border:`1px solid ${C.line}`}}><iframe title="Publicación original en Facebook" src={`https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(post.fbUrl)}&show_text=true&width=500`} width="100%" height="520" style={{border:"none",overflow:"hidden",maxWidth:500}} scrolling="no" frameBorder="0" loading="lazy" allow="encrypted-media"></iframe></div>}
        {post.fbUrl&&<a href={post.fbUrl} target="_blank" rel="noreferrer" onClick={()=>registrarEvento("contacto_facebook",{post_id:post.id,barrio:post.barrio})} className="mt-3 w-full py-3.5 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:"#1877F2"}}><FbIcon size={18} color="#fff"/> Contactar en Facebook</a>}
        {telValido(post.whatsapp)&&<button onClick={wa} className="mt-3 w-full py-3.5 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:C.found}}><Phone size={18}/> Contactar por WhatsApp</button>}

        {matches.length>0&&(<div className="mt-4"><div className="flex items-center gap-2 font-extrabold text-sm"><Sparkles size={16} color={C.reunited}/> Posibles coincidencias <Tag t="PARCIAL"/></div><p className="text-[11px] mb-2" style={{color:C.muted}}>Sugerencias por foto y características. No es una identificación segura: confirmá con quien publicó.</p><div className="space-y-2">{matches.map(({post:p,score,distanceKm,ago,visualScore})=>(<button key={p.id} onClick={()=>go("detail",{post:p})} className="w-full flex items-center gap-3 p-2.5 rounded-2xl text-left" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="w-14 h-14 rounded-xl overflow-hidden shrink-0"><Thumb post={p} h={56}/></div><div className="flex-1 min-w-0"><div className="text-[10px] font-bold" style={{color:TYPE[p.type].dot}}><Punto e={TYPE[p.type].ico}/> Posible coincidencia · {TYPE[p.type].label}</div><div className="font-bold text-sm truncate">{p.petName||p.species} · {ubicTxt(p)}</div><div className="text-[11px] flex items-center gap-2" style={{color:C.muted}}>{distanceKm!=null&&<span className="flex items-center gap-0.5"><Ruler size={10}/> {distanceKm<0.2?"misma zona":`${distanceKm.toFixed(1)} km`}</span>}<span className="flex items-center gap-0.5"><Clock size={10}/> {timeAgo(ago)}</span></div></div><div className="text-right shrink-0"><div className="font-extrabold text-[12px]" style={{color:C.reunited}}>{parecido(score)}</div>{visualScore!=null&&visualScore>=70&&<div className="text-[10px] font-bold" style={{color:C.reunited}}>📸 foto muy similar</div>}</div></button>))}</div></div>)}

        {canManage&&(<div className="mt-4 rounded-2xl p-3.5" style={{background:C.surface,border:`1px solid ${C.line}`}}>
          <div className="text-[12px] font-bold mb-2">Gestionar {owner?"(tu publicación)":"(admin)"}</div>
          <div className="grid grid-cols-2 gap-2 mb-2">{owner&&!post.demo&&<button onClick={()=>go("new",{edit:post})} className="py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1" style={{background:C.brandSoft,color:C.brandDeep}}><Pencil size={13}/> Editar</button>}<button onClick={()=>{ if(typeof window!=="undefined"&&!window.confirm("¿Seguro que querés eliminar esta publicación? No se puede deshacer.")) return; onDelete(post.id);go("home");}} className="py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1" style={{background:"#FBE7E7",color:C.lost}}><Trash2 size={13}/> Eliminar</button></div>
          <div className="text-[11px] font-semibold mb-1" style={{color:C.muted}}>Cambiar estado</div>
          <div className="grid grid-cols-2 gap-2">{Object.entries(STATUS).map(([k,v])=><button key={k} onClick={()=>setStatus(post,k)} className="py-2 rounded-xl text-xs font-bold" style={{background:post.status===k?v.color:C.bg,color:post.status===k?"#fff":C.muted,border:`1px solid ${post.status===k?v.color:C.line}`}}>{v.label}</button>)}</div>
          {post.recoveredAt&&<div className="mt-2 text-[11px] flex items-center gap-1.5" style={{color:C.found}}><Check size={12}/> Recuperada el {new Date(post.recoveredAt).toLocaleDateString("es-AR")}</div>}
        </div>)}

        <button onClick={onReport} className="mt-3 mb-2 w-full py-2.5 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5" style={{color:C.muted,border:`1px solid ${C.line}`}}><Flag size={13}/> Reportar publicación</button>
      </div>
    </div>
  );
}
function Spec({ label, v, plain=false }){ return <div className="rounded-xl px-3 py-2" style={{background:C.bg}}><div className="text-[10px] font-semibold" style={{color:C.muted}}>{label}</div><div className={`text-sm font-bold ${plain?"first-letter:uppercase":"capitalize"}`}>{v}</div></div>; }

/* ------------------------- Compartir (tarjeta) --------------------------- */
/* Genera el afiche "SE BUSCA" como imagen (canvas) y lo comparte o descarga */
function fechaAfiche(d){ const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(d||"")); return m?`${m[3]}/${m[2]}/${m[1]}`:(d||"-"); }
async function generarAfiche(post){
  const W=1080, H=1350, dpr=1;
  const cv=document.createElement("canvas"); cv.width=W; cv.height=H;
  const x=cv.getContext("2d");
  const col = post.type==="lost"?"#E23B3B":post.type==="found"?"#159A5A":"#E19A0C";
  const label = post.type==="lost"?"MASCOTA PERDIDA":post.type==="found"?"MASCOTA ENCONTRADA":"MASCOTA VISTA";
  const titulo = post.type==="lost"?"SE BUSCA":post.type==="found"?"¿ES TUYO?":"BUSCAMOS A SU FAMILIA";
  const contactoTxt = post.type==="lost"?"Si la viste, comunicate:":post.type==="found"?"¿Es tu mascota? Comunicate:":"Si sabés de quién es, comunicate:";
  // Fondo
  x.fillStyle="#FFFFFF"; x.fillRect(0,0,W,H);
  x.strokeStyle=col; x.lineWidth=10; x.strokeRect(24,24,W-48,H-48);
  // Encabezado
  x.fillStyle=col; x.fillRect(24,24,W-48,150);
  x.fillStyle="#FFFFFF"; x.textAlign="center"; let fsT=70; do{ x.font="800 "+fsT+"px sans-serif"; fsT-=2; }while(x.measureText(titulo).width>W-120 && fsT>30);
  x.fillText(titulo,W/2,100);
  x.font="700 30px sans-serif"; x.fillText(label,W/2,152);
  // Foto
  const boxY=200,boxH=560;
  const drawResto=()=>{
    if(post.legajo){ x.fillStyle=col; x.textAlign="center"; x.font="700 32px sans-serif"; x.fillText("Legajo "+fmtLegajo(post),W/2,boxY+boxH+42); }
    x.fillStyle="#12211C"; x.textAlign="center"; x.font="800 72px sans-serif";
    x.fillText((post.petName||post.species||"").toUpperCase(),W/2,boxY+boxH+108);
    const rows=[["Especie",(post.species||"")+(post.sex?" · "+post.sex:"")],["Color",post.color||"-"],["Zona",ubicTxt(post)],["Fecha",fechaAfiche(post.date)]];
    if(post.features)rows.push(["Señas",post.features]);
    let ry=boxY+boxH+168;
    x.font="400 36px sans-serif";
    rows.forEach(([k,v])=>{
      x.textAlign="left"; x.fillStyle="#5F726B"; x.font="700 36px sans-serif"; x.fillText(k+":",90,ry);
      x.textAlign="right"; x.fillStyle="#12211C"; x.font="400 36px sans-serif";
      let val=String(v); if(val.length>26)val=val.slice(0,25)+"…";
      x.fillText(val,W-90,ry); ry+=58;
    });
    // Contacto
    const cy=H-230;
    x.fillStyle="#159A5A"; x.beginPath(); x.roundRect(90,cy,W-180,110,16); x.fill();
    x.fillStyle="#FFFFFF"; x.textAlign="center"; x.font="600 34px sans-serif";
    x.fillText(contactoTxt,W/2,cy+45);
    // Número de WhatsApp: ajustar tamaño para que SIEMPRE entre completo
    const tel=(post.whatsapp||post.phone||"").toString().trim();
    const numTxt=tel?("WhatsApp "+tel):"Escribinos por Facebook o Instagram";
    let numFont=44; x.font="800 "+numFont+"px sans-serif";
    const maxAncho=W-220;
    while(x.measureText(numTxt).width>maxAncho && numFont>22){ numFont-=2; x.font="800 "+numFont+"px sans-serif"; }
    x.fillText(numTxt,W/2,cy+90);
    // QR de la mascota registrada (si la publicación vino de una mascota con QR)
    if(post.mascotaCodigo){
      try{
        const qurl=`${SITE_URL}/?m=${post.mascotaCodigo}`;
        const qcv=document.createElement("canvas"); drawQROnCanvas(qcv,qurl,180,"#000000","#FFFFFF");
        const qx=W-250, qy=cy-70;
        x.fillStyle="#FFFFFF"; x.fillRect(qx-8,qy-8,180+16,180+16);
        x.drawImage(qcv,qx,qy,180,180);
        x.fillStyle="#12211C"; x.textAlign="center"; x.font="700 22px sans-serif"; x.fillText("Escaneá",qx+90,qy+205); x.fillText("para avisar",qx+90,qy+230);
      }catch(e){}
    }
    // Marca
    x.fillStyle="#0E7C6B"; x.font="800 36px sans-serif"; x.fillText("🐾 MASCOTAS PERDIDAS MISIONES",W/2,H-90);
    x.fillStyle="#5F726B"; x.font="400 26px sans-serif"; x.fillText(SITE_HOST,W/2,H-55);
  };
  // dibujar foto o emoji
  await new Promise((res)=>{
    if(post.photo){
      const img=new Image(); img.crossOrigin="anonymous";
      img.onload=()=>{ // foto completa ("contain") sobre fondo difuminado: nunca se corta al animal
        const bx=80, bw=W-160;
        x.save(); x.beginPath(); x.roundRect(bx,boxY,bw,boxH,20); x.clip();
        x.fillStyle="#1F2A26"; x.fillRect(bx,boxY,bw,boxH);
        const rc=Math.max(bw/img.width,boxH/img.height);
        try{ x.filter="blur(28px)"; }catch(e){}
        x.globalAlpha=0.85; x.drawImage(img,bx+bw/2-img.width*rc/2,boxY+boxH/2-img.height*rc/2,img.width*rc,img.height*rc);
        x.filter="none"; x.globalAlpha=1;
        const r=Math.min(bw/img.width,boxH/img.height);
        const iw=img.width*r, ih=img.height*r;
        x.drawImage(img,bx+bw/2-iw/2,boxY+boxH/2-ih/2,iw,ih); x.restore(); res();
      };
      img.onerror=()=>{ x.fillStyle=col+"22"; x.beginPath(); x.roundRect(80,boxY,W-160,boxH,20); x.fill(); x.font="220px serif"; x.textAlign="center"; x.fillText(post.emoji||"🐾",W/2,boxY+boxH/2+70); res(); };
      img.src=post.photo;
    } else { x.fillStyle=col+"22"; x.beginPath(); x.roundRect(80,boxY,W-160,boxH,20); x.fill(); x.font="220px serif"; x.textAlign="center"; x.fillText(post.emoji||"🐾",W/2,boxY+boxH/2+70); res(); }
  });
  drawResto();
  return cv;
}

function useCompartirPost(post, flash){
  const t=TYPE[post.type];const link=linkPost(post);
  const [gen,setGen]=useState(false);
  const frase = fraseCompartir(post);
  const text=`${t.ico} ${t.label.toUpperCase()}: ${post.petName||post.species} en ${ubicTxt(post)}. ${frase} 🐾 ${link}`;
  const share=(net)=>{ if(net==="wa")window.open(`https://wa.me/?text=${encodeURIComponent(text)}`,"_blank"); else if(net==="fb")window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}&quote=${encodeURIComponent(text)}`,"_blank"); else if(net==="native"){if(navigator.share)navigator.share({title:"Mascotas Perdidas Misiones",text,url:link}).catch(()=>{});else{navigator.clipboard&&navigator.clipboard.writeText(text);flash("Copiado.");}} else {navigator.clipboard&&navigator.clipboard.writeText(text);flash("Texto copiado.");} };
  const afiche=async(modo)=>{
    setGen(true);
    try{
      const cv=await generarAfiche(post);
      const blob=await new Promise(r=>cv.toBlob(r,"image/png",0.92));
      const file=new File([blob],`mascota-${post.petName||post.id}.png`,{type:"image/png"});
      let compartido=false;
      if(modo==="share" && navigator.canShare && navigator.canShare({files:[file]})){
        try{ await navigator.share({files:[file],title:"Mascotas Perdidas Misiones",text}); compartido=true; }
        catch(err){ if(err&&err.name==="AbortError"){ compartido=true; } }
      }
      if(!compartido){
        const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download=file.name; a.click(); URL.revokeObjectURL(url);
        flash("Afiche descargado ✓");
      }
    }catch(e){ flash("No se pudo generar el afiche."); }
    setGen(false);
  };
  return { t, link, gen, frase, text, share, afiche };
}
function ShareView({ post, go, flash }){
  const { t, gen, frase, share, afiche } = useCompartirPost(post, flash);
  return (
    <div className="px-4">
      <Title back={()=>go("detail",{post})} title="Compartir alerta" tag="FUNCIONAL"/>
      <div className="rounded-3xl overflow-hidden" style={{background:C.surface,border:`2px solid ${t.dot}`}}><div className="px-4 py-2.5 text-white font-extrabold text-center" style={{background:t.dot}}><Punto e={t.ico} borde/> MASCOTA {t.label.toUpperCase()}</div><Thumb post={post} h={220}/><div className="p-4"><div className="text-lg font-extrabold">{tituloPost(post)}</div><div className="grid grid-cols-2 gap-2 mt-2 text-[13px]"><Info2 label="Especie" v={post.species}/><Info2 label="Zona" v={ubicTxt(post)}/><Info2 label="Color" v={post.color}/><Info2 label="Fecha" v={post.date}/></div><p className="mt-3 text-center font-bold text-sm" style={{color:t.dot}}>{frase}.</p><div className="mt-2 text-center text-[11px] font-extrabold tracking-wide" style={{color:C.brand}}>🐾 MASCOTAS PERDIDAS MISIONES</div></div></div>

      <button onClick={()=>afiche("share")} disabled={gen} className="mt-4 w-full py-3.5 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:t.dot}}>{gen?<Loader2 size={18} className="animate-spin"/>:<Camera size={18}/>} Crear afiche "SE BUSCA" con la foto</button>
      <button onClick={()=>afiche("download")} disabled={gen} className="mt-2 w-full py-3 rounded-2xl font-bold flex items-center justify-center gap-2" style={{background:C.surface,border:`1px solid ${C.line}`}}><Copy size={16} color={C.brand}/> Descargar afiche (imagen)</button>
      <p className="text-[11px] mt-2 text-center" style={{color:C.muted}}>El afiche se puede mandar por WhatsApp, subir a historias de Instagram/Facebook o imprimir.</p>

      <div className="mt-4 text-[12px] font-bold" style={{color:C.muted}}>O compartí el enlace:</div>
      <div className="grid grid-cols-4 gap-2 mt-2"><ShareBtn onClick={()=>share("wa")} label="WhatsApp" color={C.found} ico={<Phone size={17}/>}/><ShareBtn onClick={()=>share("fb")} label="Facebook" color="#1877F2" ico={<Share2 size={17}/>}/><ShareBtn onClick={()=>share("copy")} label="Copiar" color={C.brand} ico={<Copy size={17}/>}/><ShareBtn onClick={()=>share("native")} label="Compartir" color={C.ink} ico={<Send size={17}/>}/></div>
    </div>
  );
}
function ShareSheet({ post, flash, onClose }){
  const { gen, share, afiche } = useCompartirPost(post, flash);
  const t=TYPE[post.type];
  return (
    <div className="fixed inset-0 z-[950] flex items-end justify-center" style={{background:"rgba(0,0,0,.45)"}} onClick={onClose}>
      <div className="w-full max-w-[480px] rounded-t-3xl p-4 pb-6" style={{background:C.surface}} onClick={e=>e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-extrabold text-base">Compartir a {post.petName||"esta mascota"}</h3>
          <button onClick={onClose} aria-label="Cerrar" className="w-9 h-9 rounded-full flex items-center justify-center" style={{background:C.bg}}><X size={18}/></button>
        </div>
        <div className="text-[12px] font-bold mb-2" style={{color:C.muted}}>Afiche "SE BUSCA" con la foto</div>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={()=>afiche("share")} disabled={gen} className="py-3.5 rounded-2xl font-bold text-white text-[13px] flex items-center justify-center gap-2" style={{background:t.dot}}>{gen?<Loader2 size={16} className="animate-spin"/>:<Camera size={16}/>} Enviar afiche</button>
          <button onClick={()=>afiche("download")} disabled={gen} className="py-3.5 rounded-2xl font-bold text-[13px] flex items-center justify-center gap-2" style={{background:C.bg,border:`1px solid ${C.line}`}}><Copy size={16} color={C.brand}/> Descargar imagen</button>
        </div>
        <div className="text-[12px] font-bold mt-4 mb-2" style={{color:C.muted}}>Compartir el enlace</div>
        <div className="grid grid-cols-4 gap-2">
          <ShareBtn onClick={()=>share("wa")} label="WhatsApp" color={C.found} ico={<Phone size={17}/>}/>
          <ShareBtn onClick={()=>share("fb")} label="Facebook" color="#1877F2" ico={<Share2 size={17}/>}/>
          <ShareBtn onClick={()=>share("copy")} label="Copiar" color={C.brand} ico={<Copy size={17}/>}/>
          <ShareBtn onClick={()=>share("native")} label="Más" color={C.ink} ico={<Send size={17}/>}/>
        </div>
      </div>
    </div>
  );
}
function Info2({ label, v }){ return <div><div className="text-[10px] font-semibold" style={{color:C.muted}}>{label}</div><div className="font-bold capitalize truncate">{v}</div></div>; }
function ShareBtn({ onClick, label, color, ico }){ return <button onClick={onClick} className="py-3 rounded-2xl text-white text-[10px] font-bold flex flex-col items-center gap-1" style={{background:color}}>{ico}{label}</button>; }

/* ------------------------------ Reportar --------------------------------- */
function ReportModal({ post, onClose, onSubmit }){
  const [reason,setReason]=useState(REPORT_REASONS[0]);const [note,setNote]=useState("");
  return (<div className="fixed inset-0 z-[900] flex items-end justify-center" style={{background:"rgba(0,0,0,.4)"}} onClick={onClose}><div className="w-full max-w-[480px] rounded-t-3xl p-5" style={{background:C.surface}} onClick={e=>e.stopPropagation()}><div className="flex items-center justify-between mb-3"><h3 className="font-extrabold text-lg flex items-center gap-2"><Flag size={18} color={C.lost}/> Reportar</h3><button onClick={onClose}><X size={20}/></button></div><p className="text-[12px] mb-3" style={{color:C.muted}}>Reportás: <b>{tituloPost(post)}</b> ({ubicTxt(post)})</p><div className="space-y-2">{REPORT_REASONS.map(r=><button key={r} onClick={()=>setReason(r)} className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between" style={{background:reason===r?C.brandSoft:C.bg,border:`1px solid ${reason===r?C.brand:C.line}`}}>{r}{reason===r&&<Check size={16} color={C.brand}/>}</button>)}</div><textarea value={note} onChange={e=>setNote(e.target.value)} rows={2} className="inp mt-3" placeholder="Detalle opcional…"/><button onClick={()=>onSubmit(post,reason,note)} className="mt-3 w-full py-3 rounded-2xl font-bold text-white" style={{background:C.lost}}>Enviar reporte</button></div></div>);
}

/* --------------------------------- Ayuda --------------------------------- */
function HelpView({ go, lugares=[] }){
  const items = lugares.filter(l=>l.approved!==false);
  const KIND={ veterinaria:{label:"Veterinaria",ico:<Stethoscope size={20}/>}, refugio:{label:"Refugio",ico:<PawPrint size={20}/>}, negocio:{label:"Negocio",ico:<Store size={20}/>} };
  return (<div className="px-4"><Title back={()=>go("home")} title="🏥 Ayuda" tag="FUNCIONAL"/><p className="text-[13px] mb-3" style={{color:C.muted}}>Veterinarias, refugios y negocios de Posadas.</p>
    {items.length===0 ? <Empty text="Todavía no hay lugares cargados. Pronto vas a encontrar acá veterinarias y refugios."/> :
    <div className="space-y-3 mb-2">{items.map((v)=>{const k=KIND[v.kind]||KIND.negocio;return (<div key={v.id} className="rounded-2xl p-3.5 flex items-center gap-3" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{background:C.brandSoft,color:C.brand}}>{k.ico}</div><div className="flex-1 min-w-0"><div className="font-bold text-sm flex items-center gap-1.5">{v.name} {v.emerg&&<span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full text-white" style={{background:C.lost}}>24h</span>}</div><div className="text-[11px]" style={{color:C.muted}}>{k.label}{v.barrio?" · "+v.barrio:""}{v.hours?" · "+v.hours:""}</div></div>{(v.whatsapp||v.phone)&&<a href={`https://wa.me/${waNum(v.whatsapp||v.phone)}`} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0" style={{background:C.found}}><Phone size={16}/></a>}</div>);})}</div>}
  </div>);
}

/* ---- Generador de QR: librería oficial embebida (sin descargas externas) ---- */
/* Se ejecuta una vez y expone window.__qrCreate(text) -> {size, data} */
(function(){ try{
(()=>{var qe=Object.create;var Lt=Object.defineProperty;var Ue=Object.getOwnPropertyDescriptor;var De=Object.getOwnPropertyNames;var Fe=Object.getPrototypeOf,ke=Object.prototype.hasOwnProperty;var d=(n,t)=>()=>{try{return t||n((t={exports:{}}).exports,t),t.exports}catch(e){throw t=0,e}};var ze=(n,t,e,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of De(t))!ke.call(n,o)&&o!==e&&Lt(n,o,{get:()=>t[o],enumerable:!(r=Ue(t,o))||r.enumerable});return n};var Ve=(n,t,e)=>(e=n!=null?qe(Fe(n)):{},ze(t||!n||!n.__esModule?Lt(e,"default",{value:n,enumerable:!0}):e,n));var xt=d((Dn,_t)=>{_t.exports=function(){return typeof Promise=="function"&&Promise.prototype&&Promise.prototype.then}});var I=d(P=>{var st,He=[0,26,44,70,100,134,172,196,242,292,346,404,466,532,581,655,733,815,901,991,1085,1156,1258,1364,1474,1588,1706,1828,1921,2051,2185,2323,2465,2611,2761,2876,3034,3196,3362,3532,3706];P.getSymbolSize=function(t){if(!t)throw new Error('"version" cannot be null or undefined');if(t<1||t>40)throw new Error('"version" should be in range from 1 to 40');return t*4+17};P.getSymbolTotalCodewords=function(t){return He[t]};P.getBCHDigit=function(n){let t=0;for(;n!==0;)t++,n>>>=1;return t};P.setToSJISFunction=function(t){if(typeof t!="function")throw new Error('"toSJISFunc" is not a valid function.');st=t};P.isKanjiModeEnabled=function(){return typeof st<"u"};P.toSJIS=function(t){return st(t)}});var j=d(m=>{m.L={bit:1};m.M={bit:0};m.Q={bit:3};m.H={bit:2};function Ke(n){if(typeof n!="string")throw new Error("Param is not a string");switch(n.toLowerCase()){case"l":case"low":return m.L;case"m":case"medium":return m.M;case"q":case"quartile":return m.Q;case"h":case"high":return m.H;default:throw new Error("Unknown EC Level: "+n)}}m.isValid=function(t){return t&&typeof t.bit<"u"&&t.bit>=0&&t.bit<4};m.from=function(t,e){if(m.isValid(t))return t;try{return Ke(t)}catch{return e}}});var Dt=d((zn,Ut)=>{function qt(){this.buffer=[],this.length=0}qt.prototype={get:function(n){let t=Math.floor(n/8);return(this.buffer[t]>>>7-n%8&1)===1},put:function(n,t){for(let e=0;e<t;e++)this.putBit((n>>>t-e-1&1)===1)},getLengthInBits:function(){return this.length},putBit:function(n){let t=Math.floor(this.length/8);this.buffer.length<=t&&this.buffer.push(0),n&&(this.buffer[t]|=128>>>this.length%8),this.length++}};Ut.exports=qt});var kt=d((Vn,Ft)=>{function k(n){if(!n||n<1)throw new Error("BitMatrix size must be defined and greater than 0");this.size=n,this.data=new Uint8Array(n*n),this.reservedBit=new Uint8Array(n*n)}k.prototype.set=function(n,t,e,r){let o=n*this.size+t;this.data[o]=e,r&&(this.reservedBit[o]=!0)};k.prototype.get=function(n,t){return this.data[n*this.size+t]};k.prototype.xor=function(n,t,e){this.data[n*this.size+t]^=e};k.prototype.isReserved=function(n,t){return this.reservedBit[n*this.size+t]};Ft.exports=k});var zt=d(G=>{var Je=I().getSymbolSize;G.getRowColCoords=function(t){if(t===1)return[];let e=Math.floor(t/7)+2,r=Je(t),o=r===145?26:Math.ceil((r-13)/(2*e-2))*2,i=[r-7];for(let s=1;s<e-1;s++)i[s]=i[s-1]-o;return i.push(6),i.reverse()};G.getPositions=function(t){let e=[],r=G.getRowColCoords(t),o=r.length;for(let i=0;i<o;i++)for(let s=0;s<o;s++)i===0&&s===0||i===0&&s===o-1||i===o-1&&s===0||e.push([r[i],r[s]]);return e}});var Kt=d(Ht=>{var Ye=I().getSymbolSize,Vt=7;Ht.getPositions=function(t){let e=Ye(t);return[[0,0],[e-Vt,0],[0,e-Vt]]}});var Jt=d(g=>{g.Patterns={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7};var b={N1:3,N2:3,N3:40,N4:10};g.isValid=function(t){return t!=null&&t!==""&&!isNaN(t)&&t>=0&&t<=7};g.from=function(t){return g.isValid(t)?parseInt(t,10):void 0};g.getPenaltyN1=function(t){let e=t.size,r=0,o=0,i=0,s=null,u=null;for(let c=0;c<e;c++){o=i=0,s=u=null;for(let l=0;l<e;l++){let a=t.get(c,l);a===s?o++:(o>=5&&(r+=b.N1+(o-5)),s=a,o=1),a=t.get(l,c),a===u?i++:(i>=5&&(r+=b.N1+(i-5)),u=a,i=1)}o>=5&&(r+=b.N1+(o-5)),i>=5&&(r+=b.N1+(i-5))}return r};g.getPenaltyN2=function(t){let e=t.size,r=0;for(let o=0;o<e-1;o++)for(let i=0;i<e-1;i++){let s=t.get(o,i)+t.get(o,i+1)+t.get(o+1,i)+t.get(o+1,i+1);(s===4||s===0)&&r++}return r*b.N2};g.getPenaltyN3=function(t){let e=t.size,r=0,o=0,i=0;for(let s=0;s<e;s++){o=i=0;for(let u=0;u<e;u++)o=o<<1&2047|t.get(s,u),u>=10&&(o===1488||o===93)&&r++,i=i<<1&2047|t.get(u,s),u>=10&&(i===1488||i===93)&&r++}return r*b.N3};g.getPenaltyN4=function(t){let e=0,r=t.data.length;for(let i=0;i<r;i++)e+=t.data[i];return Math.abs(Math.ceil(e*100/r/5)-10)*b.N4};function Oe(n,t,e){switch(n){case g.Patterns.PATTERN000:return(t+e)%2===0;case g.Patterns.PATTERN001:return t%2===0;case g.Patterns.PATTERN010:return e%3===0;case g.Patterns.PATTERN011:return(t+e)%3===0;case g.Patterns.PATTERN100:return(Math.floor(t/2)+Math.floor(e/3))%2===0;case g.Patterns.PATTERN101:return t*e%2+t*e%3===0;case g.Patterns.PATTERN110:return(t*e%2+t*e%3)%2===0;case g.Patterns.PATTERN111:return(t*e%3+(t+e)%2)%2===0;default:throw new Error("bad maskPattern:"+n)}}g.applyMask=function(t,e){let r=e.size;for(let o=0;o<r;o++)for(let i=0;i<r;i++)e.isReserved(i,o)||e.xor(i,o,Oe(t,i,o))};g.getBestMask=function(t,e){let r=Object.keys(g.Patterns).length,o=0,i=1/0;for(let s=0;s<r;s++){e(s),g.applyMask(s,t);let u=g.getPenaltyN1(t)+g.getPenaltyN2(t)+g.getPenaltyN3(t)+g.getPenaltyN4(t);g.applyMask(s,t),u<i&&(i=u,o=s)}return o}});var ct=d(ut=>{var N=j(),Q=[1,1,1,1,1,1,1,1,1,1,2,2,1,2,2,4,1,2,4,4,2,4,4,4,2,4,6,5,2,4,6,6,2,5,8,8,4,5,8,8,4,5,8,11,4,8,10,11,4,9,12,16,4,9,16,16,6,10,12,18,6,10,17,16,6,11,16,19,6,13,18,21,7,14,21,25,8,16,20,25,8,17,23,25,9,17,23,34,9,18,25,30,10,20,27,32,12,21,29,35,12,23,34,37,12,25,34,40,13,26,35,42,14,28,38,45,15,29,40,48,16,31,43,51,17,33,45,54,18,35,48,57,19,37,51,60,19,38,53,63,20,40,56,66,21,43,59,70,22,45,62,74,24,47,65,77,25,49,68,81],$=[7,10,13,17,10,16,22,28,15,26,36,44,20,36,52,64,26,48,72,88,36,64,96,112,40,72,108,130,48,88,132,156,60,110,160,192,72,130,192,224,80,150,224,264,96,176,260,308,104,198,288,352,120,216,320,384,132,240,360,432,144,280,408,480,168,308,448,532,180,338,504,588,196,364,546,650,224,416,600,700,224,442,644,750,252,476,690,816,270,504,750,900,300,560,810,960,312,588,870,1050,336,644,952,1110,360,700,1020,1200,390,728,1050,1260,420,784,1140,1350,450,812,1200,1440,480,868,1290,1530,510,924,1350,1620,540,980,1440,1710,570,1036,1530,1800,570,1064,1590,1890,600,1120,1680,1980,630,1204,1770,2100,660,1260,1860,2220,720,1316,1950,2310,750,1372,2040,2430];ut.getBlocksCount=function(t,e){switch(e){case N.L:return Q[(t-1)*4+0];case N.M:return Q[(t-1)*4+1];case N.Q:return Q[(t-1)*4+2];case N.H:return Q[(t-1)*4+3];default:return}};ut.getTotalCodewordsCount=function(t,e){switch(e){case N.L:return $[(t-1)*4+0];case N.M:return $[(t-1)*4+1];case N.Q:return $[(t-1)*4+2];case N.H:return $[(t-1)*4+3];default:return}}});var Yt=d(Z=>{var z=new Uint8Array(512),W=new Uint8Array(256);(function(){let t=1;for(let e=0;e<255;e++)z[e]=t,W[t]=e,t<<=1,t&256&&(t^=285);for(let e=255;e<512;e++)z[e]=z[e-255]})();Z.log=function(t){if(t<1)throw new Error("log("+t+")");return W[t]};Z.exp=function(t){return z[t]};Z.mul=function(t,e){return t===0||e===0?0:z[W[t]+W[e]]}});var Ot=d(V=>{var lt=Yt();V.mul=function(t,e){let r=new Uint8Array(t.length+e.length-1);for(let o=0;o<t.length;o++)for(let i=0;i<e.length;i++)r[o+i]^=lt.mul(t[o],e[i]);return r};V.mod=function(t,e){let r=new Uint8Array(t);for(;r.length-e.length>=0;){let o=r[0];for(let s=0;s<e.length;s++)r[s]^=lt.mul(e[s],o);let i=0;for(;i<r.length&&r[i]===0;)i++;r=r.slice(i)}return r};V.generateECPolynomial=function(t){let e=new Uint8Array([1]);for(let r=0;r<t;r++)e=V.mul(e,new Uint8Array([1,lt.exp(r)]));return e}});var Qt=d((Gn,Gt)=>{var jt=Ot();function at(n){this.genPoly=void 0,this.degree=n,this.degree&&this.initialize(this.degree)}at.prototype.initialize=function(t){this.degree=t,this.genPoly=jt.generateECPolynomial(this.degree)};at.prototype.encode=function(t){if(!this.genPoly)throw new Error("Encoder not initialized");let e=new Uint8Array(t.length+this.degree);e.set(t);let r=jt.mod(e,this.genPoly),o=this.degree-r.length;if(o>0){let i=new Uint8Array(this.degree);return i.set(r,o),i}return r};Gt.exports=at});var ft=d($t=>{$t.isValid=function(t){return!isNaN(t)&&t>=1&&t<=40}});var dt=d(B=>{var Wt="[0-9]+",je="[A-Z $%*+\\-./:]+",H="(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";H=H.replace(/u/g,"\\u");var Ge="(?:(?![A-Z0-9 $%*+\\-./:]|"+H+`)(?:.|[\r
]))+`;B.KANJI=new RegExp(H,"g");B.BYTE_KANJI=new RegExp("[^A-Z0-9 $%*+\\-./:]+","g");B.BYTE=new RegExp(Ge,"g");B.NUMERIC=new RegExp(Wt,"g");B.ALPHANUMERIC=new RegExp(je,"g");var Qe=new RegExp("^"+H+"$"),$e=new RegExp("^"+Wt+"$"),We=new RegExp("^[A-Z0-9 $%*+\\-./:]+$");B.testKanji=function(t){return Qe.test(t)};B.testNumeric=function(t){return $e.test(t)};B.testAlphanumeric=function(t){return We.test(t)}});var M=d(p=>{var Ze=ft(),gt=dt();p.NUMERIC={id:"Numeric",bit:1,ccBits:[10,12,14]};p.ALPHANUMERIC={id:"Alphanumeric",bit:2,ccBits:[9,11,13]};p.BYTE={id:"Byte",bit:4,ccBits:[8,16,16]};p.KANJI={id:"Kanji",bit:8,ccBits:[8,10,12]};p.MIXED={bit:-1};p.getCharCountIndicator=function(t,e){if(!t.ccBits)throw new Error("Invalid mode: "+t);if(!Ze.isValid(e))throw new Error("Invalid version: "+e);return e>=1&&e<10?t.ccBits[0]:e<27?t.ccBits[1]:t.ccBits[2]};p.getBestModeForData=function(t){return gt.testNumeric(t)?p.NUMERIC:gt.testAlphanumeric(t)?p.ALPHANUMERIC:gt.testKanji(t)?p.KANJI:p.BYTE};p.toString=function(t){if(t&&t.id)return t.id;throw new Error("Invalid mode")};p.isValid=function(t){return t&&t.bit&&t.ccBits};function Xe(n){if(typeof n!="string")throw new Error("Param is not a string");switch(n.toLowerCase()){case"numeric":return p.NUMERIC;case"alphanumeric":return p.ALPHANUMERIC;case"kanji":return p.KANJI;case"byte":return p.BYTE;default:throw new Error("Unknown mode: "+n)}}p.from=function(t,e){if(p.isValid(t))return t;try{return Xe(t)}catch{return e}}});var ee=d(R=>{var X=I(),ve=ct(),Zt=j(),S=M(),ht=ft(),vt=7973,Xt=X.getBCHDigit(vt);function tn(n,t,e){for(let r=1;r<=40;r++)if(t<=R.getCapacity(r,e,n))return r}function te(n,t){return S.getCharCountIndicator(n,t)+4}function en(n,t){let e=0;return n.forEach(function(r){let o=te(r.mode,t);e+=o+r.getBitsLength()}),e}function nn(n,t){for(let e=1;e<=40;e++)if(en(n,e)<=R.getCapacity(e,t,S.MIXED))return e}R.from=function(t,e){return ht.isValid(t)?parseInt(t,10):e};R.getCapacity=function(t,e,r){if(!ht.isValid(t))throw new Error("Invalid QR Code version");typeof r>"u"&&(r=S.BYTE);let o=X.getSymbolTotalCodewords(t),i=ve.getTotalCodewordsCount(t,e),s=(o-i)*8;if(r===S.MIXED)return s;let u=s-te(r,t);switch(r){case S.NUMERIC:return Math.floor(u/10*3);case S.ALPHANUMERIC:return Math.floor(u/11*2);case S.KANJI:return Math.floor(u/13);case S.BYTE:default:return Math.floor(u/8)}};R.getBestVersionForData=function(t,e){let r,o=Zt.from(e,Zt.M);if(Array.isArray(t)){if(t.length>1)return nn(t,o);if(t.length===0)return 1;r=t[0]}else r=t;return tn(r.mode,r.getLength(),o)};R.getEncodedBits=function(t){if(!ht.isValid(t)||t<7)throw new Error("Invalid QR Code version");let e=t<<12;for(;X.getBCHDigit(e)-Xt>=0;)e^=vt<<X.getBCHDigit(e)-Xt;return t<<12|e}});var ie=d(oe=>{var pt=I(),re=1335,rn=21522,ne=pt.getBCHDigit(re);oe.getEncodedBits=function(t,e){let r=t.bit<<3|e,o=r<<10;for(;pt.getBCHDigit(o)-ne>=0;)o^=re<<pt.getBCHDigit(o)-ne;return(r<<10|o)^rn}});var ue=d((vn,se)=>{var on=M();function x(n){this.mode=on.NUMERIC,this.data=n.toString()}x.getBitsLength=function(t){return 10*Math.floor(t/3)+(t%3?t%3*3+1:0)};x.prototype.getLength=function(){return this.data.length};x.prototype.getBitsLength=function(){return x.getBitsLength(this.data.length)};x.prototype.write=function(t){let e,r,o;for(e=0;e+3<=this.data.length;e+=3)r=this.data.substr(e,3),o=parseInt(r,10),t.put(o,10);let i=this.data.length-e;i>0&&(r=this.data.substr(e),o=parseInt(r,10),t.put(o,i*3+1))};se.exports=x});var le=d((tr,ce)=>{var sn=M(),wt=["0","1","2","3","4","5","6","7","8","9","A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"," ","$","%","*","+","-",".","/",":"];function q(n){this.mode=sn.ALPHANUMERIC,this.data=n}q.getBitsLength=function(t){return 11*Math.floor(t/2)+6*(t%2)};q.prototype.getLength=function(){return this.data.length};q.prototype.getBitsLength=function(){return q.getBitsLength(this.data.length)};q.prototype.write=function(t){let e;for(e=0;e+2<=this.data.length;e+=2){let r=wt.indexOf(this.data[e])*45;r+=wt.indexOf(this.data[e+1]),t.put(r,11)}this.data.length%2&&t.put(wt.indexOf(this.data[e]),6)};ce.exports=q});var fe=d((er,ae)=>{var un=M();function U(n){this.mode=un.BYTE,typeof n=="string"?this.data=new TextEncoder().encode(n):this.data=new Uint8Array(n)}U.getBitsLength=function(t){return t*8};U.prototype.getLength=function(){return this.data.length};U.prototype.getBitsLength=function(){return U.getBitsLength(this.data.length)};U.prototype.write=function(n){for(let t=0,e=this.data.length;t<e;t++)n.put(this.data[t],8)};ae.exports=U});var ge=d((nr,de)=>{var cn=M(),ln=I();function D(n){this.mode=cn.KANJI,this.data=n}D.getBitsLength=function(t){return t*13};D.prototype.getLength=function(){return this.data.length};D.prototype.getBitsLength=function(){return D.getBitsLength(this.data.length)};D.prototype.write=function(n){let t;for(t=0;t<this.data.length;t++){let e=ln.toSJIS(this.data[t]);if(e>=33088&&e<=40956)e-=33088;else if(e>=57408&&e<=60351)e-=49472;else throw new Error("Invalid SJIS character: "+this.data[t]+`
Make sure your charset is UTF-8`);e=(e>>>8&255)*192+(e&255),n.put(e,13)}};de.exports=D});var he=d((rr,mt)=>{"use strict";var K={single_source_shortest_paths:function(n,t,e){var r={},o={};o[t]=0;var i=K.PriorityQueue.make();i.push(t,0);for(var s,u,c,l,a,w,h,y,A;!i.empty();){s=i.pop(),u=s.value,l=s.cost,a=n[u]||{};for(c in a)a.hasOwnProperty(c)&&(w=a[c],h=l+w,y=o[c],A=typeof o[c]>"u",(A||y>h)&&(o[c]=h,i.push(c,h),r[c]=u))}if(typeof e<"u"&&typeof o[e]>"u"){var T=["Could not find a path from ",t," to ",e,"."].join("");throw new Error(T)}return r},extract_shortest_path_from_predecessor_list:function(n,t){for(var e=[],r=t,o;r;)e.push(r),o=n[r],r=n[r];return e.reverse(),e},find_path:function(n,t,e){var r=K.single_source_shortest_paths(n,t,e);return K.extract_shortest_path_from_predecessor_list(r,e)},PriorityQueue:{make:function(n){var t=K.PriorityQueue,e={},r;n=n||{};for(r in t)t.hasOwnProperty(r)&&(e[r]=t[r]);return e.queue=[],e.sorter=n.sorter||t.default_sorter,e},default_sorter:function(n,t){return n.cost-t.cost},push:function(n,t){var e={value:n,cost:t};this.queue.push(e),this.queue.sort(this.sorter)},pop:function(){return this.queue.shift()},empty:function(){return this.queue.length===0}}};typeof mt<"u"&&(mt.exports=K)});var Ae=d(F=>{var f=M(),me=ue(),ye=le(),Ee=fe(),Ce=ge(),J=dt(),v=I(),an=he();function pe(n){return unescape(encodeURIComponent(n)).length}function Y(n,t,e){let r=[],o;for(;(o=n.exec(e))!==null;)r.push({data:o[0],index:o.index,mode:t,length:o[0].length});return r}function Be(n){let t=Y(J.NUMERIC,f.NUMERIC,n),e=Y(J.ALPHANUMERIC,f.ALPHANUMERIC,n),r,o;return v.isKanjiModeEnabled()?(r=Y(J.BYTE,f.BYTE,n),o=Y(J.KANJI,f.KANJI,n)):(r=Y(J.BYTE_KANJI,f.BYTE,n),o=[]),t.concat(e,r,o).sort(function(s,u){return s.index-u.index}).map(function(s){return{data:s.data,mode:s.mode,length:s.length}})}function yt(n,t){switch(t){case f.NUMERIC:return me.getBitsLength(n);case f.ALPHANUMERIC:return ye.getBitsLength(n);case f.KANJI:return Ce.getBitsLength(n);case f.BYTE:return Ee.getBitsLength(n)}}function fn(n){return n.reduce(function(t,e){let r=t.length-1>=0?t[t.length-1]:null;return r&&r.mode===e.mode?(t[t.length-1].data+=e.data,t):(t.push(e),t)},[])}function dn(n){let t=[];for(let e=0;e<n.length;e++){let r=n[e];switch(r.mode){case f.NUMERIC:t.push([r,{data:r.data,mode:f.ALPHANUMERIC,length:r.length},{data:r.data,mode:f.BYTE,length:r.length}]);break;case f.ALPHANUMERIC:t.push([r,{data:r.data,mode:f.BYTE,length:r.length}]);break;case f.KANJI:t.push([r,{data:r.data,mode:f.BYTE,length:pe(r.data)}]);break;case f.BYTE:t.push([{data:r.data,mode:f.BYTE,length:pe(r.data)}])}}return t}function gn(n,t){let e={},r={start:{}},o=["start"];for(let i=0;i<n.length;i++){let s=n[i],u=[];for(let c=0;c<s.length;c++){let l=s[c],a=""+i+c;u.push(a),e[a]={node:l,lastCount:0},r[a]={};for(let w=0;w<o.length;w++){let h=o[w];e[h]&&e[h].node.mode===l.mode?(r[h][a]=yt(e[h].lastCount+l.length,l.mode)-yt(e[h].lastCount,l.mode),e[h].lastCount+=l.length):(e[h]&&(e[h].lastCount=l.length),r[h][a]=yt(l.length,l.mode)+4+f.getCharCountIndicator(l.mode,t))}}o=u}for(let i=0;i<o.length;i++)r[o[i]].end=0;return{map:r,table:e}}function we(n,t){let e,r=f.getBestModeForData(n);if(e=f.from(t,r),e!==f.BYTE&&e.bit<r.bit)throw new Error('"'+n+'" cannot be encoded with mode '+f.toString(e)+`.
 Suggested mode is: `+f.toString(r));switch(e===f.KANJI&&!v.isKanjiModeEnabled()&&(e=f.BYTE),e){case f.NUMERIC:return new me(n);case f.ALPHANUMERIC:return new ye(n);case f.KANJI:return new Ce(n);case f.BYTE:return new Ee(n)}}F.fromArray=function(t){return t.reduce(function(e,r){return typeof r=="string"?e.push(we(r,null)):r.data&&e.push(we(r.data,r.mode)),e},[])};F.fromString=function(t,e){let r=Be(t,v.isKanjiModeEnabled()),o=dn(r),i=gn(o,e),s=an.find_path(i.map,"start","end"),u=[];for(let c=1;c<s.length-1;c++)u.push(i.table[s[c]].node);return F.fromArray(fn(u))};F.rawSplit=function(t){return F.fromArray(Be(t,v.isKanjiModeEnabled()))}});var Ie=d(Te=>{var et=I(),Et=j(),hn=Dt(),pn=kt(),wn=zt(),mn=Kt(),At=Jt(),Tt=ct(),yn=Qt(),tt=ee(),En=ie(),Cn=M(),Ct=Ae();function Bn(n,t){let e=n.size,r=mn.getPositions(t);for(let o=0;o<r.length;o++){let i=r[o][0],s=r[o][1];for(let u=-1;u<=7;u++)if(!(i+u<=-1||e<=i+u))for(let c=-1;c<=7;c++)s+c<=-1||e<=s+c||(u>=0&&u<=6&&(c===0||c===6)||c>=0&&c<=6&&(u===0||u===6)||u>=2&&u<=4&&c>=2&&c<=4?n.set(i+u,s+c,!0,!0):n.set(i+u,s+c,!1,!0))}}function An(n){let t=n.size;for(let e=8;e<t-8;e++){let r=e%2===0;n.set(e,6,r,!0),n.set(6,e,r,!0)}}function Tn(n,t){let e=wn.getPositions(t);for(let r=0;r<e.length;r++){let o=e[r][0],i=e[r][1];for(let s=-2;s<=2;s++)for(let u=-2;u<=2;u++)s===-2||s===2||u===-2||u===2||s===0&&u===0?n.set(o+s,i+u,!0,!0):n.set(o+s,i+u,!1,!0)}}function In(n,t){let e=n.size,r=tt.getEncodedBits(t),o,i,s;for(let u=0;u<18;u++)o=Math.floor(u/3),i=u%3+e-8-3,s=(r>>u&1)===1,n.set(o,i,s,!0),n.set(i,o,s,!0)}function Bt(n,t,e){let r=n.size,o=En.getEncodedBits(t,e),i,s;for(i=0;i<15;i++)s=(o>>i&1)===1,i<6?n.set(i,8,s,!0):i<8?n.set(i+1,8,s,!0):n.set(r-15+i,8,s,!0),i<8?n.set(8,r-i-1,s,!0):i<9?n.set(8,15-i-1+1,s,!0):n.set(8,15-i-1,s,!0);n.set(r-8,8,1,!0)}function Nn(n,t){let e=n.size,r=-1,o=e-1,i=7,s=0;for(let u=e-1;u>0;u-=2)for(u===6&&u--;;){for(let c=0;c<2;c++)if(!n.isReserved(o,u-c)){let l=!1;s<t.length&&(l=(t[s]>>>i&1)===1),n.set(o,u-c,l),i--,i===-1&&(s++,i=7)}if(o+=r,o<0||e<=o){o-=r,r=-r;break}}}function Mn(n,t,e){let r=new hn;e.forEach(function(c){r.put(c.mode.bit,4),r.put(c.getLength(),Cn.getCharCountIndicator(c.mode,n)),c.write(r)});let o=et.getSymbolTotalCodewords(n),i=Tt.getTotalCodewordsCount(n,t),s=(o-i)*8;for(r.getLengthInBits()+4<=s&&r.put(0,4);r.getLengthInBits()%8!==0;)r.putBit(0);let u=(s-r.getLengthInBits())/8;for(let c=0;c<u;c++)r.put(c%2?17:236,8);return Sn(r,n,t)}function Sn(n,t,e){let r=et.getSymbolTotalCodewords(t),o=Tt.getTotalCodewordsCount(t,e),i=r-o,s=Tt.getBlocksCount(t,e),u=r%s,c=s-u,l=Math.floor(r/s),a=Math.floor(i/s),w=a+1,h=l-a,y=new yn(h),A=0,T=new Array(s),bt=new Array(s),rt=0,xe=new Uint8Array(n.buffer);for(let _=0;_<s;_++){let it=_<c?a:w;T[_]=xe.slice(A,A+it),bt[_]=y.encode(T[_]),A+=it,rt=Math.max(rt,it)}let ot=new Uint8Array(r),Rt=0,E,C;for(E=0;E<rt;E++)for(C=0;C<s;C++)E<T[C].length&&(ot[Rt++]=T[C][E]);for(E=0;E<h;E++)for(C=0;C<s;C++)ot[Rt++]=bt[C][E];return ot}function Pn(n,t,e,r){let o;if(Array.isArray(n))o=Ct.fromArray(n);else if(typeof n=="string"){let l=t;if(!l){let a=Ct.rawSplit(n);l=tt.getBestVersionForData(a,e)}o=Ct.fromString(n,l||40)}else throw new Error("Invalid data");let i=tt.getBestVersionForData(o,e);if(!i)throw new Error("The amount of data is too big to be stored in a QR Code");if(!t)t=i;else if(t<i)throw new Error(`
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: `+i+`.
`);let s=Mn(t,e,o),u=et.getSymbolSize(t),c=new pn(u);return Bn(c,t),An(c),Tn(c,t),Bt(c,e,0),t>=7&&In(c,t),Nn(c,s),isNaN(r)&&(r=At.getBestMask(c,Bt.bind(null,c,e))),At.applyMask(r,c),Bt(c,e,r),{modules:c,version:t,errorCorrectionLevel:e,maskPattern:r,segments:o}}Te.create=function(t,e){if(typeof t>"u"||t==="")throw new Error("No input text");let r=Et.M,o,i;return typeof e<"u"&&(r=Et.from(e.errorCorrectionLevel,Et.M),o=tt.from(e.version),i=At.from(e.maskPattern),e.toSJISFunc&&et.setToSJISFunction(e.toSJISFunc)),Pn(t,o,r,i)}});var It=d(L=>{function Ne(n){if(typeof n=="number"&&(n=n.toString()),typeof n!="string")throw new Error("Color should be defined as hex string");let t=n.slice().replace("#","").split("");if(t.length<3||t.length===5||t.length>8)throw new Error("Invalid hex color: "+n);(t.length===3||t.length===4)&&(t=Array.prototype.concat.apply([],t.map(function(r){return[r,r]}))),t.length===6&&t.push("F","F");let e=parseInt(t.join(""),16);return{r:e>>24&255,g:e>>16&255,b:e>>8&255,a:e&255,hex:"#"+t.slice(0,6).join("")}}L.getOptions=function(t){t||(t={}),t.color||(t.color={});let e=typeof t.margin>"u"||t.margin===null||t.margin<0?4:t.margin,r=t.width&&t.width>=21?t.width:void 0,o=t.scale||4;return{width:r,scale:r?4:o,margin:e,color:{dark:Ne(t.color.dark||"#000000ff"),light:Ne(t.color.light||"#ffffffff")},type:t.type,rendererOpts:t.rendererOpts||{}}};L.getScale=function(t,e){return e.width&&e.width>=t+e.margin*2?e.width/(t+e.margin*2):e.scale};L.getImageWidth=function(t,e){let r=L.getScale(t,e);return Math.floor((t+e.margin*2)*r)};L.qrToImageData=function(t,e,r){let o=e.modules.size,i=e.modules.data,s=L.getScale(o,r),u=Math.floor((o+r.margin*2)*s),c=r.margin*s,l=[r.color.light,r.color.dark];for(let a=0;a<u;a++)for(let w=0;w<u;w++){let h=(a*u+w)*4,y=r.color.light;if(a>=c&&w>=c&&a<u-c&&w<u-c){let A=Math.floor((a-c)/s),T=Math.floor((w-c)/s);y=l[i[A*o+T]?1:0]}t[h++]=y.r,t[h++]=y.g,t[h++]=y.b,t[h]=y.a}}});var Me=d(nt=>{var Nt=It();function bn(n,t,e){n.clearRect(0,0,t.width,t.height),t.style||(t.style={}),t.height=e,t.width=e,t.style.height=e+"px",t.style.width=e+"px"}function Rn(){try{return document.createElement("canvas")}catch{throw new Error("You need to specify a canvas element")}}nt.render=function(t,e,r){let o=r,i=e;typeof o>"u"&&(!e||!e.getContext)&&(o=e,e=void 0),e||(i=Rn()),o=Nt.getOptions(o);let s=Nt.getImageWidth(t.modules.size,o),u=i.getContext("2d"),c=u.createImageData(s,s);return Nt.qrToImageData(c.data,t,o),bn(u,i,s),u.putImageData(c,0,0),i};nt.renderToDataURL=function(t,e,r){let o=r;typeof o>"u"&&(!e||!e.getContext)&&(o=e,e=void 0),o||(o={});let i=nt.render(t,e,o),s=o.type||"image/png",u=o.rendererOpts||{};return i.toDataURL(s,u.quality)}});var be=d(Pe=>{var Ln=It();function Se(n,t){let e=n.a/255,r=t+'="'+n.hex+'"';return e<1?r+" "+t+'-opacity="'+e.toFixed(2).slice(1)+'"':r}function Mt(n,t,e){let r=n+t;return typeof e<"u"&&(r+=" "+e),r}function _n(n,t,e){let r="",o=0,i=!1,s=0;for(let u=0;u<n.length;u++){let c=Math.floor(u%t),l=Math.floor(u/t);!c&&!i&&(i=!0),n[u]?(s++,u>0&&c>0&&n[u-1]||(r+=i?Mt("M",c+e,.5+l+e):Mt("m",o,0),o=0,i=!1),c+1<t&&n[u+1]||(r+=Mt("h",s),s=0)):o++}return r}Pe.render=function(t,e,r){let o=Ln.getOptions(e),i=t.modules.size,s=t.modules.data,u=i+o.margin*2,c=o.color.light.a?"<path "+Se(o.color.light,"fill")+' d="M0 0h'+u+"v"+u+'H0z"/>':"",l="<path "+Se(o.color.dark,"stroke")+' d="'+_n(s,i,o.margin)+'"/>',a='viewBox="0 0 '+u+" "+u+'"',h='<svg xmlns="http://www.w3.org/2000/svg" '+(o.width?'width="'+o.width+'" height="'+o.width+'" ':"")+a+' shape-rendering="crispEdges">'+c+l+`</svg>
`;return typeof r=="function"&&r(null,h),h}});var Le=d(O=>{var xn=xt(),St=Ie(),Re=Me(),qn=be();function Pt(n,t,e,r,o){let i=[].slice.call(arguments,1),s=i.length,u=typeof i[s-1]=="function";if(!u&&!xn())throw new Error("Callback required as last argument");if(u){if(s<2)throw new Error("Too few arguments provided");s===2?(o=e,e=t,t=r=void 0):s===3&&(t.getContext&&typeof o>"u"?(o=r,r=void 0):(o=r,r=e,e=t,t=void 0))}else{if(s<1)throw new Error("Too few arguments provided");return s===1?(e=t,t=r=void 0):s===2&&!t.getContext&&(r=e,e=t,t=void 0),new Promise(function(c,l){try{let a=St.create(e,r);c(n(a,t,r))}catch(a){l(a)}})}try{let c=St.create(e,r);o(null,n(c,t,r))}catch(c){o(c)}}O.create=St.create;O.toCanvas=Pt.bind(null,Re.render);O.toDataURL=Pt.bind(null,Re.renderToDataURL);O.toString=Pt.bind(null,function(n,t,e){return qn.render(n,e)})});var _e=Ve(Le());window.__qrCreate=function(n){let t=_e.default.create(n,{errorCorrectionLevel:"M"});return{size:t.modules.size,data:t.modules.data}};})();

}catch(e){ console.error("QR init error", e); } })();

// Genera la matriz del QR usando la librería oficial
function qrMatrix(text){
  if(typeof window!=="undefined" && window.__qrCreate){ return window.__qrCreate(text); }
  return null;
}

// Dibuja el QR en un canvas
function drawQROnCanvas(canvas,text,size,dark,light){
  const m=qrMatrix(text);
  if(!m){ // si la librería no cargó, dejar el canvas visible con aviso
    canvas.width=size; canvas.height=size; const ctx=canvas.getContext("2d");
    ctx.fillStyle="#FFFFFF"; ctx.fillRect(0,0,size,size); return canvas;
  }
  const count=m.size; const data=m.data;
  const cellSize=Math.floor(size/(count+2)); const margin=cellSize; const dim=cellSize*count+margin*2;
  canvas.width=dim; canvas.height=dim;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle=light||"#FFFFFF"; ctx.fillRect(0,0,dim,dim);
  ctx.fillStyle=dark||"#000000";
  for(let r=0;r<count;r++){for(let c=0;c<count;c++){if(data[r*count+c]){ctx.fillRect(margin+c*cellSize,margin+r*cellSize,cellSize,cellSize);}}}
  return canvas;
}
const mascotaURL=(codigo)=>`${SITE_URL}/?m=${codigo}`;


/* ---------------- Revisión automática de fotos (gratis, en el navegador) ----------------
   1) Detecta si en la foto hay un animal (modelo COCO-SSD de TensorFlow.js, corre en el celular).
   2) Detecta si la foto es igual a la de otra publicación (huella de imagen).
   Si algo falla (sin internet, modelo que no carga), NO se bloquea la publicación. */
const ANIMALES_COCO=["dog","cat","bird","horse","sheep","cow","bear","elephant","zebra","giraffe"];
let _detectorPromesa=null;
const cargarScript=(src)=>new Promise((ok,mal)=>{ if(document.querySelector(`script[src="${src}"]`)){ok();return;} const t=document.createElement("script"); t.src=src; t.async=true; t.onload=()=>ok(); t.onerror=()=>mal(new Error("script")); document.head.appendChild(t); });
const cargarDetector=()=>{ if(typeof window==="undefined")return Promise.resolve(null);
  if(!_detectorPromesa){ _detectorPromesa=(async()=>{ await cargarScript("https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js"); await cargarScript("https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js"); return await window.cocoSsd.load({base:"lite_mobilenet_v2"}); })().catch(()=>{ _detectorPromesa=null; return null; }); }
  return _detectorPromesa; };
const conTiempo=(prom,ms)=>Promise.race([prom,new Promise(r=>setTimeout(()=>r("__timeout"),ms))]);
const cargarImagen=(src)=>new Promise((ok,mal)=>{ const im=new Image(); im.crossOrigin="anonymous"; im.onload=()=>ok(im); im.onerror=()=>mal(new Error("img")); im.src=src; });
const huellaImagen=async(src)=>{ const im=await cargarImagen(src); const cv=document.createElement("canvas"); cv.width=9; cv.height=8; const x=cv.getContext("2d"); x.drawImage(im,0,0,9,8); const d=x.getImageData(0,0,9,8).data; let bits=""; for(let y=0;y<8;y++)for(let c=0;c<8;c++){ const i=(y*9+c)*4, j=(y*9+c+1)*4; const a=d[i]*.3+d[i+1]*.59+d[i+2]*.11, b=d[j]*.3+d[j+1]*.59+d[j+2]*.11; bits+=a>b?"1":"0"; } return bits; };
const distancia=(a,b)=>{ let n=0; for(let i=0;i<a.length;i++)if(a[i]!==b[i])n++; return n; };
async function revisarFoto(foto, otrasPublicaciones=[]){
  const r={ animal:true, repetida:false };
  if(!foto)return r;
  try{ const det=await conTiempo(cargarDetector(),20000);
    if(det&&det!=="__timeout"){ const im=await cargarImagen(foto); const preds=await conTiempo(det.detect(im,10,0.3),15000);
      if(Array.isArray(preds))r.animal=preds.some(p=>ANIMALES_COCO.includes(p.class)&&p.score>=0.35); } }catch{}
  try{ const mia=await conTiempo(huellaImagen(foto),5000);
    if(typeof mia==="string"){ const hs=await conTiempo(Promise.all(otrasPublicaciones.slice(0,60).map(o=>conTiempo(huellaImagen(o.photo).catch(()=>null),4000))),8000);
      if(Array.isArray(hs))r.repetida=hs.some(h=>typeof h==="string"&&distancia(mia,h)<=10); } }catch{}
  return r;
}

/* ------------------------ DNI de mi mascota ------------------------
   Genera una tarjeta tipo DNI (de fantasía) con foto, datos, QR del registro y una huella de patita.
   El número de DNI es el número de legajo del registro. Solo para usuarios registrados. */
const legajoDe=(m)=>{ const n=String(m.id||"").replace(/\D/g,""); return n&&n.length<=12 ? n.padStart(8,"0") : (m.codigo||"").toUpperCase(); };
const DNI_EXTRA_KEY="mp_dni_extra";
const leerExtraDNI=(codigo)=>{ try{ return (JSON.parse(window.localStorage.getItem(DNI_EXTRA_KEY)||"{}"))[codigo]||{}; }catch{ return {}; } };
const guardarExtraDNI=(codigo,d)=>{ try{ const all=JSON.parse(window.localStorage.getItem(DNI_EXTRA_KEY)||"{}"); all[codigo]=d; window.localStorage.setItem(DNI_EXTRA_KEY,JSON.stringify(all)); }catch{} };
const rr=(x,X,Y,W,H,R)=>{ x.beginPath(); x.moveTo(X+R,Y); x.arcTo(X+W,Y,X+W,Y+H,R); x.arcTo(X+W,Y+H,X,Y+H,R); x.arcTo(X,Y+H,X,Y,R); x.arcTo(X,Y,X+W,Y,R); x.closePath(); };
const dibujarPatita=(x,cx,cy,s,color)=>{ x.save(); x.fillStyle=color;
  const dedo=(dx,dy,rx,ry,rot)=>{ x.beginPath(); x.ellipse(cx+dx*s,cy+dy*s,rx*s,ry*s,rot,0,Math.PI*2); x.fill(); };
  dedo(-0.62,-0.28,0.17,0.23,-0.35); dedo(-0.24,-0.62,0.18,0.25,-0.1); dedo(0.24,-0.62,0.18,0.25,0.1); dedo(0.62,-0.28,0.17,0.23,0.35);
  x.beginPath(); x.moveTo(cx,cy-0.1*s); x.bezierCurveTo(cx+0.55*s,cy-0.12*s,cx+0.62*s,cy+0.55*s,cx+0.28*s,cy+0.6*s); x.bezierCurveTo(cx+0.12*s,cy+0.62*s,cx+0.06*s,cy+0.5*s,cx,cy+0.5*s); x.bezierCurveTo(cx-0.06*s,cy+0.5*s,cx-0.12*s,cy+0.62*s,cx-0.28*s,cy+0.6*s); x.bezierCurveTo(cx-0.62*s,cy+0.55*s,cx-0.55*s,cy-0.12*s,cx,cy-0.1*s); x.fill();
  x.restore(); };
const dibujarSol=(x,cx,cy,r)=>{ x.save(); x.translate(cx,cy); x.fillStyle="#F2B535"; for(let i=0;i<32;i++){ x.rotate(Math.PI/16); x.beginPath(); if(i%2){ x.moveTo(-r*0.07,r*0.55); x.lineTo(0,r); x.lineTo(r*0.07,r*0.55);} else { x.moveTo(-r*0.05,r*0.55); x.quadraticCurveTo(r*0.12,r*0.78,0,r*0.95); x.quadraticCurveTo(-r*0.08,r*0.78,r*0.05,r*0.55);} x.fill(); }
  x.beginPath(); x.arc(0,0,r*0.5,0,Math.PI*2); x.fillStyle="#F6C445"; x.fill(); x.strokeStyle="#D9962A"; x.lineWidth=r*0.04; x.stroke(); x.restore(); };
async function generarDNI(m, d){
  const W=1712, H=1080; const cv=document.createElement("canvas"); cv.width=W; cv.height=H; const x=cv.getContext("2d");
  const F="'Helvetica Neue', Arial, sans-serif";
  // fondo de la tarjeta
  x.fillStyle="#FFFFFF"; x.fillRect(0,0,W,H);
  const g=x.createLinearGradient(0,0,W,H); g.addColorStop(0,"#EAF5FC"); g.addColorStop(1,"#D6EAF6"); x.fillStyle=g; rr(x,20,20,W-40,H-40,60); x.fill();
  x.save(); rr(x,20,20,W-40,H-40,60); x.clip();
  x.globalAlpha=0.35; x.fillStyle="#74ACDF"; x.beginPath(); x.moveTo(900,380); x.bezierCurveTo(1150,250,1350,330,1640,230); x.lineTo(1640,330); x.bezierCurveTo(1350,430,1150,350,900,480); x.fill();
  x.globalAlpha=0.08; for(let i=0;i<6;i++) dibujarPatita(x,1450+(i%3)*90,700+Math.floor(i/3)*120,40,"#1F5E8C"); x.globalAlpha=1; x.restore();
  x.strokeStyle="#B9D8EC"; x.lineWidth=4; rr(x,20,20,W-40,H-40,60); x.stroke();
  // foto
  const PX=80,PY=90,PW=560,PH=700;
  x.fillStyle="#FFFFFF"; rr(x,PX-12,PY-12,PW+24,PH+24,40); x.fill(); x.strokeStyle="#1E88D6"; x.lineWidth=10; rr(x,PX-12,PY-12,PW+24,PH+24,40); x.stroke();
  if(m.photo){ try{ const im=await cargarImagen(m.photo); x.save(); rr(x,PX,PY,PW,PH,30); x.clip(); const sc=Math.max(PW/im.width,PH/im.height); const iw=im.width*sc, ih=im.height*sc; x.drawImage(im,PX+(PW-iw)/2,PY+(PH-ih)/2,iw,ih); x.restore(); }catch{ dibujarPatita(x,PX+PW/2,PY+PH/2,160,"#9CC6E6"); } }
  else dibujarPatita(x,PX+PW/2,PY+PH/2,160,"#9CC6E6");
  // código de barras con el legajo
  const leg=legajoDe(m); let bx=90; const by=850; x.fillStyle="#111";
  for(const ch of (leg+leg).split("")){ const v=ch.charCodeAt(0); for(let k=0;k<4;k++){ const w=((v>>k)&1)?7:3; x.fillRect(bx,by,w,100); bx+=w+4; if(bx>620)break; } if(bx>620)break; }
  x.font=`500 38px ${F}`; x.textAlign="center"; x.fillText(leg,360,1000);
  // títulos
  x.textAlign="left"; x.fillStyle="#12202B"; x.font=`800 84px ${F}`; x.fillText("DNI MASCOTA",700,170);
  x.fillStyle="#1E88D6"; x.font=`800 70px ${F}`; x.fillText("ARGENTINA",700,250);
  dibujarSol(x,1540,150,95);
  // datos
  const hoy=new Date(); const meses=["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEPT","OCT","NOV","DIC"];
  const L=(label,val,X,Y,max)=>{ x.textAlign="left"; x.fillStyle="#12202B"; x.font=`600 26px ${F}`; x.fillText(label.toUpperCase(),X,Y); let fs=38; let v=String(val||"—").toUpperCase(); x.font=`800 ${fs}px ${F}`; while(x.measureText(v).width>max&&fs>26){ fs-=2; x.font=`800 ${fs}px ${F}`; } while(x.measureText(v).width>max&&v.length>3)v=v.slice(0,-2)+"…"; x.fillText(v,X,Y+42); };
  const nombre=m.pet_name||m.petName||"";
  const c1=700,c2=1170,y0=305,dy=95;
  L("Nombre",nombre,c1,y0,440); L("Especie",m.species,c1,y0+dy,440); L("Sexo",m.sex,c1,y0+2*dy,440);
  L("Lugar de residencia",d.residencia,c1,y0+3*dy,440); L("Tutor responsable",d.tutor,c1,y0+4*dy,440); L("Teléfono de contacto",m.whatsapp||m.phone,c1,y0+5*dy,440);
  L("N° de legajo",leg,c2,y0,470); L("Raza",d.raza,c2,y0+dy,470); L("Color",m.color,c2,y0+2*dy,470); L("Fecha de nacimiento",d.nacimiento,c2,y0+3*dy,470);
  L("Fecha de emisión",`${hoy.getDate()} ${meses[hoy.getMonth()]} ${hoy.getFullYear()}`,c2,y0+4*dy,470);
  // QR con el registro
  const q=document.createElement("canvas"); drawQROnCanvas(q,mascotaURL(m.codigo),210,"#000000","#FFFFFF");
  x.fillStyle="#FFFFFF"; rr(x,c2,755,240,240,18); x.fill(); x.drawImage(q,c2+15,770,210,210);
  // huella de patita
  x.strokeStyle="#12202B"; x.lineWidth=5; const HX=1470,HY=785,HS=130;
  [[0,0,1,1],[HS,0,-1,1],[0,HS,1,-1],[HS,HS,-1,-1]].forEach(([ox,oy,sx,sy])=>{ x.beginPath(); x.moveTo(HX+ox+sx*32,HY+oy); x.lineTo(HX+ox,HY+oy); x.lineTo(HX+ox,HY+oy+sy*32); x.stroke(); });
  dibujarPatita(x,HX+HS/2,HY+HS/2-6,52,"#2B2B2B");
  x.fillStyle="#12202B"; x.font=`700 24px ${F}`; x.textAlign="center"; x.fillText("HUELLA",HX+HS/2,HY+HS+34);
  // pie
  x.textAlign="center"; x.font=`500 22px ${F}`; x.fillStyle="#3B556B"; x.fillText("VÁLIDO SOLO COMO IDENTIFICACIÓN DE FANTASÍA · mascotasperdidasmisiones.netlify.app",W/2,H-40);
  return cv;
}
function BotonVacunasHome({ onClick }){
  return (<button onClick={onClick} className="w-full rounded-2xl text-white text-left flex items-center gap-3 px-4 py-3.5 shadow-md" style={{background:"linear-gradient(120deg,#7C4DDB,#5B3BB8)"}}>
    <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{background:"rgba(255,255,255,.2)"}}><Syringe size={20}/></span>
    <span className="flex-1"><span className="block font-extrabold text-[15px]">Calendario de vacunas 💉</span><span className="block text-[11px] opacity-95">Anotá sus vacunas y recibí alertas en tu celular</span></span>
    <ChevronRight size={18}/>
  </button>);
}
function BotonDNI({ onClick, compacto=false }){
  return (<>
    <style>{`@keyframes mpWiggle{0%,82%,100%{transform:rotate(0) scale(1)}85%{transform:rotate(-3deg) scale(1.04)}88%{transform:rotate(3deg) scale(1.04)}91%{transform:rotate(-2deg) scale(1.03)}94%{transform:rotate(1deg) scale(1.02)}}
@keyframes mpBrillo{0%{left:-60%}55%,100%{left:130%}}
@keyframes mpFlota{0%,100%{transform:translateY(0) rotate(-8deg)}50%{transform:translateY(-6px) rotate(8deg)}}
@keyframes mpLatido{0%,100%{box-shadow:0 0 0 0 rgba(30,136,214,.45)}50%{box-shadow:0 0 0 10px rgba(30,136,214,0)}}
.mp-dni-btn{animation:mpWiggle 3.2s ease-in-out infinite, mpLatido 2s ease-out infinite}
.mp-dni-btn:hover{animation-play-state:paused;transform:scale(1.03)}
.mp-dni-brillo{position:absolute;top:0;bottom:0;width:45%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);animation:mpBrillo 2.6s ease-in-out infinite}
.mp-dni-flota{display:inline-block;animation:mpFlota 1.8s ease-in-out infinite}
@media (prefers-reduced-motion: reduce){.mp-dni-btn,.mp-dni-brillo,.mp-dni-flota{animation:none}}`}</style>
    <button onClick={onClick} className={`mp-dni-btn relative overflow-hidden w-full rounded-2xl text-white text-left flex items-center gap-3 ${compacto?"px-3 py-2.5":"px-4 py-3.5"}`} style={{background:"linear-gradient(120deg,#1E88D6,#0E7C6B)"}}>
      <span className="mp-dni-brillo"/>
      <span className={`mp-dni-flota ${compacto?"text-2xl":"text-3xl"}`}>🪪</span>
      <span className="flex-1"><span className={`block font-extrabold ${compacto?"text-[13px]":"text-[15px]"}`}>¡Descargá el DNI de tu mascota!</span>{!compacto&&<span className="block text-[11px] opacity-95">Con su foto, sus datos y su QR. Gratis 🐾</span>}</span>
      <ChevronRight size={18}/>
    </button>
  </>);
}
function DNIMascotaView({ go, user, mascotas=[], inicial=null, flash }){
  const mias=mascotas.filter(m=>user&&m.owner_id===user.id);
  const [sel,setSel]=useState(()=>inicial&&mias.find(m=>m.codigo===inicial.codigo)?inicial:(mias[0]||null));
  const base=(m)=>({ raza:"", nacimiento:"", residencia:[m&&m.zona,"Misiones"].filter(Boolean).join(", "), tutor:user?user.name:"" });
  const [d,setD]=useState(()=>sel?{...base(sel),...leerExtraDNI(sel.codigo)}:{});
  const [img,setImg]=useState(null); const [busy,setBusy]=useState(false);
  useEffect(()=>{ if(!sel&&mias.length)setSel(inicial&&mias.find(m=>m.codigo===inicial.codigo)?inicial:mias[0]); },[mias.length,!!sel]);
  useEffect(()=>{ if(sel)setD({...base(sel),...leerExtraDNI(sel.codigo)}); },[sel&&sel.codigo]);
  useEffect(()=>{ if(!sel)return; let vivo=true; const t=setTimeout(async()=>{ const cv=await generarDNI(sel,d); if(vivo)setImg(cv.toDataURL("image/png")); guardarExtraDNI(sel.codigo,d); },350); return ()=>{vivo=false;clearTimeout(t);}; },[sel,d]);
  const set=(k,v)=>setD(s=>({...s,[k]:v}));
  if(!user) return (<div className="px-4 pb-6"><Title back={()=>go("home")} title="DNI de tu mascota"/><div className="rounded-2xl p-5 text-center" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="text-4xl mb-2">🪪</div><div className="font-bold">Ingresá para crear el DNI de tu mascota</div><p className="text-[12px] mt-1" style={{color:C.muted}}>Es gratis. Necesitás una cuenta y tu mascota registrada.</p><button onClick={()=>go("auth")} className="mt-3 w-full py-3 rounded-2xl font-bold text-white" style={{background:C.brand}}>Ingresar / Registrarme</button></div></div>);
  if(!mias.length) return (<div className="px-4 pb-6"><Title back={()=>go("home")} title="DNI de tu mascota"/><div className="rounded-2xl p-5 text-center" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="text-4xl mb-2">🐾</div><div className="font-bold">Primero registrá a tu mascota</div><p className="text-[12px] mt-1" style={{color:C.muted}}>El DNI usa los datos y el QR de su registro.</p><button onClick={()=>go("registrar_mascota")} className="mt-3 w-full py-3 rounded-2xl font-bold text-white" style={{background:C.brand}}>Registrar mi mascota</button></div></div>);
  if(!sel) return (<div className="px-4 pb-6"><Title back={()=>go("home")} title="DNI de tu mascota"/><div className="text-center text-sm py-10" style={{color:C.muted}}>Cargando…</div></div>);
  const nombreArch=`dni-${(sel.pet_name||sel.codigo).toLowerCase().replace(/[^a-z0-9]+/g,"-")}.png`;
  const descargar=()=>{ if(!img)return; const a=document.createElement("a"); a.href=img; a.download=nombreArch; a.click(); flash("DNI descargado ✓"); };
  const imprimir=()=>{ if(!img)return; const w=window.open("","_blank"); if(!w){flash("Permití las ventanas emergentes para imprimir.");return;} w.document.write(`<html><head><title>DNI</title><style>@page{margin:15mm}body{margin:0}img{width:85.6mm;height:54mm;border:1px dashed #999;border-radius:3mm}</style></head><body><img src="${img}"><script>window.onload=()=>window.print()<\/script></body></html>`); w.document.close(); };
  const enviarMail=async()=>{ if(!img)return; setBusy(true);
    try{ const c=await getClient(); const {data}=c?await c.auth.getSession():{data:null}; const token=data&&data.session&&data.session.access_token; if(!token)throw new Error("sesion");
      const r=await fetch("/api/enviar-dni",{method:"POST",headers:{"content-type":"application/json",authorization:`Bearer ${token}`},body:JSON.stringify({nombre:sel.pet_name||"tu mascota",archivo:nombreArch.replace(".png",".jpg"),imagen:(await generarDNI(sel,d)).toDataURL("image/jpeg",0.9).split(",")[1]})});
      if(r.status===503)flash("El envío por mail todavía no está activado. Por ahora, descargalo con el botón."); else if(!r.ok)throw new Error(); else flash(`¡Listo! Te lo enviamos a ${user.email} 📩`);
    }catch{ flash("No se pudo enviar el mail. Probá descargarlo."); } setBusy(false); };
  return (<div className="px-4 pb-6">
    <Title back={()=>go("mis_mascotas")} title="DNI de tu mascota"/>
    {mias.length>1&&<div className="flex gap-2 overflow-x-auto mp-scroll mb-3">{mias.map(m=><button key={m.codigo} onClick={()=>setSel(m)} className="px-3 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap" style={{background:sel.codigo===m.codigo?C.brand:C.surface,color:sel.codigo===m.codigo?"#fff":C.ink,border:`1px solid ${C.line}`}}>{m.pet_name||m.codigo}</button>)}</div>}
    <div className="rounded-2xl overflow-hidden shadow-lg mb-4" style={{background:"#EAF5FC",aspectRatio:"1712/1080"}}>{img?<img src={img} alt={`DNI de ${sel.pet_name||"tu mascota"}`} className="w-full h-full object-contain"/>:<div className="w-full h-full flex items-center justify-center text-[12px]" style={{color:C.muted}}>Armando el DNI…</div>}</div>
    <div className="grid grid-cols-2 gap-3">
      <Field label="Raza"><input value={d.raza||""} onChange={e=>set("raza",e.target.value.slice(0,24))} className="inp" placeholder="Ej: Caniche"/></Field>
      <Field label="Fecha de nacimiento"><input value={d.nacimiento||""} onChange={e=>set("nacimiento",e.target.value.slice(0,14))} className="inp" placeholder="Ej: 10/12/2023"/></Field>
    </div>
    <Field label="Lugar de residencia"><input value={d.residencia||""} onChange={e=>set("residencia",e.target.value.slice(0,32))} className="inp" placeholder="Ej: Villa Sarita, Misiones"/></Field>
    <Field label="Tutor responsable"><input value={d.tutor||""} onChange={e=>set("tutor",e.target.value.slice(0,32))} className="inp" placeholder="Tu nombre"/></Field>
    <p className="text-[11px] mb-3" style={{color:C.muted}}>El número de DNI es el <b>legajo del registro</b> ({legajoDe(sel)}) y el QR abre la ficha de {sel.pet_name||"tu mascota"}: si se pierde, quien lo escanee te avisa.</p>
    <button onClick={descargar} disabled={!img} className="w-full py-3.5 rounded-2xl font-bold text-white mb-2" style={{background:C.brand}}>Descargar DNI</button>
    {/* Envío por mail desactivado temporalmente (falta configurar Brevo) */}
    <button onClick={imprimir} disabled={!img} className="w-full py-3 rounded-2xl font-bold text-sm" style={{background:C.brandSoft,color:C.brandDeep}}>Imprimir tamaño tarjeta</button>
  </div>);
}

/* --------------------- Registrar tu mascota (ficha + QR) ------------------ */
function RegistrarMascotaView({ go, onSave, flash }){
  const [f,setF]=useState({ petName:"", species:"perro", sex:"", color:"", features:"", zona:"Posadas", phone:"", whatsapp:"", notas:"", photo:null });
  const [saving,setSaving]=useState(false);
  const set=(k,v)=>setF(s=>({...s,[k]:v}));
  const fileRef=useRef(null);
  const onPhoto=async(e)=>{ const file=e.target.files&&e.target.files[0]; if(!file)return; const err=(typeof validateImage==="function")?validateImage(file):null; if(err){flash(err);return;} try{ const data=await compressImage(file); set("photo",data); }catch{ flash("No se pudo procesar la imagen."); } };
  const canSave=f.petName&&f.photo&&telValido(f.phone);
  const guardar=async()=>{ f.phone=telLocal(f.phone); f.whatsapp=f.phone; if(!canSave){flash("Completá nombre, foto y un WhatsApp válido.");return;} setSaving(true); const m=await onSave(f); setSaving(false); if(m){ go("qr_mascota"); } };
  return (<div className="px-4 pb-6">
    <Title back={()=>go("home")} title="Registrá tu mascota" tag="FUNCIONAL"/>
    <div className="rounded-2xl p-3 mb-4 text-[12px] flex gap-2" style={{background:C.brandSoft,color:C.ink}}><ShieldCheck size={16} className="shrink-0 mt-0.5" style={{color:C.brand}}/><span>Creá la ficha de tu mascota. Vas a obtener un <b>QR para imprimir y poner en su collar</b>. Si se pierde, quien la encuentre escanea el QR y te avisa, sin ver tus datos personales.</span></div>
    <button onClick={()=>fileRef.current&&fileRef.current.click()} className="w-full rounded-2xl overflow-hidden mb-3 flex items-center justify-center" style={{background:C.surface,border:`1.5px dashed ${C.line}`,height:f.photo?220:120}}>
      {f.photo? <img src={f.photo} alt="" className="w-full h-full object-cover"/> : <div className="text-center" style={{color:C.muted}}><Camera size={26} className="mx-auto mb-1"/><div className="text-sm font-semibold">Subir foto de tu mascota</div></div>}
    </button>
    <input ref={fileRef} type="file" accept="image/*" onChange={onPhoto} className="hidden"/>
    <div className="space-y-3">
      <Field label="Nombre *"><input value={f.petName} onChange={e=>set("petName",e.target.value)} className="inp" placeholder="Ej: Toby"/></Field>
      <div className="grid grid-cols-2 gap-3"><Field label="Especie"><select value={f.species} onChange={e=>set("species",e.target.value)} className="inp"><option value="perro">Perro</option><option value="gato">Gato</option><option value="otro">Otro</option></select></Field><Field label="Sexo"><select value={f.sex} onChange={e=>set("sex",e.target.value)} className="inp"><option value="">—</option><option>Macho</option><option>Hembra</option></select></Field></div>
      <Field label="Color"><input value={f.color} onChange={e=>set("color",e.target.value)} className="inp" placeholder="Ej: Marrón con blanco"/></Field>
      <Field label="Señas particulares"><input value={f.features} onChange={e=>set("features",e.target.value)} className="inp" placeholder="Ej: mancha en la oreja, collar rojo"/></Field>
      <Field label="Localidad"><select value={f.zona} onChange={e=>set("zona",e.target.value)} className="inp">{ZONA_LIST.map(z=><option key={z}>{z}</option>)}</select></Field>
      <Field label="WhatsApp de contacto *"><input inputMode="tel" value={f.phone} onChange={e=>set("phone",e.target.value)} className="inp" placeholder="Ej: 3764 123456"/>{f.phone&&!telValido(f.phone)&&<div className="text-[11px] mt-1 font-semibold" style={{color:C.lost}}>Escribí el número con la característica, sin 0 ni 15. Ej: 3764 123456</div>}</Field>
      <Field label="Notas (opcional)"><input value={f.notas} onChange={e=>set("notas",e.target.value)} className="inp" placeholder="Ej: es asustadiza, no muerde"/></Field>
    </div>
    <button onClick={guardar} disabled={saving||!canSave} className="mt-5 w-full py-3.5 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:canSave?C.brand:C.line}}>{saving&&<Loader2 size={18} className="animate-spin"/>}Crear ficha y generar QR</button>
  </div>);
}

/* ------------------------- QR de la mascota ------------------------------ */
function VistaVacia({ go, texto }){
  return (<div className="px-4 pt-10 text-center"><div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center" style={{background:C.brandSoft}}><PawPrint size={30} color={C.brand}/></div><p className="font-bold mt-3">{texto||"No hay nada para mostrar."}</p><button onClick={()=>go("home")} className="mt-4 w-full py-3 rounded-2xl font-bold text-white" style={{background:C.brand}}>Volver al inicio</button></div>);
}

function QRMascotaView({ go, mascota, flash }){
  const canvasRef=useRef(null);
  const [listo,setListo]=useState(false);
  const url=mascotaURL(mascota.codigo);
  const [qrError,setQrError]=useState(false);
  useEffect(()=>{ try{ if(canvasRef.current){ drawQROnCanvas(canvasRef.current,url,240,"#000000","#FFFFFF"); setListo(true); setQrError(false); } }catch(e){ setQrError(true); } },[url]);
  const descargarPoster=async()=>{
    const W=1080,H=1500; const cv=document.createElement("canvas"); cv.width=W;cv.height=H; const x=cv.getContext("2d");
    x.fillStyle="#FFFFFF";x.fillRect(0,0,W,H); x.strokeStyle="#0E7C6B";x.lineWidth=10;x.strokeRect(24,24,W-48,H-48);
    x.fillStyle="#0E7C6B";x.fillRect(24,24,W-48,150); x.fillStyle="#FFFFFF";x.textAlign="center";x.font="800 68px sans-serif";x.fillText("¡AYUDAME A VOLVER!",W/2,118);
    // foto
    await new Promise((res)=>{ if(mascota.photo){const img=new Image();img.crossOrigin="anonymous";img.onload=()=>{const r=Math.max(400/img.width,400/img.height),iw=img.width*r,ih=img.height*r;x.save();x.beginPath();x.arc(W/2,390,200,0,7);x.clip();x.drawImage(img,W/2-iw/2,390-ih/2,iw,ih);x.restore();res();};img.onerror=res;img.src=mascota.photo;}else res(); });
    x.fillStyle="#12211C";x.textAlign="center";x.font="800 70px sans-serif";x.fillText((mascota.pet_name||mascota.petName||"").toUpperCase(),W/2,660);
    x.fillStyle="#5F726B";x.font="400 32px sans-serif";x.fillText("Escaneá el código para avisar dónde estoy",W/2,708);
    // QR grande y NEGRO (máxima legibilidad)
    const qSize=440; const qcv=document.createElement("canvas"); drawQROnCanvas(qcv,url,qSize,"#000000","#FFFFFF");
    x.drawImage(qcv,W/2-qSize/2,750,qSize,qSize);
    // franja verde
    x.fillStyle="#159A5A";x.beginPath();x.roundRect(140,1240,W-280,80,16);x.fill(); x.fillStyle="#FFFFFF";x.font="800 32px sans-serif";x.fillText("Sin exponer los datos del dueño",W/2,1290);
    // marca (con espacio suficiente)
    x.fillStyle="#0E7C6B";x.font="800 34px sans-serif";x.fillText("🐾 MASCOTAS PERDIDAS MISIONES",W/2,1380);
    x.fillStyle="#5F726B";x.font="400 26px sans-serif";x.fillText(SITE_HOST,W/2,1425);
    const url2=cv.toDataURL("image/png"); const a=document.createElement("a"); a.href=url2; a.download=`qr-${mascota.pet_name||mascota.codigo}.png`; a.click(); flash("Póster descargado ✓");
  };
  const soloQR=()=>{ const cv=document.createElement("canvas"); drawQROnCanvas(cv,url,1000,"#000000","#FFFFFF"); const W=1000+2*80; const out=document.createElement("canvas"); out.width=W; out.height=W; const x=out.getContext("2d"); x.fillStyle="#FFFFFF"; x.fillRect(0,0,W,W); x.drawImage(cv,80,80,1000,1000); return out.toDataURL("image/png"); };
  const descargarSoloQR=()=>{ const a=document.createElement("a"); a.href=soloQR(); a.download=`qr-solo-${mascota.pet_name||mascota.codigo}.png`; a.click(); flash("QR descargado ✓"); };
  const imprimirSoloQR=()=>{ const img=soloQR(); const w=window.open("","_blank"); if(!w){flash("Permití las ventanas emergentes para imprimir.");return;} w.document.write(`<html><head><title>QR</title><style>@page{margin:15mm}body{margin:0;display:flex;flex-wrap:wrap;gap:10mm}img{width:40mm;height:40mm}</style></head><body>${Array(6).fill(`<img src="${img}">`).join("")}<script>window.onload=()=>{window.print();}<\/script></body></html>`); w.document.close(); };
  return (<div className="px-4 pb-6 text-center">
    <Title back={()=>go("mis_mascotas")} title="QR de tu mascota" tag="FUNCIONAL"/>
    <div className="rounded-3xl p-5 mt-1" style={{background:C.surface,border:`1px solid ${C.line}`}}>
      <div className="text-lg font-extrabold">{mascota.pet_name||mascota.petName} 🐾</div>
      <div className="text-[12px] mb-3" style={{color:C.muted}}>Código: <b>{mascota.codigo}</b></div>
      <div className="inline-block rounded-2xl p-3" style={{background:"#fff",border:`1px solid ${C.line}`}}><canvas ref={canvasRef}/></div>
      <p className="text-[12px] mt-3" style={{color:C.muted}}>Cuando alguien escanee este QR, verá la ficha de {mascota.pet_name||"tu mascota"} y podrá avisarte que la encontró — <b>sin ver tu teléfono</b>.</p>
    </div>
    <button onClick={descargarPoster} className="mt-4 w-full py-3.5 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:C.brand}}><Copy size={18}/> Descargar póster con el QR</button>
    <div className="grid grid-cols-2 gap-2 mt-2"><button onClick={descargarSoloQR} className="py-3 rounded-2xl font-bold text-sm" style={{background:C.brandSoft,color:C.brandDeep}}>Descargar solo el QR</button><button onClick={imprimirSoloQR} className="py-3 rounded-2xl font-bold text-sm" style={{background:C.brandSoft,color:C.brandDeep}}>Imprimir solo el QR</button></div>
    <p className="text-[11px] mt-2" style={{color:C.muted}}>"Imprimir solo el QR" arma una hoja con 6 códigos de 4 cm, listos para recortar y poner en el collar o la chapita.</p>
    <button onClick={()=>go("mis_mascotas")} className="mt-3 w-full py-3 rounded-2xl font-bold" style={{background:C.surface,border:`1px solid ${C.line}`}}>Ver mis mascotas</button>
  </div>);
}

/* ---------------- Página pública (se abre al escanear el QR) -------------- */
function MascotaPublicaView({ go, mascota, onReport, flash }){
  const [f,setF]=useState({quien:"",contacto:"",zona:"",nota:""});
  const [busy,setBusy]=useState(false);const [ok,setOk]=useState(false);
  const set=(k,v)=>setF(s=>({...s,[k]:v}));
  const enviar=async()=>{ if(!f.quien||!f.contacto){flash("Dejá tu nombre y tu WhatsApp.");return;} if(!telValido(f.contacto)){flash("Revisá tu WhatsApp: con característica, sin 0 ni 15. Ej: 3764 123456");return;} setBusy(true); const r=await onReport(mascota,f); setBusy(false); if(r)setOk(true); };
  const nombre=mascota.pet_name||mascota.petName||"esta mascota";
  if(ok)return (<div className="px-4 pt-10 text-center"><div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center" style={{background:C.brandSoft}}><Check size={32} color={C.brand}/></div><h2 className="text-xl font-extrabold mt-3">¡Gracias! 🐾</h2><p className="text-sm mt-1" style={{color:C.muted}}>Le avisamos al dueño de {nombre} que la viste. Sos un sol por ayudar. ❤️</p><button onClick={()=>go("home")} className="mt-5 w-full py-3 rounded-2xl font-bold text-white" style={{background:C.brand}}>Ir a Mascotas Perdidas Misiones</button></div>);
  return (<div className="px-4 pb-6">
    <div className="text-center pt-4"><div className="text-[11px] font-extrabold tracking-wide" style={{color:C.brand}}>🐾 MASCOTAS PERDIDAS MISIONES</div></div>
    <div className="rounded-3xl overflow-hidden mt-3" style={{background:C.surface,border:`2px solid ${C.brand}`}}>
      <div className="px-4 py-2.5 text-white font-extrabold text-center" style={{background:C.brand}}>¡Hola! Soy {nombre} 🐾</div>
      {mascota.photo && <img src={mascota.photo} alt="" className="w-full object-cover" style={{maxHeight:280}}/>}
      <div className="p-4">
        <p className="text-center text-sm font-semibold mb-3" style={{color:C.ink}}>Si me encontraste, dejá tu aviso acá abajo y mi familia te va a contactar. ¡Gracias por ayudarme a volver a casa!</p>
        <div className="grid grid-cols-2 gap-2 text-[13px] mb-3">
          {mascota.species&&<Info2 label="Especie" v={mascota.species}/>}
          {mascota.color&&<Info2 label="Color" v={mascota.color}/>}
          {mascota.features&&<div className="col-span-2"><Info2 label="Señas" v={mascota.features}/></div>}
          {mascota.notas&&<div className="col-span-2"><Info2 label="Notas" v={mascota.notas}/></div>}
        </div>
      </div>
    </div>
    <div className="mt-4 rounded-2xl p-4" style={{background:C.surface,border:`1px solid ${C.line}`}}>
      <div className="font-extrabold text-sm mb-3">📍 Avisar que la vi</div>
      <div className="space-y-3">
        <Field label="Tu nombre *"><input value={f.quien} onChange={e=>set("quien",e.target.value)} className="inp" placeholder="¿Cómo te llamás?"/></Field>
        <Field label="Tu WhatsApp *"><input inputMode="tel" value={f.contacto} onChange={e=>set("contacto",e.target.value)} className="inp" placeholder="Ej: 3764 123456"/>{f.contacto&&!telValido(f.contacto)&&<div className="text-[11px] mt-1 font-semibold" style={{color:C.lost}}>Con característica, sin 0 ni 15. Ej: 3764 123456</div>}</Field>
        <Field label="¿Dónde la viste?"><input value={f.zona} onChange={e=>set("zona",e.target.value)} className="inp" placeholder="Zona o dirección aproximada"/></Field>
        <Field label="Mensaje"><textarea value={f.nota} onChange={e=>set("nota",e.target.value)} rows={3} className="inp" placeholder="Contá cómo está, dónde, etc."/></Field>
      </div>
      <button onClick={enviar} disabled={busy} className="mt-4 w-full py-3.5 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:C.brand}}>{busy&&<Loader2 size={18} className="animate-spin"/>}Enviar aviso</button>
    </div>
  </div>);
}

/* ------------------------- Mis mascotas registradas ----------------------- */

/* ===================== CALENDARIO DE VACUNACIÓN + ALERTAS ===================== */
/* Plan orientativo usado en Argentina. Siempre aclarar: lo confirma el/la veterinario/a. */
const VAC_PLANES = {
  perro: {
    cachorro: [
      { nombre:"Séxtuple / Quíntuple (1ª dosis)", dias:45 },
      { nombre:"Séxtuple / Quíntuple (2ª dosis)", dias:66 },
      { nombre:"Séxtuple / Quíntuple (3ª dosis)", dias:87, repetir:"12m" },
      { nombre:"Antirrábica", dias:120, repetir:"12m" },
      { nombre:"Desparasitación interna", dias:30, repetir:"3m" },
    ],
    adulto: [
      { nombre:"Séxtuple (refuerzo anual)", meses:12, repetir:"12m" },
      { nombre:"Antirrábica", meses:12, repetir:"12m" },
      { nombre:"Desparasitación interna", meses:3, repetir:"3m" },
    ],
  },
  gato: {
    cachorro: [
      { nombre:"Triple felina (1ª dosis)", dias:60 },
      { nombre:"Triple felina (2ª dosis)", dias:81, repetir:"12m" },
      { nombre:"Antirrábica", dias:120, repetir:"12m" },
      { nombre:"Desparasitación interna", dias:30, repetir:"3m" },
    ],
    adulto: [
      { nombre:"Triple felina (refuerzo anual)", meses:12, repetir:"12m" },
      { nombre:"Antirrábica", meses:12, repetir:"12m" },
      { nombre:"Desparasitación interna", meses:3, repetir:"3m" },
    ],
  },
};
const VAC_NOMBRES = ["Antirrábica","Séxtuple","Quíntuple","Triple felina","Leucemia felina","Tos de las perreras","Leptospirosis","Desparasitación interna","Pipeta / antipulgas","Control veterinario"];
const VAC_REPETIR = { no:"Una sola vez", "21d":"En 21 días", "3m":"Cada 3 meses", "6m":"Cada 6 meses", "12m":"Cada año" };
const pad2 = (n)=>String(n).padStart(2,"0");
const isoDia = (d)=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
const diaDe = (s)=>{ const [y,m,d]=(s||"").split("-").map(Number); return new Date(y||2000,(m||1)-1,d||1); };
const hoyISO = ()=>isoDia(new Date());
const sumarDias = (s,n)=>{ const d=diaDe(s); d.setDate(d.getDate()+n); return isoDia(d); };
const sumarMeses = (s,n)=>{ const d=diaDe(s); const dia=d.getDate(); d.setDate(1); d.setMonth(d.getMonth()+n); const ult=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(); d.setDate(Math.min(dia,ult)); return isoDia(d); };
const proximaFecha = (desde,rep)=> rep==="21d"?sumarDias(desde,21) : rep==="3m"?sumarMeses(desde,3) : rep==="6m"?sumarMeses(desde,6) : rep==="12m"?sumarMeses(desde,12) : null;
const diasHasta = (s)=>Math.round((diaDe(s)-diaDe(hoyISO()))/86400000);
const fmtDia = (s)=>{ try{ return diaDe(s).toLocaleDateString("es-AR",{day:"numeric",month:"long",year:"numeric"}); }catch{ return s; } };
const vacId = ()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const especieVac = (m)=> (m&&m.species==="gato") ? "gato" : "perro";
const estadoVac = (v)=>{ if(v.hecha) return { t:"Aplicada", c:C.found, bg:"#E3F4EA" }; const d=diasHasta(v.fecha); if(d<0) return { t:`Vencida hace ${-d} día${d===-1?"":"s"}`, c:C.lost, bg:"#FBE7E7" }; if(d===0) return { t:"¡Es hoy!", c:C.lost, bg:"#FBE7E7" }; if(d<=14) return { t:`Faltan ${d} día${d===1?"":"s"}`, c:C.seen, bg:"#FBF0DA" }; return { t:`Faltan ${d} días`, c:C.brand, bg:C.brandSoft }; };
const vacPendientes = (m)=> (Array.isArray(m&&m.vacunas)?m.vacunas:[]).filter(v=>!v.hecha).sort((a,b)=>a.fecha.localeCompare(b.fecha));
// Vacunas vencidas o que vencen en los próximos 7 días, de todas mis mascotas
const vacunasUrgentes = (mascotas)=> mascotas.flatMap(m=>vacPendientes(m).filter(v=>diasHasta(v.fecha)<=7).map(v=>({m,v}))).sort((a,b)=>a.v.fecha.localeCompare(b.v.fecha));

/* ---- Alertas en el celular: archivo de calendario (.ics) con 3 alarmas + link a Google Calendar ---- */
const icsTxt = (s)=>(s||"").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\n/g,"\\n");
const icsFecha = (s,h)=>s.replace(/-/g,"")+"T"+h;
function crearICS(mascota, items){
  const nombre=mascota.pet_name||mascota.petName||"tu mascota";
  const ahora=new Date(); const stamp=`${ahora.getUTCFullYear()}${pad2(ahora.getUTCMonth()+1)}${pad2(ahora.getUTCDate())}T${pad2(ahora.getUTCHours())}${pad2(ahora.getUTCMinutes())}00Z`;
  const ev=items.map(v=>[
    "BEGIN:VEVENT",
    `UID:${v.id}-${mascota.codigo||"mp"}@mascotasperdidasmisiones`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${icsFecha(v.fecha,"100000")}`,
    `DTEND:${icsFecha(v.fecha,"103000")}`,
    `SUMMARY:${icsTxt(`💉 ${v.nombre} de ${nombre}`)}`,
    `DESCRIPTION:${icsTxt(`Recordatorio de Mascotas Perdidas Misiones.\nLlevá a ${nombre} a vacunar: ${v.nombre}.\nAl volver, marcala como aplicada en ${mascotaURL(mascota.codigo)}\nAntirrábica gratis en IMUSA Posadas.`)}`,
    "BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${icsTxt(`En 1 semana: ${v.nombre} de ${nombre}`)}`,"TRIGGER:-P7D","END:VALARM",
    "BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${icsTxt(`Mañana: ${v.nombre} de ${nombre}`)}`,"TRIGGER:-P1D","END:VALARM",
    "BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${icsTxt(`Hoy: ${v.nombre} de ${nombre}`)}`,"TRIGGER:-PT1H","END:VALARM",
    "END:VEVENT"
  ].join("\r\n"));
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Mascotas Perdidas Misiones//Vacunas//ES","CALSCALE:GREGORIAN","METHOD:PUBLISH",...ev,"END:VCALENDAR"].join("\r\n");
}
function descargarICS(mascota, items){
  const blob=new Blob([crearICS(mascota,items)],{type:"text/calendar;charset=utf-8"});
  const url=URL.createObjectURL(blob); const a=document.createElement("a");
  a.href=url; a.download=`vacunas-${sinTildes(mascota.pet_name||"mascota").replace(/[^a-z0-9]+/g,"-")}.ics`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),4000);
}
const linkGoogleCal = (mascota,v)=>{ const nombre=mascota.pet_name||mascota.petName||"tu mascota"; const p=new URLSearchParams({ action:"TEMPLATE", text:`💉 ${v.nombre} de ${nombre}`, dates:`${icsFecha(v.fecha,"100000")}/${icsFecha(v.fecha,"103000")}`, ctz:"America/Argentina/Buenos_Aires", details:`Recordatorio de Mascotas Perdidas Misiones. Al volver, marcala como aplicada en ${mascotaURL(mascota.codigo)}` }); return `https://calendar.google.com/calendar/render?${p.toString()}`; };
const esIOS = ()=>{ try{ return /iPhone|iPad|iPod/i.test(navigator.userAgent); }catch{ return false; } };

function BannerVacunas({ urgentes, onOpen }){
  if(!urgentes.length) return null;
  const {m,v}=urgentes[0]; const d=diasHasta(v.fecha); const nombre=m.pet_name||m.petName;
  const cuando = d<0?`venció hace ${-d} día${d===-1?"":"s"}`:d===0?"es HOY":d===1?"es mañana":`es en ${d} días`;
  return (<button onClick={()=>onOpen(m)} className="mx-4 mt-3 w-[calc(100%-2rem)] rounded-2xl p-3.5 flex items-center gap-3 text-left text-white" style={{background:d<=0?C.lost:C.seen}}>
    <span className="text-2xl shrink-0" aria-hidden="true">💉</span>
    <div className="flex-1"><div className="font-extrabold text-[14px]">La {v.nombre} de {nombre} {cuando}</div><div className="text-[12px] opacity-95">{urgentes.length>1?`Y ${urgentes.length-1} recordatorio${urgentes.length>2?"s":""} más. `:""}Tocá para ver su calendario de vacunas.</div></div>
    <ChevronRight size={18}/>
  </button>);
}

function VacunasView({ go, mascota, onSave, flash }){
  const nombre=mascota.pet_name||mascota.petName||"tu mascota";
  const esp=especieVac(mascota);
  const [lista,setLista]=useState(Array.isArray(mascota.vacunas)?mascota.vacunas:[]);
  const [saving,setSaving]=useState(false);
  const [modo,setModo]=useState(null); // "plan" | "manual"
  const [etapa,setEtapa]=useState("cachorro");
  const [base,setBase]=useState(hoyISO());
  const [f,setF]=useState({ nombre:"Antirrábica", fecha:sumarDias(hoyISO(),7), repetir:"12m" });
  const [agendar,setAgendar]=useState(false);

  const guardar=async(nueva,msj)=>{ setSaving(true); const ok=await onSave(nueva); setSaving(false); if(ok){ setLista(nueva); if(msj)flash(msj); } return ok; };
  const pendientes=[...lista].filter(v=>!v.hecha).sort((a,b)=>a.fecha.localeCompare(b.fecha));
  const historial=[...lista].filter(v=>v.hecha).sort((a,b)=>(b.hechaEl||b.fecha).localeCompare(a.hechaEl||a.fecha));

  const armarPlan=async()=>{
    const plan=VAC_PLANES[esp][etapa];
    let nuevos=plan.map(p=>({ id:vacId(), nombre:p.nombre, fecha: p.dias!=null?sumarDias(base,p.dias):sumarMeses(base,p.meses), repetir:p.repetir||"no", hecha:false }));
    // Si es cachorro y alguna dosis ya pasó, la dejamos para que la marquen como aplicada o la reprogramen
    nuevos=nuevos.filter(n=>!pendientes.some(p=>sinTildes(p.nombre)===sinTildes(n.nombre)&&!p.hecha));
    if(!nuevos.length){ flash("Ese plan ya está cargado."); setModo(null); return; }
    const ok=await guardar([...lista,...nuevos],`Calendario armado: ${nuevos.length} recordatorio${nuevos.length>1?"s":""} 💉`);
    if(ok){ setModo(null); setAgendar(true); }
  };
  const agregarManual=async()=>{ if(!f.nombre.trim()||!f.fecha){ flash("Completá la vacuna y la fecha."); return; } const ok=await guardar([...lista,{ id:vacId(), nombre:clean(f.nombre,60), fecha:f.fecha, repetir:f.repetir, hecha:false }],"Recordatorio agregado 💉"); if(ok){ setModo(null); setAgendar(true); } };
  const marcarHecha=async(v)=>{ const hoy=hoyISO(); let nueva=lista.map(x=>x.id===v.id?{...x,hecha:true,hechaEl:hoy}:x); const prox=proximaFecha(hoy,v.repetir); let msj=`¡Listo! ${v.nombre} aplicada ✅`; if(prox){ nueva=[...nueva,{ id:vacId(), nombre:(()=>{ const b=v.nombre.replace(/\s*\(\dª dosis\)/,"").replace(/\s*\(refuerzo anual\)/,""); return v.repetir==="12m"&&!/Antirr|Despar|Control|Pipeta/i.test(b)?b+" (refuerzo anual)":b; })(), fecha:prox, repetir:v.repetir, hecha:false }]; msj+=` · Próxima: ${fmtDia(prox)}`; } const ok=await guardar(nueva,msj); if(ok&&prox)setAgendar(true); };
  const borrar=async(v)=>{ if(typeof window!=="undefined"&&!window.confirm(`¿Borrar "${v.nombre}"?`))return; await guardar(lista.filter(x=>x.id!==v.id),"Recordatorio borrado"); };
  const cambiarFecha=async(v,fecha)=>{ if(!fecha)return; await guardar(lista.map(x=>x.id===v.id?{...x,fecha}:x),"Fecha actualizada. Volvé a agendarla en tu celular 📅"); };

  const inp="w-full rounded-xl px-3 py-2.5 text-sm outline-none";
  const inpSt={background:C.surface,border:`1px solid ${C.line}`};

  return (<div className="px-4 pb-6">
    <Title back={()=>go("mis_mascotas")} title={`Vacunas de ${nombre}`}/>
    <div className="rounded-2xl p-3 mb-4 text-[12px] flex gap-2" style={{background:C.brandSoft,color:C.ink}}><Bell size={16} className="shrink-0 mt-0.5" style={{color:C.brand}}/><span>Armá el calendario de vacunas de {nombre} y agendalo en tu celular: <b>te avisa 1 semana antes, el día anterior y el mismo día</b>. Gratis y sin instalar nada.</span></div>

    {pendientes.length>0 && <button onClick={()=>setAgendar(true)} className="w-full mb-4 py-3.5 rounded-2xl font-extrabold text-white flex items-center justify-center gap-2 shadow" style={{background:C.brand}}><CalendarDays size={18}/> Activar alertas en mi celular</button>}

    <h3 className="font-extrabold text-[15px] mb-2">Próximas</h3>
    {pendientes.length===0 ? <Empty text={`Todavía no hay vacunas agendadas para ${nombre}. Armá su calendario abajo 👇`}/> :
    <div className="space-y-2.5">{pendientes.map(v=>{ const e=estadoVac(v); return (
      <div key={v.id} className="rounded-2xl p-3.5" style={{background:C.surface,border:`1.5px solid ${e.c}55`}}>
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-xl" style={{background:e.bg}} aria-hidden="true">💉</div>
          <div className="flex-1 min-w-0"><div className="font-bold text-sm">{v.nombre}</div><div className="text-[12px]" style={{color:C.muted}}>{fmtDia(v.fecha)}{v.repetir&&v.repetir!=="no"?` · ${VAC_REPETIR[v.repetir]}`:""}</div><span className="inline-block mt-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full" style={{background:e.bg,color:e.c}}>{e.t}</span></div>
          <button onClick={()=>borrar(v)} aria-label="Borrar" className="p-1.5 rounded-lg" style={{color:C.muted}}><Trash2 size={15}/></button>
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={()=>marcarHecha(v)} disabled={saving} className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1" style={{background:C.found}}><Check size={14}/> Ya se la di</button>
          <label className="py-2.5 px-3 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer" style={{background:C.brandSoft,color:C.brandDeep}}><Pencil size={13}/> Cambiar fecha<input type="date" className="sr-only" defaultValue={v.fecha} onChange={(ev)=>cambiarFecha(v,ev.target.value)}/></label>
        </div>
      </div>);})}</div>}

    {/* Armar calendario */}
    {!modo && <div className="grid grid-cols-2 gap-2 mt-4">
      <button onClick={()=>setModo("plan")} className="rounded-2xl p-3.5 text-left" style={{background:C.surface,border:`1px solid ${C.line}`}}><Sparkles size={20} color={C.brand}/><div className="font-bold text-[13px] mt-1">Armar plan sugerido</div><div className="text-[10px]" style={{color:C.muted}}>Para {esp==="gato"?"gatos":"perros"}, cachorros o adultos</div></button>
      <button onClick={()=>setModo("manual")} className="rounded-2xl p-3.5 text-left" style={{background:C.surface,border:`1px solid ${C.line}`}}><Plus size={20} color={C.brand}/><div className="font-bold text-[13px] mt-1">Agregar una vacuna</div><div className="text-[10px]" style={{color:C.muted}}>La que te indicó tu veterinario/a</div></button>
    </div>}

    {modo==="plan" && <div className="mt-4 rounded-2xl p-4" style={{background:C.surface,border:`1px solid ${C.line}`}}>
      <div className="font-extrabold text-sm mb-2">Plan sugerido para {esp==="gato"?"gatos":"perros"}</div>
      <div className="flex gap-2 mb-3">{[["cachorro",esp==="gato"?"Es gatito/a":"Es cachorro/a"],["adulto","Es adulto/a"]].map(([k,l])=><button key={k} onClick={()=>{setEtapa(k);setBase(hoyISO());}} className="flex-1 py-2.5 rounded-xl text-xs font-bold" style={{background:etapa===k?C.brand:C.bg,color:etapa===k?"#fff":C.muted,border:`1px solid ${etapa===k?C.brand:C.line}`}}>{l}</button>)}</div>
      <Field label={etapa==="cachorro"?"Fecha de nacimiento (aproximada)":"¿Cuándo fue su última vacuna anual? (si no sabés, dejá hoy)"}><input type="date" value={base} max={hoyISO()} onChange={e=>setBase(e.target.value)} className={inp} style={inpSt}/></Field>
      <div className="mt-3 space-y-1">{VAC_PLANES[esp][etapa].map(p=>{ const fe=p.dias!=null?sumarDias(base,p.dias):sumarMeses(base,p.meses); return <div key={p.nombre} className="flex justify-between text-[12px] py-1 border-b" style={{borderColor:C.line}}><span>💉 {p.nombre}</span><b style={{color:diasHasta(fe)<0?C.lost:C.ink}}>{fmtDia(fe)}</b></div>; })}</div>
      <p className="text-[10px] mt-2" style={{color:C.muted}}>Es un plan orientativo. Las fechas finales las define tu veterinario/a. Si alguna fecha ya pasó, se marca en rojo: aplicala o tocá "Cambiar fecha".</p>
      <div className="flex gap-2 mt-3"><button onClick={armarPlan} disabled={saving} className="flex-1 py-3 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:C.brand}}>{saving&&<Loader2 size={16} className="animate-spin"/>}Armar calendario</button><button onClick={()=>setModo(null)} className="px-4 py-3 rounded-2xl font-bold" style={{background:C.bg,border:`1px solid ${C.line}`}}>Cancelar</button></div>
    </div>}

    {modo==="manual" && <div className="mt-4 rounded-2xl p-4 space-y-3" style={{background:C.surface,border:`1px solid ${C.line}`}}>
      <div className="font-extrabold text-sm">Agregar vacuna o control</div>
      <Field label="Vacuna"><input list="mp-vac-nombres" value={f.nombre} onChange={e=>setF({...f,nombre:e.target.value})} className={inp} style={inpSt} placeholder="Ej: Antirrábica"/><datalist id="mp-vac-nombres">{VAC_NOMBRES.map(n=><option key={n} value={n}/>)}</datalist></Field>
      <Field label="¿Cuándo le toca?"><input type="date" value={f.fecha} onChange={e=>setF({...f,fecha:e.target.value})} className={inp} style={inpSt}/></Field>
      <Field label="¿Se repite?"><select value={f.repetir} onChange={e=>setF({...f,repetir:e.target.value})} className={inp} style={inpSt}>{Object.entries(VAC_REPETIR).map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></Field>
      <div className="flex gap-2"><button onClick={agregarManual} disabled={saving} className="flex-1 py-3 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:C.brand}}>{saving&&<Loader2 size={16} className="animate-spin"/>}Agregar</button><button onClick={()=>setModo(null)} className="px-4 py-3 rounded-2xl font-bold" style={{background:C.bg,border:`1px solid ${C.line}`}}>Cancelar</button></div>
    </div>}

    {historial.length>0 && <><h3 className="font-extrabold text-[15px] mt-6 mb-2">Libreta sanitaria</h3>
      <div className="rounded-2xl overflow-hidden" style={{background:C.surface,border:`1px solid ${C.line}`}}>{historial.map(v=><div key={v.id} className="flex items-center gap-2 px-3.5 py-2.5 border-b last:border-0 text-[12px]" style={{borderColor:C.line}}><Check size={14} color={C.found}/><span className="flex-1 font-semibold">{v.nombre}</span><span style={{color:C.muted}}>{fmtDia(v.hechaEl||v.fecha)}</span></div>)}</div></>}

    <a href="https://posadas.gov.ar/imusa" target="_blank" rel="noreferrer" className="mt-4 w-full rounded-2xl p-3 flex items-center gap-3" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{background:C.brandSoft,color:C.brand}}><Stethoscope size={17}/></div><div className="flex-1"><div className="font-bold text-[13px]">Antirrábica gratis en IMUSA Posadas</div><div className="text-[10px]" style={{color:C.muted}}>Consultá días y lugares de vacunación</div></div><ChevronRight size={15} color={C.muted}/></a>

    {/* Hoja: activar alertas en el celular */}
    {agendar && pendientes.length>0 && <div className="fixed inset-0 z-50 flex items-end justify-center" style={{background:"rgba(0,0,0,.45)"}} onClick={()=>setAgendar(false)}>
      <div className="w-full max-w-md rounded-t-3xl p-5 pb-7 max-h-[85vh] overflow-y-auto" style={{background:C.bg}} onClick={e=>e.stopPropagation()}>
        <div className="flex items-center justify-between mb-1"><div className="font-extrabold text-base">📅 Alertas en tu celular</div><button onClick={()=>setAgendar(false)} aria-label="Cerrar"><X size={20}/></button></div>
        <p className="text-[12px] mb-4" style={{color:C.muted}}>Guardá las vacunas de {nombre} en el calendario de tu celular y te va a sonar la alarma aunque no abras la página.</p>
        <button onClick={()=>{ descargarICS(mascota,pendientes); flash(esIOS()?"Tocá “Agregar todo” para guardarlas 📅":"Abrí el archivo descargado con tu Calendario 📅"); }} className="w-full py-3.5 rounded-2xl font-extrabold text-white flex items-center justify-center gap-2" style={{background:C.brand}}><Download size={18}/> Guardar todas ({pendientes.length}) con 3 alarmas</button>
        <p className="text-[10px] mt-1.5 mb-4 text-center" style={{color:C.muted}}>{esIOS()?"iPhone: se abre el Calendario → tocá “Agregar todo”.":"Android: abrí el archivo .ics descargado y elegí Calendario."} Avisa 1 semana antes, el día anterior y 1 hora antes.</p>
        <div className="text-[12px] font-bold mb-2">O agendalas una por una en Google Calendar:</div>
        <div className="space-y-2">{pendientes.map(v=><a key={v.id} href={linkGoogleCal(mascota,v)} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[12px]" style={{background:C.surface,border:`1px solid ${C.line}`}}><CalendarDays size={15} color={C.brand}/><span className="flex-1 font-semibold truncate">{v.nombre}</span><span style={{color:C.muted}}>{diaDe(v.fecha).toLocaleDateString("es-AR",{day:"numeric",month:"short"})}</span><ChevronRight size={14} color={C.muted}/></a>)}</div>
        <p className="text-[10px] mt-3" style={{color:C.muted}}>Tip: si cambiás una fecha o agregás vacunas, volvé a tocar “Activar alertas”.</p>
      </div>
    </div>}
  </div>);
}

function MisMascotasView({ go, mascotas=[], user, onDelete, avistamientos=[], irQr, irDni=()=>{}, irVacunas=()=>{}, avisosVistos={}, marcarVistos=()=>{} }){
  const esNuevo=(a)=>!avisosVistos[a.mascota_codigo]||new Date(a.created_at)>new Date(avisosVistos[a.mascota_codigo]);
  const [verAvisos,setVerAvisos]=useState(null); // mascota cuyos avisos se muestran
  const fmtFecha=(f)=>{ try{ return new Date(f).toLocaleDateString("es-AR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}); }catch{ return ""; } };

  if(verAvisos){
    const avisos=avistamientos.filter(a=>a.mascota_codigo===verAvisos.codigo);
    return (<div className="px-4 pb-6">
      <Title back={()=>setVerAvisos(null)} title={`Avisos de ${verAvisos.pet_name||verAvisos.petName}`} tag="FUNCIONAL"/>
      <div className="rounded-2xl p-3 mb-4 text-[12px] flex gap-2" style={{background:C.brandSoft,color:C.ink}}><Bell size={16} className="shrink-0 mt-0.5" style={{color:C.brand}}/><span>Estas personas escanearon el QR de {verAvisos.pet_name||verAvisos.petName} y dejaron un aviso. ¡Contactalas para reencontrarte! 🐾</span></div>
      {avisos.length===0 ? <Empty text="Todavía no hay avisos para esta mascota."/> :
      <div className="space-y-2.5">{avisos.map(a=>(
        <div key={a.id} className="rounded-2xl p-3.5" style={{background:C.surface,border:`1px solid ${C.line}`}}>
          <div className="flex items-center justify-between"><div className="font-bold text-sm">{a.quien||"Alguien"}</div><div className="text-[10px]" style={{color:C.muted}}>{fmtFecha(a.created_at)}</div></div>
          {a.zona&&<div className="text-[12px] mt-1 flex items-center gap-1" style={{color:C.ink}}><MapPin size={12}/> La vio en: {a.zona}</div>}
          {a.nota&&<div className="text-[12px] mt-1" style={{color:C.muted}}>{a.nota}</div>}
          {a.contacto&&<div className="flex gap-2 mt-2.5"><a href={`https://wa.me/${waNum(a.contacto)}?text=${encodeURIComponent(`Hola${a.quien?" "+a.quien:""} 👋 Soy quien busca a ${verAvisos.pet_name||verAvisos.petName||"mi mascota"}. Vi tu aviso en Mascotas Perdidas Misiones${a.zona?` de que la viste en ${a.zona}`:""}. ¿Me podés contar más? ¡Gracias!`)}`} target="_blank" rel="noreferrer" className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white text-center flex items-center justify-center gap-1" style={{background:C.found}}><Phone size={13}/> Contactar por WhatsApp</a><a href={`tel:+${waNum(a.contacto)}`} className="py-2.5 px-3 rounded-xl text-xs font-bold text-center" style={{background:C.brandSoft,color:C.brandDeep}}>Llamar</a></div>}
        </div>
      ))}</div>}
    </div>);
  }

  return (<div className="px-4 pb-6">
    <Title back={()=>go("home")} title="Mis mascotas" tag="FUNCIONAL"/>
    <button onClick={()=>go("registrar_mascota")} className="w-full py-3 rounded-2xl font-bold text-white flex items-center justify-center gap-2 mb-4" style={{background:C.brand}}><Plus size={18}/> Registrar una mascota</button>
    {mascotas.length===0 ? <Empty text="Todavía no registraste ninguna mascota. Registrala para tener su QR de seguridad."/> :
    <div className="space-y-3">{mascotas.map(m=>{ const lista=avistamientos.filter(a=>a.mascota_codigo===m.codigo); const avisos=lista.length; const nuevos=lista.filter(esNuevo).length; return (
      <div key={m.id} className="rounded-2xl overflow-hidden" style={{background:C.surface,border:`1px solid ${avisos>0?C.found:C.line}`}}>
        <div className="flex items-center gap-3 p-3">
          {m.photo? <img src={m.photo} alt="" className="w-14 h-14 rounded-xl object-cover"/> : <div className="w-14 h-14 rounded-xl flex items-center justify-center" style={{background:C.brandSoft}}>🐾</div>}
          <div className="flex-1 min-w-0"><div className="font-bold text-sm">{m.pet_name||m.petName}</div><div className="text-[11px]" style={{color:C.muted}}>{m.species}{m.color?" · "+m.color:""} · código {m.codigo}</div>{nuevos>0?<div className="text-[11px] font-bold mt-0.5" style={{color:C.lost}}>🔔 {nuevos} aviso{nuevos>1?"s":""} nuevo{nuevos>1?"s":""}</div>:avisos>0&&<div className="text-[11px] font-bold mt-0.5" style={{color:C.found}}>{avisos} aviso{avisos>1?"s":""}</div>}</div>
        </div>
        {avisos>0 && <button onClick={()=>{setVerAvisos(m);marcarVistos(m.codigo);}} className="mx-3 mb-2 py-2.5 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1 w-[calc(100%-1.5rem)]" style={{background:C.found}}><Bell size={13}/> Ver {avisos} aviso{avisos>1?"s":""} de dónde la vieron</button>}
        {user&&m.owner_id===user.id&&<div className="px-3 pb-2"><BotonDNI compacto onClick={()=>irDni(m)}/></div>}
        {user&&m.owner_id===user.id&&(()=>{ const pend=vacPendientes(m); const prox=pend[0]; const e=prox?estadoVac(prox):null; return <button onClick={()=>irVacunas(m)} className="mx-3 mb-2 w-[calc(100%-1.5rem)] rounded-xl p-2.5 flex items-center gap-2.5 text-left" style={{background:e?e.bg:C.brandSoft,border:`1px solid ${e?e.c+"44":C.line}`}}><Syringe size={18} color={e?e.c:C.brand} className="shrink-0"/><span className="flex-1 min-w-0"><span className="block font-extrabold text-[13px]" style={{color:C.ink}}>Calendario de vacunas</span><span className="block text-[11px] truncate" style={{color:e?e.c:C.muted}}>{prox?`${prox.nombre} · ${e.t}`:"Armalo y recibí alertas en tu celular"}</span></span><ChevronRight size={16} color={C.muted}/></button>; })()}
        <div className="flex gap-2 px-3 pb-3">
          <button onClick={()=>irQr(m)} className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white" style={{background:C.brand}}>Ver / imprimir QR</button>
          <button onClick={()=>onDelete(m.id)} className="py-2.5 px-3 rounded-xl text-xs font-bold" style={{background:"#FBE7E7",color:C.lost}}><Trash2 size={14}/></button>
        </div>
      </div>);})}</div>}
  </div>);
}

/* --------------------------------- Blog ---------------------------------- */
// Notas del blog incluidas en la página (se muestran junto con las que se cargan desde el panel)
const BLOG_FIJO = [
{
"id": "24horas",
"titulo": "Se perdió tu mascota: qué hacer en las primeras 24 horas",
"texto": "Las primeras horas son las más importantes. La mayoría de las mascotas perdidas no se alejan mucho de donde se escaparon, así que actuar rápido y con un plan aumenta mucho las chances de encontrarla.\n\n1. Recorré la zona enseguida. Caminá despacio por las cuadras cercanas, llamala por su nombre con voz tranquila y llevá algo que haga ruido y reconozca, como su bolsa de alimento. Revisá garajes, patios, debajo de autos y lugares donde podría esconderse si está asustada.\n\n2. Publicala cuanto antes. Entrá a mascotasperdidasmisiones.netlify.app y cargala con una foto clara, el barrio y tu WhatsApp. Es gratis y en un minuto aparece en el mapa para que los vecinos la vean.\n\n3. Compartí el anuncio. Mandalo por WhatsApp a tus contactos, a los grupos del barrio y a los grupos de mascotas perdidas de tu ciudad. Cuantas más personas la vean, mejor.\n\n4. Avisá a veterinarias y refugios cercanos. Muchas veces las personas que encuentran un animal lo llevan ahí. Dejales tu contacto y una foto.\n\n5. Dejá algo con su olor en la puerta de tu casa, como su cama o una prenda tuya. A veces vuelven solos siguiendo olores conocidos.\n\n6. No bajes los brazos. Hay mascotas que aparecen después de varios días. Revisá la página seguido: si alguien la encuentra y la publica, la vas a ver ahí.\n\n¿Tu mascota ya está en casa? Registrala gratis y generá su chapita con QR, así si algún día se pierde, quien la encuentre puede avisarte al instante.",
"foto": "/blog/nota-primeras-24-horas.jpg",
"created_at": "2026-09-25T12:00:00Z",
"fija": true
},
{
"id": "encontre",
"titulo": "Encontraste un perro en la calle: ¿y ahora?",
"texto": "Encontrar un perro solo en la calle genera muchas dudas. Con unos pasos simples podés ayudarlo a volver con su familia sin ponerte en riesgo.\n\n1. Acercate con calma. Hablale suave, agachate de costado y dejá que se acerque solo. Si se muestra agresivo o muy asustado, no lo fuerces: sacale una foto, anotá dónde está y publicalo igual.\n\n2. Ofrecele agua. Es lo más urgente, sobre todo con calor. Si le das comida, que sea poca cantidad.\n\n3. Revisá si tiene chapita, collar o QR. Si tiene un código QR, escanealo con la cámara del celular: podés avisarle a la familia al instante, sin necesidad de ver su teléfono.\n\n4. Publicalo como encontrado. En mascotasperdidasmisiones.netlify.app tocá el botón +, elegí \"Encontré\", subí una foto y marcá el barrio donde lo viste. Así su familia lo puede encontrar en el mapa.\n\n5. Consultá en una veterinaria cercana. Pueden revisar si tiene microchip y, muchas veces, alguien ya preguntó por él.\n\n6. Si no podés quedártelo, contactá a un refugio o proteccionista de tu zona. Y si podés tenerlo unos días, avisalo en tu publicación: eso tranquiliza mucho a la familia que lo busca.\n\nGracias por frenar y ayudar. Cada vecino que se detiene puede ser la diferencia para que una mascota vuelva a casa.",
"foto": "/blog/nota-encontre-un-perro.jpg",
"created_at": "2026-09-25T12:01:00Z",
"fija": true
},
{
"id": "qr",
"titulo": "Por qué tu mascota necesita una chapita con QR",
"texto": "Ninguno de nosotros piensa que su mascota se va a perder, hasta que pasa: una puerta abierta, un susto con la pirotecnia, una tormenta. En ese momento, lo que más ayuda es que quien la encuentre sepa cómo avisarte.\n\nCon Mascotas Perdidas Misiones podés registrar a tu mascota gratis y generar un código QR para su collar o chapita. Así funciona:\n\nQuien la encuentre escanea el código con la cámara del celular y ve la ficha de tu mascota con su foto y sus datos.\n\nDesde ahí te deja un aviso con su contacto y dónde la vio, y a vos te aparece en la página como aviso nuevo.\n\nTu teléfono no queda a la vista: vos decidís a quién contactar.\n\nAdemás, cuando tu mascota ya está registrada, si algún día se pierde podés publicarla en segundos con todos sus datos cargados.\n\nCómo hacerlo: entrá a mascotasperdidasmisiones.netlify.app, tocá \"Registrá tu mascota\", cargá su foto y tu WhatsApp, y descargá o imprimí el QR. Podés imprimir solo el código en tamaño chico, recortarlo y ponerlo en una chapita o dentro de un portachapa plástico.\n\nEs gratis, lleva cinco minutos y puede evitar muchas horas de angustia.",
"foto": "/blog/nota-chapita-qr.jpg",
"created_at": "2026-09-25T12:02:00Z",
"fija": true
},
{
"id": "pirotecnia",
"titulo": "Pirotecnia: cómo proteger a tu mascota",
"texto": "Para muchas mascotas, las fiestas son la noche más difícil del año. El ruido de la pirotecnia las asusta tanto que pueden saltar rejas, romper correas o escaparse por una puerta entreabierta. Después de Navidad y Año Nuevo, los grupos de mascotas perdidas se llenan de casos.\n\nAlgunas cosas simples hacen la diferencia:\n\nDejala adentro de la casa desde antes de que empiecen los ruidos, en una habitación tranquila, con las ventanas cerradas y algo de música o la tele para tapar los estruendos.\n\nAsegurate de que tenga collar con chapita o QR. Si se escapa, es lo que más rápido la trae de vuelta.\n\nNunca la dejes sola en el patio ni atada: el miedo puede hacer que se lastime tratando de huir.\n\nNo la retes si está asustada. Quedate cerca, hablale con calma y dejala esconderse si lo necesita.\n\nSi tu mascota sufre mucho con los ruidos, consultá a tu veterinario con tiempo: no le des medicamentos por tu cuenta.\n\nY si se pierde, publicala enseguida en mascotasperdidasmisiones.netlify.app: en esas noches, cada minuto cuenta.",
"foto": "/blog/pirotecnia.jpg",
"created_at": "2026-09-29T15:00:00Z",
"fija": true
},
{
"id": "tormentas",
"titulo": "Tormentas: cómo ayudar a tu mascota con miedo",
"texto": "En Misiones las tormentas llegan fuerte y de golpe. Los truenos y el viento asustan a muchos perros y gatos, y el miedo es una de las causas más comunes de escapes.\n\nAntes de la tormenta, revisá que rejas, portones y cercos estén bien cerrados, y entrá a tu mascota a la casa.\n\nDale un refugio: un rincón cerrado, con su cama o una manta, donde se sienta protegida. Muchos perros eligen solos el baño o debajo de una mesa; dejalos.\n\nQuedate cerca y hablale con voz tranquila. Tu calma la ayuda a calmarse.\n\nNo la dejes atada afuera ni sola en el patio durante la tormenta.\n\nDespués de una tormenta fuerte, mirá si hay algún cerco roto antes de dejarla salir de nuevo.\n\nSi el miedo es muy intenso, hablalo con tu veterinario: hay formas de ayudarla que conviene que indique un profesional.\n\n¿Tu mascota no tiene todavía su chapita con QR? Registrala gratis en la página: si algún día se asusta y se escapa, quien la encuentre te va a poder avisar.",
"foto": "/blog/tormentas.jpg",
"created_at": "2026-09-29T15:01:00Z",
"fija": true
},
{
"id": "foto",
"titulo": "La foto que puede traer a tu mascota de vuelta",
"texto": "Cuando una mascota se pierde, la foto es lo más importante del anuncio. Es lo que hace que un vecino diga \"¡esa la vi!\". Y muchas veces, justo en ese momento, nos damos cuenta de que no tenemos ninguna buena.\n\nSacale hoy una foto pensada para identificarla:\n\nDe frente, a la altura de sus ojos, con buena luz natural.\n\nOtra de cuerpo entero, de costado, donde se vea su tamaño.\n\nFotos de sus señas particulares: manchas, una oreja caída, una cicatriz, el color de sus ojos.\n\nSin filtros ni efectos: tiene que verse como es en la realidad.\n\nGuardalas en una carpeta del celular llamada con su nombre, así las encontrás rápido si un día las necesitás.\n\nActualizalas cada tanto, sobre todo si es cachorro o si le cortás el pelo.\n\nY si querés dejar todo listo de antemano, registrala en mascotasperdidasmisiones.netlify.app: su foto y sus datos quedan guardados, y si se pierde podés publicarla en segundos.",
"foto": "/blog/foto.jpg",
"created_at": "2026-09-29T15:02:00Z",
"fija": true
},
{
"id": "gatos",
"titulo": "Se perdió tu gato: dónde buscar primero",
"texto": "Los gatos no se pierden como los perros. Un perro puede alejarse varias cuadras; un gato asustado, en cambio, suele esconderse muy cerca de su casa y quedarse quieto y en silencio.\n\nPor eso, empezá buscando en tu propia cuadra:\n\nRevisá techos, garajes, galpones, debajo de autos, entre plantas y en cualquier hueco donde pueda meterse.\n\nPedile permiso a tus vecinos para mirar en sus patios y depósitos. Muchos gatos aparecen encerrados sin querer en un garaje o un lavadero.\n\nBuscá de noche o a la madrugada, cuando hay silencio: llevá una linterna (los ojos brillan con la luz) y llamalo con voz suave.\n\nDejá su arenero y algo con tu olor en la puerta de tu casa.\n\nNo lo persigas si lo ves: agachate, quedate quieto y dejá que se acerque solo.\n\nPublicalo en la página con una foto clara y el barrio exacto, y pedí a los vecinos que revisen sus espacios. Con los gatos, la paciencia es clave: muchos aparecen después de varios días.",
"foto": "/blog/gatos.jpg",
"created_at": "2026-09-29T15:03:00Z",
"fija": true
},
{
"id": "estafas",
"titulo": "Estafas con mascotas perdidas: cómo reconocerlas",
"texto": "Lamentablemente, hay personas que se aprovechan de la desesperación de quien perdió a su mascota. Conocer cómo actúan es la mejor forma de protegerte.\n\nEstas son las señales de alerta más comunes:\n\nTe piden plata antes de que veas a tu mascota: \"para el taxi\", \"para la comida\", \"como recompensa por adelantado\".\n\nNo te mandan una foto o un video actual. Pedí algo que demuestre que es de hoy, por ejemplo con un papel que diga la fecha.\n\nTe apuran y no quieren encontrarse en persona, o proponen un lugar raro.\n\nDicen tenerla pero no pueden describir ninguna seña que no esté en tu publicación.\n\nCómo cuidarte:\n\nNunca pagues nada antes de ver a tu mascota.\n\nSi se encuentran, que sea en un lugar público y con compañía.\n\nGuardá los mensajes y el número.\n\nSi una publicación de la página te parece una estafa, reportala con el botón de reporte del anuncio. Y si hay amenazas o extorsión, hacé la denuncia policial.",
"foto": "/blog/estafas.jpg",
"created_at": "2026-09-29T15:04:00Z",
"fija": true
},
{
"id": "cartel",
"titulo": "Cómo hacer un cartel que realmente funcione",
"texto": "Los carteles en la calle siguen siendo de lo más efectivo para encontrar una mascota: la ven los vecinos que caminan por la zona todos los días. Pero un cartel con mucho texto y letra chica no lo lee nadie.\n\nLa receta de un buen cartel:\n\nArriba y bien grande: \"SE BUSCA\" o \"PERRO PERDIDO\".\n\nUna foto grande y clara, que ocupe gran parte de la hoja.\n\nPocas palabras: nombre, color, tamaño, una seña particular y la zona.\n\nUn solo contacto, bien visible.\n\nUn código QR que lleve al anuncio, así quien lo ve puede ver más fotos y escribirte al instante.\n\nDónde pegarlo: en postes y comercios de la cuadra donde se perdió, en almacenes, verdulerías, veterinarias y paradas de colectivo. Pedí permiso en los comercios: casi todos ayudan.\n\nCuando la encuentres, volvé a sacar los carteles y avisá que apareció. Ayuda a que la gente siga confiando en los carteles.",
"foto": "/blog/cartel.jpg",
"created_at": "2026-09-29T15:05:00Z",
"fija": true
},
{
"id": "mudanza",
"titulo": "Mudanzas y viajes: el momento de más riesgo",
"texto": "Las mudanzas y los viajes son de los momentos en que más mascotas se pierden: puertas abiertas todo el día, gente entrando y saliendo, ruidos y lugares nuevos que no conocen.\n\nEl día de la mudanza, dejala encerrada en una habitación con un cartel en la puerta que diga \"no abrir\", o en la casa de alguien de confianza.\n\nAntes de mudarte, actualizá sus datos: tu nuevo barrio y tu teléfono en su registro y en su chapita. Si tiene QR de la página, el cambio se hace una sola vez y queda actualizado.\n\nEn la casa nueva, revisá cercos, rejas y huecos antes de dejarla salir al patio.\n\nLos primeros días, sacala siempre con correa: todavía no conoce el lugar y, si se asusta, no sabe volver.\n\nSi viajan, llevá una foto actual en el celular y asegurate de que tenga collar con identificación.\n\nUn gato en una casa nueva conviene tenerlo adentro al menos dos semanas, hasta que se adapte.",
"foto": "/blog/mudanza.jpg",
"created_at": "2026-09-29T15:06:00Z",
"fija": true
},
{
"id": "castracion",
"titulo": "Castrar también evita que se pierdan",
"texto": "Castrar a tu mascota no solo evita camadas no deseadas: también hace que se escape mucho menos.\n\nLos perros y gatos sin castrar sienten un impulso muy fuerte de salir a buscar pareja, sobre todo en época de celo. Ese impulso los lleva a saltar rejas, cavar debajo de cercos y recorrer muchas cuadras, y así se pierden o terminan en peleas y accidentes en la calle.\n\nCon la castración:\n\nSe reducen mucho los intentos de escape.\n\nHay menos peleas con otros animales.\n\nNacen menos cachorros que terminan en la calle.\n\nEn Posadas, el IMUSA (Instituto Municipal de Sanidad Animal) ofrece castraciones y vacunas gratuitas. Consultá en sus canales oficiales cómo sacar turno: en la página de inicio tenés el enlace directo.\n\nCastrar es una decisión que cuida a tu mascota y a todo el barrio.",
"foto": "/blog/castracion.jpg",
"created_at": "2026-09-29T15:07:00Z",
"fija": true
},
{
"id": "sin-reclamo",
"titulo": "Encontraste una mascota y nadie la busca",
"texto": "A veces encontramos un perro o un gato, lo publicamos y pasan los días sin que nadie lo reclame. ¿Qué hacer?\n\nPrimero, tené paciencia. Muchas familias tardan en enterarse, no usan redes o la están buscando en otra zona.\n\nMientras tanto:\n\nPublicala como encontrada en la página, con foto y el barrio exacto donde la encontraste, y compartila en los grupos de la zona.\n\nRevisá seguido las mascotas perdidas en el mapa: quizás su familia ya publicó.\n\nLlevala a una veterinaria cercana para ver si tiene microchip.\n\nPegá algunos carteles en la cuadra donde la encontraste.\n\nSi podés tenerla unos días, avisalo en la publicación: tranquiliza mucho a la familia que la busca.\n\nRecién después de un tiempo razonable sin novedades, pensá en darla en adopción responsable, con la ayuda de un refugio o proteccionista de tu zona.\n\nGracias por no mirar para otro lado: sos parte de que más mascotas vuelvan a casa.",
"foto": "/blog/sin-reclamo.jpg",
"created_at": "2026-09-29T15:08:00Z",
"fija": true
},
{
"id": "dni",
"titulo": "Ya podés descargar el DNI de tu mascota",
"texto": "¡Tenemos novedad! En Mascotas Perdidas Misiones ya podés crear y descargar el DNI de tu mascota, gratis.\n\nEs una tarjeta con su foto, su nombre, especie, raza, sexo, color, fecha de nacimiento, lugar de residencia y tu contacto. En lugar de huella digital tiene su patita, y el número de DNI es el número de legajo de su registro en la página.\n\nPero lo más importante es su código QR: abre la ficha de tu mascota. Si algún día se pierde, quien la encuentre lo escanea con la cámara del celular y te deja un aviso con su WhatsApp y dónde la vio, sin que tu teléfono quede a la vista.\n\nCómo sacarlo:\n\nIngresá con tu cuenta y registrá a tu mascota, si todavía no lo hiciste.\n\nTocá \"¡Descargá el DNI de tu mascota!\", completá los datos y mirá la vista previa.\n\nDescargalo o imprimilo en tamaño tarjeta.\n\nEs un documento de fantasía, pero puede ayudar muchísimo el día que más lo necesites.",
"foto": "/blog/dni.jpg",
"created_at": "2026-09-29T15:09:00Z",
"fija": true
},
{
"id": "vacunas",
"titulo": "Nuevo: el calendario de vacunas de tu mascota, con alertas",
"texto": "¡Sumamos algo nuevo a Mascotas Perdidas Misiones! Ahora podés armar el calendario de vacunas de tu mascota y recibir alertas en tu celular para que no se te pase ninguna.\n\nMuchas veces nos acordamos de la vacuna cuando ya pasó la fecha, o perdemos la libreta. Con el calendario, todo queda guardado en la ficha de tu mascota.\n\nCómo usarlo:\n\nIngresá con tu cuenta y registrá a tu mascota, si todavía no lo hiciste.\n\nEn la página de inicio tocá \"Calendario de vacunas\", o entrá a \"Mis mascotas\" y tocá el botón de vacunas de cada una.\n\nPodés armar un plan sugerido para gatos, cachorros o adultos, o agregar una por una las vacunas que te indicó tu veterinario/a.\n\nAgendalas en tu celular: te avisa una semana antes, el día anterior y el mismo día.\n\nEl calendario es una ayuda para organizarte: las vacunas y las fechas siempre las define tu veterinario/a.\n\nY si estás en Posadas, recordá que el IMUSA aplica la antirrábica gratis: en la página de inicio tenés el enlace directo.",
"foto": "/blog/vacunas.jpg",
"created_at": "2026-11-07T22:55:00Z",
"fija": true
},
{
"id": "calor",
"titulo": "Calor en Misiones: cómo cuidar a tu mascota",
"texto": "En Misiones el calor llega fuerte, y los perros y gatos lo sufren tanto como nosotros. Con algunos cuidados simples podés evitar un mal momento.\n\nAgua fresca siempre. Dejá más de un recipiente, a la sombra, y cambiala varias veces por día.\n\nSombra y lugares frescos. Si pasa tiempo en el patio, asegurate de que tenga sombra durante todo el día, no solo a la mañana.\n\nPaseos temprano o de noche. A la siesta el piso quema: apoyá la mano en la vereda, y si no aguantás cinco segundos, tampoco sus patitas.\n\nNunca la dejes dentro del auto, ni siquiera \"un ratito\" con la ventana baja. La temperatura sube muy rápido.\n\nAtención con los de nariz chata, los cachorros, los mayores y los de pelo largo: son los que más sufren el calor.\n\nSi la ves jadear mucho, babear, tambalearse o muy decaída, llevala a la sombra, mojale las patas y el cuerpo con agua fresca (no helada) y consultá enseguida a tu veterinario/a.\n\nY un dato: con el calor quedan más puertas y ventanas abiertas. Revisá que no tenga por dónde escaparse y que lleve su chapita con QR.",
"foto": "/blog/calor.jpg",
"created_at": "2026-11-09T22:55:00Z",
"fija": true
},
{
"id": "garrapatas",
"titulo": "Pulgas y garrapatas: revisala después de cada paseo",
"texto": "Con el calor y la humedad de Misiones, las pulgas y las garrapatas aparecen por todos lados. Además de molestar, pueden transmitir enfermedades, así que conviene estar atentos.\n\nRevisala después de cada paseo. Pasá la mano a contrapelo y mirá bien en las orejas, el cuello, las axilas, la panza y entre los dedos, que es donde más se esconden.\n\nSi encontrás una garrapata, no la aprietes ni le pongas productos caseros. Lo mejor es que te muestren en la veterinaria cómo sacarla bien.\n\nMantené el patio con el pasto corto y limpiá seguido su cama y su manta.\n\nLos gatos que salen a la calle también se las traen: revisalos igual.\n\nPara prevenir, hay pipetas, collares y comprimidos, pero cada uno tiene su indicación según la edad, el peso y la especie. Consultá siempre a tu veterinario/a antes de usar uno, y nunca le pongas a un gato un producto para perros.\n\n¿Ya armaste su calendario de vacunas en la página? Podés sumar ahí también la fecha de sus desparasitaciones para que te llegue el aviso.",
"foto": "/blog/garrapatas.jpg",
"created_at": "2026-11-11T22:55:00Z",
"fija": true
},
{
"id": "paseos",
"titulo": "Paseos seguros: correa, collar y chapita",
"texto": "Muchas mascotas se pierden justo durante el paseo: un susto, otro perro, una moto que pasa fuerte, y en un segundo se sueltan.\n\nPara que el paseo sea seguro:\n\nRevisá el collar o el arnés. Tiene que quedar firme: si podés pasar dos dedos está bien, pero no tiene que poder sacarse por la cabeza tirando para atrás.\n\nUsá correa, sobre todo cerca de calles y avenidas. Aunque sea muy obediente, un susto le puede ganar.\n\nRevisá la correa y el mosquetón cada tanto: se gastan y se rompen.\n\nQue lleve su chapita con QR siempre puesta. Si se suelta, quien la encuentre puede avisarte al instante.\n\nEvitá horarios y lugares con mucho ruido, como cuando hay pirotecnia o tránsito pesado.\n\nY si sos de soltarlo en una plaza, que sea en un lugar cerrado y lejos de la calle.\n\nSi algún día se te escapa, no corras detrás de él: muchas veces corren más. Agachate, llamalo con voz alegre y, si no vuelve, publicalo enseguida en la página.",
"foto": "/blog/paseos.jpg",
"created_at": "2026-11-13T22:55:00Z",
"fija": true
},
{
"id": "adopcion",
"titulo": "Adoptaste una mascota: sus primeros días en casa",
"texto": "¡Felicitaciones por adoptar! Los primeros días son muy lindos, pero también son el momento en que más mascotas se escapan: todavía no conocen su nueva casa y, si se asustan, no saben volver.\n\nAntes de que llegue, revisá rejas, portones, cercos y huecos por donde pueda pasar.\n\nLos primeros días, tenela adentro o en un espacio cerrado, y sacala siempre con correa.\n\nDale un rincón tranquilo con su cama, agua y algo con tu olor. Dejá que explore de a poco, sin forzarla.\n\nSi es un gato, conviene que no salga de la casa por lo menos las primeras dos o tres semanas.\n\nPonele collar con identificación desde el primer día. Podés registrarla gratis en mascotasperdidasmisiones.netlify.app y generar su chapita con QR y su DNI.\n\nSacale buenas fotos ahora: de frente, de costado y de sus señas particulares.\n\nY llevala a un control con tu veterinario/a para arrancar su calendario de vacunas, que también podés guardar en la página.\n\nGracias por darle un hogar 💚",
"foto": "/blog/adopcion.jpg",
"created_at": "2026-11-15T22:55:00Z",
"fija": true
},
{
"id": "vecinos",
"titulo": "Cómo ayudar a tu barrio a encontrar mascotas",
"texto": "La mayoría de las mascotas que vuelven a casa lo hacen gracias a un vecino que la vio y avisó. No hace falta mucho para ayudar.\n\nCompartí. Cuando veas una mascota perdida de tu barrio en la página, compartila en tus grupos de WhatsApp y en Facebook. Un solo compartido puede llegar a la persona indicada.\n\nMirá el mapa antes de salir. En la página podés ver qué mascotas se perdieron cerca tuyo, así las reconocés si te cruzás con alguna.\n\nSi ves una, avisá en el momento. Sacale una foto y publicala como \"Vi una mascota\", con el lugar exacto. Aunque no puedas agarrarla, ese dato ayuda muchísimo.\n\nSi tiene chapita con QR, escaneala con la cámara del celular: le avisás a su familia al instante.\n\nDejá que los comercios del barrio peguen carteles y ofrecé tu vidriera si tenés un local.\n\nY contale a tus vecinos que la página existe y que es gratis. Cuantos más la usen, más rápido vuelven las mascotas a casa.",
"foto": "/blog/vecinos.jpg",
"created_at": "2026-11-17T22:55:00Z",
"fija": true
},
{
"id": "mayores",
"titulo": "Mascotas mayores: cuidados para que no se desorienten",
"texto": "Con los años, nuestras mascotas cambian: ven y oyen menos, se cansan antes y algunas se desorientan. Por eso, una mascota mayor que se escapa puede tener más dificultad para volver.\n\nAlgunos cuidados que ayudan:\n\nMantené la casa ordenada y sin cambios bruscos de muebles: se guían mucho por la memoria.\n\nRevisá que no haya portones o puertas que queden abiertos, porque a veces salen sin darse cuenta y se pierden a pocas cuadras.\n\nSi no escucha bien, no te va a oír cuando la llames: acercate de frente para no asustarla.\n\nPaseos más cortos, con correa y en horarios frescos.\n\nIdentificación siempre al día: chapita con QR y una foto actual. Con los años cambian el color del pelo y el peso.\n\nSi notás que se desorienta, se queda mirando la pared o se pierde dentro de la casa, contalo en la consulta con tu veterinario/a.\n\nLas mascotas mayores nos dieron sus mejores años. Cuidarlas en esta etapa es devolverles un poco de todo ese amor.",
"foto": "/blog/mayores.jpg",
"created_at": "2026-11-19T22:55:00Z",
"fija": true
},
{
"id": "vacaciones",
"titulo": "Vacaciones: qué hacer con tu mascota si viajás",
"texto": "Se acercan las vacaciones y muchas mascotas se pierden mientras sus familias están de viaje: quedan con alguien que no conocen, en un lugar nuevo, o con un portón que alguien dejó abierto.\n\nOrganizalo con tiempo:\n\nSi la dejás con alguien, que sea una persona de confianza y que la conozca. Si puede ir unos días antes, mejor.\n\nSi queda en tu casa y alguien pasa a darle de comer, pedile que revise siempre que puertas y portones queden cerrados.\n\nDejá por escrito su comida, sus horarios, el contacto de su veterinario/a y tu teléfono.\n\nAntes de irte, chequeá que tenga su chapita con QR y que tus datos estén actualizados en la página.\n\nDejale a quien la cuida una foto actual de tu mascota y el enlace de la página por si pasa algo.\n\nSi viaja con vos, llevá correa, su manta y agua, y no la sueltes en lugares que no conoce.\n\nY si se pierde mientras no estás, quien la cuida puede publicarla enseguida en la página. Cada hora cuenta.",
"foto": "/blog/vacaciones.jpg",
"created_at": "2026-11-21T22:55:00Z",
"fija": true
},
{
"id": "reencuentro",
"titulo": "Apareció tu mascota: qué hacer después",
"texto": "¡Qué alegría cuando vuelve a casa! Después del abrazo, hay algunos pasos que ayudan a tu mascota y a toda la comunidad.\n\nMarcá tu publicación como reencontrada en la página. Así nadie sigue buscándola y suma a la cuenta de mascotas que volvieron a casa 🎉\n\nAvisá en los grupos donde la compartiste y agradecé a quienes ayudaron.\n\nSacá los carteles que pegaste. Así la gente sigue confiando en los carteles de mascotas perdidas.\n\nRevisala bien: heridas, garrapatas, si comió o tomó agua. Si la ves decaída o estuvo varios días afuera, llevala a un control con tu veterinario/a.\n\nDale tranquilidad: comida, agua y un lugar calmo. Puede estar asustada unos días.\n\nBuscá por dónde se escapó y arreglalo: un portón, un hueco en el cerco, una ventana.\n\nY si todavía no la registraste, este es el momento: generá su chapita con QR, así si vuelve a pasar, quien la encuentre te avisa al instante.\n\n¿Querés contarnos tu historia? Escribinos desde \"Contacto\" en la página: nos encanta compartir reencuentros.",
"foto": "/blog/reencuentro.jpg",
"created_at": "2026-11-23T22:55:00Z",
"fija": true
},
{
"id": "identificacion",
"titulo": "Chapita, QR o microchip: cuál conviene",
"texto": "Hay varias formas de identificar a tu mascota, y no compiten entre sí: cada una sirve para algo distinto.\n\nLa chapita con nombre y teléfono es la más simple. Cualquiera la ve. La desventaja es que tu número queda a la vista de todos, y si cambiás de teléfono hay que hacer otra.\n\nLa chapita con QR la escanea cualquiera con la cámara del celular. Abre la ficha de tu mascota con su foto, y quien la encontró te deja un aviso con su contacto y dónde la vio. Tu teléfono no queda expuesto, y si cambian tus datos, los actualizás en la página sin cambiar la chapita. En Mascotas Perdidas Misiones la generás gratis.\n\nEl microchip va debajo de la piel y no se pierde. Pero solo se puede leer con un lector, que tienen algunas veterinarias, y hay que tener los datos actualizados en el registro donde se cargó. Lo coloca un veterinario/a.\n\nNuestra recomendación: collar con chapita con QR siempre puesto, y si podés, sumale el microchip.\n\nNinguna sirve si los datos no están al día. Revisalos cada tanto.",
"foto": "/blog/identificacion.jpg",
"created_at": "2026-11-25T22:55:00Z",
"fija": true
},
{
"id": "fiestas",
"titulo": "Se vienen las fiestas: prepará a tu mascota desde ahora",
"texto": "Faltan pocas semanas para Navidad y Año Nuevo, y para muchas mascotas son las noches más difíciles del año. Los días después de las fiestas, los grupos de mascotas perdidas se llenan de casos. Lo mejor es prepararse desde ahora.\n\nArmale un refugio. Un rincón adentro de la casa, con su cama, una manta y algo tuyo. Que lo use desde ahora, para que lo asocie con un lugar seguro.\n\nRevisá rejas, portones y cercos. Un perro asustado puede saltar o pasar por huecos que nunca usaría.\n\nChequeá su collar y su chapita con QR. Que el collar esté firme y que tus datos estén al día en la página.\n\nSacale una foto actual por si la necesitás.\n\nSi los ruidos la asustan mucho, consultá ahora con tu veterinario/a. Hay formas de ayudarla, pero llevan tiempo y deben indicarlas un profesional: no le des nada por tu cuenta.\n\nY compartí esta nota con tus vecinos: cuantas más familias se preparen, menos mascotas se pierden en las fiestas.",
"foto": "/blog/fiestas.jpg",
"created_at": "2026-11-27T22:55:00Z",
"fija": true
},
{
"id": "chicos",
"titulo": "Los chicos también pueden ayudar a cuidarla",
"texto": "Muchas mascotas se escapan por un portón que quedó abierto mientras los chicos jugaban. Enseñarles algunas cosas simples evita grandes sustos y los hace parte del cuidado.\n\nCerrar siempre. Que sea una regla de la casa: el portón y la puerta se cierran siempre, aunque sea \"un segundito\".\n\nAvisar a un adulto. Si ven que la mascota salió, que no corran detrás de ella hacia la calle: que avisen enseguida a un grande.\n\nRespetar sus espacios. Cuando come, duerme o está asustada, se la deja tranquila.\n\nAyudar con tareas a su medida: cambiar el agua, acompañar el paseo con un adulto, revisar que tenga su collar puesto.\n\nHacer juntos su DNI. En la página pueden crear el DNI de la mascota con su foto y su QR: a los chicos les encanta, y de paso aprenden para qué sirve.\n\nCuidar a una mascota en familia enseña responsabilidad y cariño. Y una casa donde todos cuidan, es una casa de donde es más difícil escaparse.",
"foto": "/blog/chicos.jpg",
"created_at": "2026-11-29T22:55:00Z",
"fija": true
},
{
"id": "errores-busqueda",
"titulo": "7 errores que conviene evitar al buscar una mascota perdida",
"texto": "Cuando se pierde una mascota, los nervios juegan en contra. Estos son los errores más comunes y cómo evitarlos.\n\n1. Esperar a ver si vuelve sola. Cada hora cuenta: publicala enseguida, aunque todavía tengas esperanza de que aparezca.\n\n2. Buscar gritando o corriendo. Una mascota asustada puede huir todavía más. Llamala con voz tranquila y caminá despacio.\n\n3. Buscar solo de día. Probá también al amanecer y de noche, cuando hay menos ruido y tu mascota puede animarse a salir.\n\n4. Usar una foto borrosa. Elegí una foto clara, de frente y de cuerpo entero, que muestre sus marcas.\n\n5. Poner la dirección exacta de tu casa. Alcanza con el barrio y tu WhatsApp.\n\n6. Dar plata o datos a quien dice tenerla sin pruebas. Pedí una foto actual y desconfiá de quien exige un pago antes de mostrarla.\n\n7. Dejar de compartir a los pocos días. Volvé a mover el anuncio cada tanto, así llega a gente que no lo vio antes.\n\nPublicá a tu mascota gratis en mascotasperdidasmisiones.netlify.app y compartí el enlace con tus vecinos.",
"foto": "/blog/errores-busqueda.jpg",
"created_at": "2026-12-01T12:00:00Z",
"fija": true
},
{
"id": "compartir-anuncio",
"titulo": "Cómo compartir el anuncio de tu mascota para que llegue lejos",
"texto": "Un anuncio que nadie ve no sirve. Compartirlo bien multiplica las chances de que alguien reconozca a tu mascota.\n\n1. Compartí el enlace, no una captura. Desde tu anuncio tocá Compartir: el enlace se ve con la foto y el título cuando lo pegás en WhatsApp o Facebook, y quien lo toca ve los datos y puede escribirte.\n\n2. Elegí los lugares correctos. Grupos de vecinos de tu barrio, grupos de mascotas de tu ciudad y de las zonas cercanas, y los grupos de WhatsApp de tu cuadra, tu club o tu trabajo.\n\n3. Sumá el afiche. En la pantalla de Compartir podés crear el afiche \"SE BUSCA\" con la foto y subirlo a las historias de Instagram y Facebook, o imprimirlo.\n\n4. Pedí que lo reenvíen. Un mensaje corto ayuda: \"Se perdió Luna en mi barrio, por favor compartí\".\n\n5. Avisá cuando aparezca. Marcala como reencontrada y contalo en los grupos donde compartiste, así nadie sigue buscando.\n\nCuidá tus datos: compartí solo el barrio y tu WhatsApp, nunca tu dirección exacta.",
"foto": "/blog/compartir-anuncio.jpg",
"created_at": "2026-12-03T12:00:00Z",
"fija": true
},
{
"id": "afiche-se-busca",
"titulo": "Creá gratis el afiche \"SE BUSCA\" de tu mascota",
"texto": "Un buen afiche es de lo más efectivo para encontrar una mascota. En la página lo podés crear gratis, en un minuto y desde el celular.\n\n1. Publicá a tu mascota como perdida, con una foto clara y el barrio.\n\n2. Entrá a tu anuncio y tocá Compartir.\n\n3. Tocá \"Crear afiche SE BUSCA con la foto\". La página arma el afiche con su foto y sus datos.\n\n4. Mandalo por WhatsApp, subilo a historias de Instagram o Facebook, o descargalo como imagen.\n\nPara imprimirlo, usá una hoja A4, tinta oscura y letra grande. Pegalo en veterinarias, almacenes, paradas de colectivo y en las cuadras donde se perdió. Pedí permiso antes de pegarlo en comercios o espacios privados.\n\nY no te olvides de sacarlo cuando tu mascota aparezca. Probá ahora en mascotasperdidasmisiones.netlify.app.",
"foto": "/blog/afiche-se-busca.jpg",
"created_at": "2026-12-05T12:00:00Z",
"fija": true
},
{
"id": "escondites",
"titulo": "Dónde se esconde una mascota asustada",
"texto": "Un perro o un gato asustado no siempre viene cuando lo llaman, aunque reconozca tu voz. El miedo lo lleva a esconderse y a quedarse quieto. Estos son los lugares donde más conviene mirar.\n\nDebajo de autos, camionetas y acoplados estacionados.\n\nPatios, terrenos baldíos y lugares con yuyos altos.\n\nGarajes, galpones, obras en construcción y casas deshabitadas.\n\nDebajo de escaleras, galerías, tanques y mesadas.\n\nLos gatos, además, suelen subirse a árboles y techos, o meterse entre medianeras.\n\nCómo buscar: llevá una linterna, porque de noche los ojos reflejan la luz. Hablá bajito, quedate quieto un rato y esperá. No la persigas: si corre, se aleja más. Dejá cerca algo que huela a casa, como su manta o su comida.\n\nPedí permiso a los vecinos para mirar en sus patios, y publicá a tu mascota en mascotasperdidasmisiones.netlify.app para que más ojos te ayuden.",
"foto": "/blog/escondites.jpg",
"created_at": "2026-12-07T12:00:00Z",
"fija": true
},
{
"id": "ficha-mascota",
"titulo": "Tené lista la ficha de tu mascota antes de que haga falta",
"texto": "Si tu mascota se pierde, los primeros minutos importan. Tener todo listo de antemano te ahorra tiempo cuando más lo necesitás.\n\nQué conviene tener guardado:\n\nFotos recientes: de frente, de perfil y de cuerpo entero, con buena luz.\n\nSeñas particulares: manchas, cicatrices, color de ojos, orejas, cola. Lo que la distinga de otras parecidas.\n\nNombre y a qué responde: algunas mascotas solo vienen si las llaman de una forma especial.\n\nTamaño aproximado, edad y si tiene collar, chapita o QR.\n\nTus datos de contacto actualizados, sobre todo tu WhatsApp.\n\nLa forma más fácil es registrarla en Mascotas Perdidas Misiones: es gratis, queda guardada con su foto y sus datos, genera su QR y su DNI, y si algún día se pierde la publicás en segundos con todo cargado.\n\nEntrá a mascotasperdidasmisiones.netlify.app y tocá \"Registrá tu mascota\".",
"foto": "/blog/ficha-mascota.jpg",
"created_at": "2026-12-09T12:00:00Z",
"fija": true
},
{
"id": "encontre-gato",
"titulo": "Encontraste un gato: ¿está perdido o es de la zona?",
"texto": "Los gatos salen a recorrer el barrio, y muchos tienen casa aunque parezcan abandonados. Antes de llevarte uno, conviene averiguar si tiene familia.\n\nObservalo. Si está limpio, bien alimentado y tranquilo, o tiene collar, lo más probable es que viva cerca y esté paseando.\n\nSacale una foto y anotá dónde lo viste. Si podés, preguntale a los vecinos de la cuadra: muchas veces alguien lo reconoce enseguida.\n\nPublicalo como encontrado en mascotasperdidasmisiones.netlify.app, con la foto y el barrio. Así su familia lo puede ver en el mapa.\n\nConsultá en una veterinaria. Pueden revisar si tiene microchip y orientarte si lo ven flaco o lastimado.\n\nSi parece sano, no lo muevas lejos del lugar donde lo encontraste: es más fácil que su familia lo busque ahí. Si está herido o muy flaco, llevalo a una veterinaria cuanto antes.",
"foto": "/blog/encontre-gato.jpg",
"created_at": "2026-12-11T12:00:00Z",
"fija": true
},
{
"id": "zona-rural",
"titulo": "Se perdió en la chacra o en zona rural: cómo buscarla",
"texto": "En Misiones muchas familias viven en chacras o cerca del monte, y ahí buscar tiene sus particularidades.\n\nEmpezá por el último lugar donde la vieron y ampliá en círculos. Las mascotas suelen quedarse cerca, escondidas en matorrales, galpones o debajo de construcciones.\n\nAvisá a los vecinos del paraje, aunque vivan lejos: en el campo todos se conocen y el boca a boca funciona. Pasá por almacenes, escuelas rurales y puestos de ruta.\n\nSalí con luz del día y llevá agua, linterna y algo que huela a casa. No te metas solo en el monte: avisá a alguien adónde vas y no te alejes de los caminos.\n\nDejá un plato con comida y una prenda con tu olor en el último lugar donde estuvo.\n\nPublicá en la página con tu localidad y un teléfono de contacto. Aunque no haya barrio, así te encuentran vecinos de pueblos cercanos que pueden haberla visto.\n\nY si tu mascota tiene chapita o QR, quien la encuentre puede avisarte al instante. Registrala gratis en mascotasperdidasmisiones.netlify.app.",
"foto": "/blog/zona-rural.jpg",
"created_at": "2026-12-13T12:00:00Z",
"fija": true
},
{
"id": "viste-mascota",
"titulo": "Viste una mascota perdida: 4 cosas que podés hacer en 1 minuto",
"texto": "La mayoría de las mascotas que vuelven a casa lo hacen porque alguien la vio y avisó. No hace falta mucho para ayudar: alcanza con un minuto.\n\n1. Sacale una foto, de lejos y sin asustarla. No la persigas ni intentes agarrarla si está nerviosa.\n\n2. Fijate dónde está. Anotá la calle, la esquina o el barrio, y a qué hora la viste.\n\n3. Publicala como vista. En mascotasperdidasmisiones.netlify.app tocá \"Vi una mascota\", subí la foto y marcá la zona. Su familia la puede encontrar en el mapa.\n\n4. Compartí. Pasale el enlace a tus vecinos y a los grupos de tu barrio.\n\nSi reconocés a la mascota de un anuncio, escribile directamente a su familia por WhatsApp desde la publicación y contale dónde y cuándo la viste.\n\nUn dato chiquito puede ser el que traiga a una mascota de vuelta a casa.",
"foto": "/blog/viste-mascota.jpg",
"created_at": "2026-12-15T12:00:00Z",
"fija": true
}
];
// Compartir una nota del blog: enlace directo a la nota (con vista previa de su portada)
const linkNota = (e)=>`${SITE_URL}/?nota=${encodeURIComponent(e.id)}`;
const textoNota = (e)=>`📝 ${e.titulo}\n\nLeelo en Mascotas Perdidas Misiones 🐾 ${linkNota(e)}`;
const compartirNota = (e,net,flash)=>{ registrarEvento("compartir",{}); const link=linkNota(e); const text=textoNota(e);
  if(net==="wa") window.open(`https://wa.me/?text=${encodeURIComponent(text)}`,"_blank");
  else if(net==="fb") window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`,"_blank");
  else if(net==="x") window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent("📝 "+e.titulo+" 🐾")}&url=${encodeURIComponent(link)}`,"_blank");
  else if(net==="native"){ if(navigator.share) navigator.share({title:e.titulo,text:`📝 ${e.titulo} 🐾`,url:link}).catch(()=>{}); else { navigator.clipboard&&navigator.clipboard.writeText(link); flash&&flash("Enlace copiado."); } }
  else { navigator.clipboard&&navigator.clipboard.writeText(link); flash&&flash("Enlace copiado. Pegalo en Instagram, TikTok o donde quieras."); } };
// Categorías del blog (las notas cargadas desde el panel sin categoría quedan en "Novedades")
const CATS_BLOG=[["todas","Todas"],["perdida","Si se pierde"],["encontre","Si encontrás"],["prevenir","Prevención"],["cuidados","Cuidados"],["novedades","Novedades"]];
const CAT_NOTA={"24horas":"perdida","encontre":"encontre","qr":"prevenir","pirotecnia":"cuidados","tormentas":"cuidados","foto":"perdida","gatos":"perdida","estafas":"prevenir","cartel":"perdida","mudanza":"prevenir","castracion":"prevenir","sin-reclamo":"encontre","dni":"novedades","vacunas":"novedades","calor":"cuidados","garrapatas":"cuidados","paseos":"prevenir","adopcion":"cuidados","vecinos":"encontre","mayores":"cuidados","vacaciones":"prevenir","reencuentro":"perdida","identificacion":"prevenir","fiestas":"cuidados","chicos":"prevenir","errores-busqueda":"perdida","compartir-anuncio":"perdida","afiche-se-busca":"perdida","escondites":"perdida","ficha-mascota":"prevenir","encontre-gato":"encontre","zona-rural":"perdida","viste-mascota":"encontre"};
const catDe=(e)=>CAT_NOTA[e.id]||"novedades";
const catLabel=(k)=>(CATS_BLOG.find(c=>c[0]===k)||[])[1]||"Novedades";
const minLectura=(e)=>Math.max(1,Math.round(String(e.texto||"").split(/\s+/).length/180));
// Llamado a la acción al final de cada nota, según su tema
const CTA_BLOG={
  perdida:{t:"¿Se perdió tu mascota?",d:"Publicala gratis en 1 minuto, con foto y barrio.",b:"Publicar mascota perdida",v:"new",p:{type:"lost",edit:null}},
  encontre:{t:"¿Encontraste o viste una mascota?",d:"Publicala para que su familia la encuentre en el mapa.",b:"Publicar mascota encontrada",v:"new",p:{type:"found",edit:null}},
  prevenir:{t:"Registrá a tu mascota gratis",d:"Generá su QR y su DNI antes de que haga falta.",b:"Registrar mi mascota",v:"registrar_mascota"}
};
const ctaDe=(e)=>CTA_BLOG[catDe(e)]||CTA_BLOG.prevenir;
// Compartir el blog completo (enlace a la lista de notas)
const compartirBlog=(net,flash)=>{ registrarEvento("compartir",{}); const link=`${SITE_URL}/?v=blog`; const text=`📝 Consejos para cuidar a tu mascota y para encontrarla si se pierde. Blog de Mascotas Perdidas Misiones 🐾 ${link}`;
  if(net==="wa") window.open(`https://wa.me/?text=${encodeURIComponent(text)}`,"_blank");
  else if(net==="fb") window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`,"_blank");
  else if(net==="native"){ if(navigator.share) navigator.share({title:"Blog · Mascotas Perdidas Misiones",text:"📝 Consejos para cuidar a tu mascota 🐾",url:link}).catch(()=>{}); else { navigator.clipboard&&navigator.clipboard.writeText(link); flash&&flash("Enlace copiado."); } }
  else { navigator.clipboard&&navigator.clipboard.writeText(link); flash&&flash("Enlace copiado. Pegalo en Instagram, TikTok o donde quieras."); } };
function BlogView({ go, entradas=[], notaInicial=null, flash }){
  const [abierta,setAbiertaRaw]=useState(()=>notaInicial?entradas.find(e=>String(e.id)===String(notaInicial))||null:null);
  const [cat,setCat]=useState("todas");
  const [q,setQ]=useState("");
  // Si la nota compartida todavía no había cargado, se abre apenas llega
  const yaAbrio=useRef(!!abierta);
  useEffect(()=>{ if(yaAbrio.current||!notaInicial)return; const e=entradas.find(x=>String(x.id)===String(notaInicial)); if(e){ yaAbrio.current=true; setAbiertaRaw(e); } },[entradas,notaInicial]);
  // La dirección del navegador muestra el enlace de la nota abierta (para copiarlo o compartirlo)
  const setAbierta=(e)=>{ setAbiertaRaw(e); try{ window.history.replaceState({v:"blog"},"",e?`/?nota=${encodeURIComponent(e.id)}`:"/?v=blog"); }catch{} window.scrollTo(0,0); };
  const fmtFecha=(f)=>{ try{ return new Date(f).toLocaleDateString("es-AR",{day:"numeric",month:"long",year:"numeric"}); }catch{ return ""; } };
  if(abierta){
    const cta=ctaDe(abierta);
    const mismas=entradas.filter(x=>x.id!==abierta.id&&catDe(x)===catDe(abierta));
    const otras=entradas.filter(x=>x.id!==abierta.id&&catDe(x)!==catDe(abierta));
    const relacionadas=[...mismas,...otras].slice(0,3);
    return (<div className="px-4 pb-6">
      <div className="flex items-center gap-3 mt-4 mb-3"><button onClick={()=>setAbierta(null)} aria-label="Volver" className="w-9 h-9 rounded-xl flex items-center justify-center" style={{background:C.surface,border:`1px solid ${C.line}`}}><ChevronLeft size={19}/></button><h2 className="text-lg font-extrabold flex-1">Blog</h2><button onClick={()=>compartirNota(abierta,"native",flash)} aria-label="Compartir nota" className="h-9 px-3 rounded-xl flex items-center gap-1.5 text-xs font-bold text-white" style={{background:C.brand}}><Share2 size={15}/> Compartir</button></div>
      <div className="rounded-2xl overflow-hidden" style={{background:C.surface,border:`1px solid ${C.line}`}}>
        {abierta.foto && <img src={abierta.foto} alt={abierta.titulo||""} className="w-full h-auto block"/>}
        <div className="p-4">
          <div className="text-[11px] font-bold flex flex-wrap items-center gap-x-2" style={{color:C.brand}}><span>{fmtFecha(abierta.created_at)}</span><span>·</span><span>{minLectura(abierta)} min de lectura</span><span>·</span><span>{catLabel(catDe(abierta))}</span></div>
          <h2 className="text-xl font-extrabold mt-1">{abierta.titulo}</h2>
          <div className="text-[14px] mt-2 leading-relaxed space-y-3" style={{color:C.ink}}>{parrafos(abierta.texto).split(/\n{2,}/).map((par,i)=><p key={i} className="whitespace-pre-wrap">{par}</p>)}</div>
        </div>
      </div>
      <div className="rounded-2xl p-3.5 mt-3" style={{background:C.brand,color:"#fff"}}>
        <div className="font-extrabold text-sm">{cta.t}</div>
        <div className="text-[12px] mt-0.5 opacity-95">{cta.d}</div>
        <button onClick={()=>go(cta.v,cta.p)} className="mt-2.5 w-full py-2.5 rounded-xl font-extrabold text-sm" style={{background:"#fff",color:C.brandDeep}}>{cta.b}</button>
      </div>
      <div className="rounded-2xl p-3.5 mt-3" style={{background:C.brandSoft}}>
        <div className="font-extrabold text-sm" style={{color:C.brandDeep}}>¿Te sirvió? Compartila 🐾</div>
        <div className="text-[11px] mt-0.5" style={{color:C.muted}}>Puede ayudar a que otra mascota vuelva a casa.</div>
        <div className="grid grid-cols-4 gap-2 mt-2.5">
          <ShareBtn onClick={()=>compartirNota(abierta,"wa",flash)} label="WhatsApp" color={C.found} ico={<Phone size={17}/>}/>
          <ShareBtn onClick={()=>compartirNota(abierta,"fb",flash)} label="Facebook" color="#1877F2" ico={<Share2 size={17}/>}/>
          <ShareBtn onClick={()=>compartirNota(abierta,"copy",flash)} label="Copiar link" color={C.brand} ico={<Copy size={17}/>}/>
          <ShareBtn onClick={()=>compartirNota(abierta,"native",flash)} label="Más" color={C.ink} ico={<Send size={17}/>}/>
        </div>
      </div>
      {relacionadas.length>0 && <div className="mt-4">
        <div className="font-extrabold text-sm mb-2">Seguí leyendo</div>
        <div className="space-y-2">{relacionadas.map(r=>(
          <button key={r.id} onClick={()=>setAbierta(r)} className="w-full text-left rounded-2xl p-2.5 flex items-center gap-3" style={{background:C.surface,border:`1px solid ${C.line}`}}>
            {r.foto && <img src={r.foto} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" loading="lazy"/>}
            <span className="flex-1 min-w-0"><span className="block text-[10px] font-bold" style={{color:C.brand}}>{catLabel(catDe(r))} · {minLectura(r)} min</span><span className="block font-bold text-[13px] leading-snug">{r.titulo}</span></span>
            <ChevronRight size={16} color={C.muted}/>
          </button>))}</div>
      </div>}
      <button onClick={()=>go("historia")} className="mt-3 w-full py-3 rounded-2xl font-bold" style={{background:C.brandSoft,color:C.brandDeep}}>💛 Contanos tu historia para el blog</button>
      <button onClick={()=>setAbierta(null)} className="mt-3 w-full py-3 rounded-2xl font-bold" style={{background:C.surface,border:`1px solid ${C.line}`}}>← Ver más notas</button>
    </div>);
  }
  const buscado=sinTildes(q).trim();
  const lista=entradas.filter(e=>(cat==="todas"||catDe(e)===cat)&&(!buscado||sinTildes(`${e.titulo} ${e.texto}`).includes(buscado)));
  return (<div className="px-4 pb-6">
    <Title back={()=>go("home")} title="Blog" tag="FUNCIONAL"/>
    <div className="rounded-2xl p-3 mb-3 text-[12px] flex gap-2" style={{background:C.brandSoft,color:C.ink}}><BookOpen size={16} className="shrink-0 mt-0.5" style={{color:C.brand}}/><span>Historias con final feliz, novedades y consejos para cuidar a tus mascotas. 🐾</span></div>
    <div className="relative mb-2.5"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" color={C.muted}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar en el blog (ej: gato, calor, QR)" aria-label="Buscar en el blog" className="inp" style={{paddingLeft:34}}/></div>
    <div className="flex gap-2 overflow-x-auto pb-2 mb-2" style={{scrollbarWidth:"none"}}>{CATS_BLOG.map(([k,l])=><button key={k} onClick={()=>setCat(k)} className="shrink-0 px-3 py-1.5 rounded-full text-xs font-bold" style={{background:cat===k?C.brand:C.surface,color:cat===k?"#fff":C.muted,border:`1px solid ${cat===k?C.brand:C.line}`}}>{l}</button>)}</div>
    {entradas.length===0 ? <Empty text="Todavía no hay entradas en el blog. ¡Pronto vas a encontrar historias y novedades acá!"/> :
    lista.length===0 ? <Empty text="No encontramos notas con eso. Probá con otra palabra o elegí otra categoría."/> :
    <div className="space-y-3">{lista.map(e=>(
      <button key={e.id} onClick={()=>setAbierta(e)} className="w-full text-left rounded-2xl overflow-hidden" style={{background:C.surface,border:`1px solid ${C.line}`}}>
        {e.foto && <div style={{background:C.brandSoft}}><img src={e.foto} alt={e.titulo||""} className="w-full object-contain block mx-auto" style={{maxHeight:220}} loading="lazy"/></div>}
        <div className="p-3.5">
          <div className="text-[11px] font-bold" style={{color:C.brand}}>{fmtFecha(e.created_at)} · {minLectura(e)} min de lectura · {catLabel(catDe(e))}</div>
          <div className="font-extrabold text-[15px] mt-0.5">{e.titulo}</div>
          {e.texto && <div className="text-[12px] mt-1 line-clamp-2" style={{color:C.muted}}>{parrafos(e.texto).replace(/\s+/g," ").slice(0,120)}{e.texto.length>120?"…":""}</div>}
          <div className="text-[12px] font-bold mt-1.5" style={{color:C.brand}}>Leer más →</div>
        </div>
      </button>
    ))}</div>}
    <div className="rounded-2xl p-3.5 mt-4" style={{background:C.brand,color:"#fff"}}>
      <div className="font-extrabold text-sm">¿Tenés una historia con final feliz? 💛</div>
      <div className="text-[12px] mt-0.5 opacity-95">Contanos cómo volvió tu mascota y la publicamos para inspirar a otros. Llega en privado y no se publica sin tu permiso.</div>
      <button onClick={()=>go("historia")} className="mt-2.5 w-full py-2.5 rounded-xl font-extrabold text-sm" style={{background:"#fff",color:C.brandDeep}}>Contanos tu historia</button>
    </div>
    <div className="rounded-2xl p-3.5 mt-3" style={{background:C.brandSoft}}>
      <div className="font-extrabold text-sm" style={{color:C.brandDeep}}>Compartí el blog 🐾</div>
      <div className="text-[11px] mt-0.5" style={{color:C.muted}}>Cuantas más personas lo lean, más mascotas vuelven a casa.</div>
      <div className="grid grid-cols-4 gap-2 mt-2.5">
        <ShareBtn onClick={()=>compartirBlog("wa",flash)} label="WhatsApp" color={C.found} ico={<Phone size={17}/>}/>
        <ShareBtn onClick={()=>compartirBlog("fb",flash)} label="Facebook" color="#1877F2" ico={<Share2 size={17}/>}/>
        <ShareBtn onClick={()=>compartirBlog("copy",flash)} label="Copiar link" color={C.brand} ico={<Copy size={17}/>}/>
        <ShareBtn onClick={()=>compartirBlog("native",flash)} label="Más" color={C.ink} ico={<Send size={17}/>}/>
      </div>
    </div>
  </div>);
}

/* ------------------------- Refugios y protectoras de Misiones ------------------------- */
const REFUGIOS=[
  { id:"el-refugio", nombre:'Sociedad Protectora de Animales "El Refugio"', lugar:"Posadas · barrio Las Tacuaritas", desc:"Protectora de animales de Posadas.", aviso:"Datos de un blog viejo: confirmar antes de llamar.", tel:"(03752) 15664629", mail:"el_refugiodeanimales@yahoo.com.ar", web:"https://elrefugiodemisiones.blogspot.com", webLabel:"elrefugiodemisiones.blogspot.com" },
  { id:"imusa", nombre:"IMUSA Posadas", lugar:"Posadas · Instituto Municipal de Sanidad Animal", desc:"Castraciones, vacunas y adopción de perros.", web:"https://posadas.gov.ar/imusa", webLabel:"Ver en posadas.gov.ar" },
  { id:"esperanza", nombre:"Esperanza Animal", lugar:"Protectora que trabaja en red · sin lugar físico", desc:"Perros y gatos en adopción o en tránsito.", aviso:"Todavía no tenemos un contacto confirmado." },
  { id:"adopciones", nombre:"Adopciones Responsables Posadas", lugar:"Grupo de rescatistas en Facebook", desc:"Grupo de rescatistas que difunden animales para adoptar.", web:"https://www.facebook.com/search/groups?q=Adopciones%20Responsables%20Posadas", webLabel:"Buscar el grupo en Facebook" },
];
function RefugiosView({ go }){
  const waRef=`https://wa.me/5493764108100?text=${encodeURIComponent("Hola, quiero sumar mi refugio a Mascotas Perdidas Misiones")}`;
  return (<div className="px-4 pb-6">
    <Title back={()=>go("home")} title="Refugios" tag="FUNCIONAL"/>
    <div className="rounded-2xl p-3 mb-4 text-[12px] flex gap-2" style={{background:C.brandSoft,color:C.ink}}><PawPrint size={16} className="shrink-0 mt-0.5" style={{color:C.brand}}/><span>Protectoras y refugios de Misiones que ayudan a mascotas perdidas, en adopción o en tránsito. Si encontraste una mascota sin dueño, pueden orientarte.</span></div>
    <div className="space-y-3">{REFUGIOS.map(r=>(
      <div key={r.id} className="rounded-2xl p-3.5" style={{background:C.surface,border:`1px solid ${C.line}`}}>
        <div className="font-extrabold text-[15px]">{r.nombre}</div>
        <div className="text-[11px] font-bold mt-0.5" style={{color:C.brand}}>{r.lugar}</div>
        <div className="text-[13px] mt-1.5">{r.desc}</div>
        {r.aviso && <div className="text-[11px] mt-2 rounded-lg px-2.5 py-1.5" style={{background:"#FFF7E6",color:"#7A5B14"}}>{r.aviso}</div>}
        {(r.tel||r.mail||r.web) && <div className="mt-2.5 space-y-1.5 text-[12px]">
          {r.tel && <div className="flex items-center gap-1.5"><Phone size={13} color={C.brand}/><span className="font-semibold">{r.tel}</span></div>}
          {r.mail && <a href={`mailto:${r.mail}`} className="flex items-center gap-1.5 break-all" style={{color:C.brand}}><Mail size={13}/>{r.mail}</a>}
          {r.web && <a href={r.web} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 font-semibold break-all" style={{color:C.brand}}><ExternalLink size={13}/>{r.webLabel||r.web}</a>}
        </div>}
      </div>))}</div>
    <p className="text-[11px] mt-3 text-center" style={{color:C.muted}}>Información de referencia: confirmá antes de ir o llamar.</p>
    <a href={waRef} target="_blank" rel="noreferrer" className="mt-4 w-full py-3.5 rounded-2xl font-bold text-white text-[15px] flex items-center justify-center gap-2" style={{background:C.found}}><Phone size={17}/> Sumá tu refugio</a>
  </div>);
}

/* ------------------- Reseñas de la comunidad ------------------- */
const Estrellas=({n=0,size=16})=><span style={{color:"#E8A317",fontSize:size,letterSpacing:1}}>{"★".repeat(n)}<span style={{color:"#D9D9D9"}}>{"★".repeat(5-n)}</span></span>;
/* ------------------- Sumar colaboradores (con roles y permisos a futuro) ------------------- */
const COLAB_AYUDAS=[["difundir","Difundir avisos en mis redes y grupos"],["barrio","Estar atento/a a mascotas en mi barrio"],["transito","Hogar de tránsito para mascotas encontradas"],["traslados","Traslados o ayuda con movilidad"],["avisos","Cargar avisos de mi zona"],["contenido","Diseño, fotos o contenido para redes"],["vet","Soy veterinaria/o o trabajo con animales"]];
const COLAB_ROLES=[["colaborador","Colaborador/a"],["zona","Referente de zona"],["moderador","Moderador/a"]];
/* Permisos a futuro: hoy se guardan pero todavía NO activan nada en la app */
const COLAB_PERMISOS=[["cargar_avisos","Cargar avisos"],["moderar_avisos","Revisar y aprobar avisos"],["escribir_blog","Escribir en el blog"],["difusion_oficial","Difusión oficial en redes"]];
function ColaborarView({ go, onSend }){
  const [f,setF]=useState({nombre:"",barrio:"",ayudas:[],contacto:"",mensaje:"",ok:false});
  const [busy,setBusy]=useState(false); const [listo,setListo]=useState(false);
  const set=(k,v)=>setF(p=>({...p,[k]:v}));
  const toggle=(k)=>setF(p=>({...p,ayudas:p.ayudas.includes(k)?p.ayudas.filter(x=>x!==k):[...p.ayudas,k]}));
  const puede=f.nombre.trim()&&f.contacto.trim().length>=4&&f.ayudas.length>0&&f.ok;
  const enviar=async()=>{ if(!puede)return; setBusy(true); const r=await onSend(f); setBusy(false); if(r)setListo(true); };
  return (<div className="px-4 pb-6"><Title back={()=>go("home")} title="Sumar colaborador/a" tag="FUNCIONAL"/>
    <div className="rounded-2xl p-3.5 mb-3" style={{background:C.brandSoft}}>
      <div className="font-extrabold text-sm" style={{color:C.brandDeep}}>Mascotas Perdidas Misiones se arma entre todos 🐾</div>
      <p className="text-[12px] mt-1" style={{color:C.brandDeep}}>Si querés ayudar, anotate. Revisamos cada pedido y te escribimos por Facebook, Instagram o el contacto que dejes. Más adelante, quienes colaboren de forma constante van a poder tener permisos especiales (por ejemplo, cargar o revisar avisos de su zona).</p>
    </div>
    {listo?<div className="rounded-2xl p-5 text-center mb-4" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="w-14 h-14 rounded-full mx-auto flex items-center justify-center" style={{background:C.brandSoft}}><Check size={28} color={C.brand}/></div><h3 className="font-extrabold mt-2">¡Gracias por sumarte! 🤝</h3><p className="text-[13px] mt-1" style={{color:C.muted}}>Recibimos tu pedido. Lo revisamos y te escribimos pronto.</p><button onClick={()=>go("home")} className="mt-3 px-4 py-2.5 rounded-2xl font-bold text-white" style={{background:C.brand}}>Volver al inicio</button></div>:
    <div className="rounded-2xl p-3.5 mb-4 space-y-3" style={{background:C.surface,border:`1px solid ${C.line}`}}>
      <Field label="Tu nombre *"><input value={f.nombre} onChange={e=>set("nombre",e.target.value)} className="inp" maxLength={60} placeholder="Ej: Marta"/></Field>
      <Field label="Barrio o localidad"><input value={f.barrio} onChange={e=>set("barrio",e.target.value)} className="inp" maxLength={60} placeholder="Ej: Villa Sarita, Posadas"/></Field>
      <div><div className="text-[12px] font-semibold mb-1.5" style={{color:C.muted}}>¿Cómo te gustaría ayudar? * (podés marcar varias)</div>
        <div className="space-y-1.5">{COLAB_AYUDAS.map(([k,l])=>(<button type="button" key={k} onClick={()=>toggle(k)} className="w-full text-left px-3 py-2.5 rounded-xl text-[13px] font-semibold flex items-center justify-between" style={{background:f.ayudas.includes(k)?C.brandSoft:C.bg,border:`1px solid ${f.ayudas.includes(k)?C.brand:C.line}`}}>{l}{f.ayudas.includes(k)&&<Check size={16} color={C.brand}/>}</button>))}</div></div>
      <Field label="Cómo te contactamos * (Instagram, Facebook, WhatsApp o mail)"><input value={f.contacto} onChange={e=>set("contacto",e.target.value)} className="inp" maxLength={80} placeholder="Ej: @tuusuario o tu mail"/></Field>
      <Field label="Algo más que quieras contarnos"><textarea value={f.mensaje} onChange={e=>set("mensaje",e.target.value)} rows={3} className="inp" maxLength={500} placeholder="Días y horarios que tenés, experiencia, ideas…"/></Field>
      <label className="flex items-start gap-2 text-[12px]"><input type="checkbox" checked={f.ok} onChange={e=>set("ok",e.target.checked)} className="mt-0.5"/><span>Acepto que me contacten por los datos que dejé. Mis datos los ve solo la administración y no se publican.</span></label>
      <button onClick={enviar} disabled={busy||!puede} className="w-full py-3 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:puede?C.brand:C.line}}>{busy&&<Loader2 size={18} className="animate-spin"/>}Quiero colaborar</button>
    </div>}
  </div>);
}
function ColabAdmin({ colabs=[], actualizar, borrar }){
  const [filtro,setFiltro]=useState("todos");
  const lista=colabs.filter(x=>filtro==="todos"||x.estado===filtro);
  const fmt=(d)=>{ try{ return new Date(d).toLocaleDateString("es-AR",{day:"numeric",month:"short"}); }catch{ return ""; } };
  const estCol={pendiente:"#E19A0C",aprobado:C.found,pausado:C.muted};
  const togglePerm=(x,k)=>{ const cur=Array.isArray(x.permisos)?x.permisos:[]; actualizar(x.id,{permisos:cur.includes(k)?cur.filter(y=>y!==k):[...cur,k]}); };
  return (<div className="space-y-2.5 mb-2">
    <div className="flex gap-2 overflow-x-auto mp-scroll">{[["todos","Todos"],["pendiente","Pendientes"],["aprobado","Aprobados"],["pausado","Pausados"]].map(([k,l])=><button key={k} onClick={()=>setFiltro(k)} className="shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-bold" style={{background:filtro===k?C.ink:C.surface,color:filtro===k?"#fff":C.muted,border:`1px solid ${filtro===k?C.ink:C.line}`}}>{l}</button>)}</div>
    <div className="rounded-xl p-2.5 text-[11px]" style={{background:"#FFF7E6",border:"1px solid #F3E1B5",color:"#7A5B14"}}>Los permisos que marques se guardan para más adelante: hoy todavía no activan nada en la app.</div>
    {lista.length===0?<Empty text="Todavía no hay pedidos de colaboración. Cuando alguien se anote, aparece acá."/>:lista.map(x=>(<div key={x.id} className="rounded-2xl p-3" style={{background:C.surface,border:`1px solid ${x.estado==="aprobado"?C.found:C.line}`}}>
      <div className="flex items-center justify-between gap-2"><div className="font-bold text-sm truncate">{x.nombre}{x.barrio?` · ${x.barrio}`:""}</div><span className="text-[10px] shrink-0 font-bold" style={{color:estCol[x.estado]||C.muted}}>{(x.estado||"pendiente").toUpperCase()}</span></div>
      <div className="text-[12px] mt-1 break-words"><b>Contacto:</b> {x.contacto}</div>
      <div className="flex flex-wrap gap-1 mt-1.5">{(x.ayudas||[]).map(a=><span key={a} className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{background:C.brandSoft,color:C.brandDeep}}>{(COLAB_AYUDAS.find(z=>z[0]===a)||[0,a])[1]}</span>)}</div>
      {x.mensaje&&<div className="text-[12px] mt-1.5 whitespace-pre-line" style={{color:C.muted}}>{x.mensaje}</div>}
      <div className="text-[10px] mt-1" style={{color:C.muted}}>{x.created_at?fmt(x.created_at):""}</div>
      <div className="mt-2 flex items-center gap-2"><span className="text-[11px] font-bold" style={{color:C.muted}}>Rol:</span><Sel value={x.rol||"colaborador"} onChange={v=>actualizar(x.id,{rol:v})} options={COLAB_ROLES}/></div>
      <div className="mt-2"><div className="text-[11px] font-bold mb-1" style={{color:C.muted}}>Permisos a futuro:</div><div className="flex flex-wrap gap-1.5">{COLAB_PERMISOS.map(([k,l])=>{ const on=(x.permisos||[]).includes(k); return <button key={k} onClick={()=>togglePerm(x,k)} className="px-2.5 py-1 rounded-lg text-[11px] font-bold" style={{background:on?C.brand:C.bg,color:on?"#fff":C.muted,border:`1px solid ${on?C.brand:C.line}`}}>{on?"✓ ":""}{l}</button>; })}</div></div>
      <div className="flex gap-2 mt-2.5">{x.estado!=="aprobado"&&<button onClick={()=>actualizar(x.id,{estado:"aprobado"})} className="px-3 py-1.5 rounded-lg text-[11px] font-bold text-white" style={{background:C.found}}>Aprobar</button>}{x.estado==="aprobado"&&<button onClick={()=>actualizar(x.id,{estado:"pausado"})} className="px-3 py-1.5 rounded-lg text-[11px] font-bold text-white" style={{background:C.muted}}>Pausar</button>}<button onClick={()=>{ if(window.confirm("¿Borrar este pedido? No se puede deshacer."))borrar(x.id); }} className="px-3 py-1.5 rounded-lg text-[11px] font-bold" style={{background:C.bg,color:C.lost,border:`1px solid ${C.line}`}}>Borrar</button></div>
    </div>))}
  </div>);
}
function ResenasView({ go, resenas=[], onSend }){
  const [f,setF]=useState({nombre:"",estrellas:5,texto:"",ok:false});
  const [busy,setBusy]=useState(false); const [listo,setListo]=useState(false);
  const set=(k,v)=>setF(p=>({...p,[k]:v}));
  const puede=f.nombre.trim()&&f.texto.trim().length>=10&&f.ok;
  const fmtFecha=(f)=>{ try{ return new Date(f).toLocaleDateString("es-AR",{day:"numeric",month:"long",year:"numeric"}); }catch{ return ""; } };
  const prom=resenas.length?(resenas.reduce((a,r)=>a+(r.estrellas||0),0)/resenas.length):0;
  const enviar=async()=>{ if(!puede)return; setBusy(true); const r=await onSend(f); setBusy(false); if(r)setListo(true); };
  const compartir=`https://wa.me/?text=${encodeURIComponent("Dejá tu reseña de Mascotas Perdidas Misiones 🐾 https://mascotasperdidasmisiones.netlify.app/?v=resenas")}`;
  return (<div className="px-4 pb-6"><Title back={()=>go("home")} title="Reseñas" tag="FUNCIONAL"/>
    <div className="rounded-2xl p-3.5 mb-3 text-center" style={{background:C.brandSoft}}>
      {resenas.length>0?<><div className="text-3xl font-extrabold" style={{color:C.brandDeep}}>{prom.toFixed(1).replace(".",",")}</div><Estrellas n={Math.round(prom)} size={22}/><div className="text-[12px] mt-0.5" style={{color:C.muted}}>{resenas.length} {resenas.length===1?"opinión":"opiniones"} de la comunidad</div></>:<div className="text-[13px] font-semibold" style={{color:C.brandDeep}}>Sé la primera persona en dejar su reseña 💛</div>}
    </div>
    {listo?<div className="rounded-2xl p-5 text-center mb-4" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="w-14 h-14 rounded-full mx-auto flex items-center justify-center" style={{background:C.brandSoft}}><Check size={28} color={C.brand}/></div><h3 className="font-extrabold mt-2">¡Gracias por tu reseña! 🐾</h3><p className="text-[13px] mt-1" style={{color:C.muted}}>La revisamos y en breve aparece publicada. Si querés, compartí la página con alguien que quiera ayudar.</p><a href={compartir} target="_blank" rel="noreferrer" className="mt-3 w-full py-3 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:C.found}}><Phone size={16}/> Compartir por WhatsApp</a></div>:
    <div className="rounded-2xl p-3.5 mb-4 space-y-3" style={{background:C.surface,border:`1px solid ${C.line}`}}>
      <div className="font-extrabold text-sm">Dejanos tu reseña</div>
      <div className="flex items-center justify-center gap-1">{[1,2,3,4,5].map(n=><button key={n} type="button" onClick={()=>set("estrellas",n)} aria-label={`${n} estrellas`} style={{fontSize:34,lineHeight:1,color:n<=f.estrellas?"#E8A317":"#D9D9D9"}}>★</button>)}</div>
      <Field label="Tu nombre (alcanza con el de pila) *"><input value={f.nombre} onChange={e=>set("nombre",e.target.value)} className="inp" maxLength={40} placeholder="Ej: Marta"/></Field>
      <Field label="Tu opinión *"><textarea value={f.texto} onChange={e=>set("texto",e.target.value)} rows={4} className="inp" maxLength={500} placeholder="Contanos cómo te ayudó la página o qué te gustaría que mejoremos…"/></Field>
      <label className="flex items-start gap-2 text-[12px]"><input type="checkbox" checked={f.ok} onChange={e=>set("ok",e.target.checked)} className="mt-0.5"/><span>Autorizo a publicar mi reseña con mi nombre en la página.</span></label>
      <button onClick={enviar} disabled={busy||!puede} className="w-full py-3 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:puede?C.brand:C.line}}>{busy&&<Loader2 size={18} className="animate-spin"/>}Enviar reseña</button>
    </div>}
    {resenas.length>0&&<div className="space-y-2.5">{resenas.map(r=>(<div key={r.id} className="rounded-2xl p-3.5" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="flex items-center justify-between"><span className="font-bold text-sm">{r.nombre}</span><Estrellas n={r.estrellas||0} size={14}/></div><p className="text-[13px] mt-1 whitespace-pre-line">{r.texto}</p><div className="text-[10px] mt-1" style={{color:C.muted}}>{r.created_at?fmtFecha(r.created_at):""}</div></div>))}</div>}
  </div>);
}

/* ------------------- Contanos tu historia (llega en privado a la administradora) ------------------- */
function HistoriaView({ go, onSend }){
  const [f,setF]=useState({nombre:"",contacto:"",mascota:"",firma:"Con mi nombre de pila",historia:"",ok:false});
  const [busy,setBusy]=useState(false);const [listo,setListo]=useState(false);
  const set=(k,v)=>setF(s=>({...s,[k]:v}));
  const puede=f.nombre.trim()&&f.contacto.trim()&&f.historia.trim().length>=30&&f.ok;
  const enviar=async()=>{ if(!puede)return; setBusy(true); const r=await onSend({nombre:f.nombre,contacto:f.contacto,tipo:"Historia para el blog",mensaje:`Mascota: ${f.mascota||"—"}\nFirma: ${f.firma}\nAutoriza publicar: Sí (confirmarle antes de publicar)\n\n${f.historia}`}); setBusy(false); if(r)setListo(true); };
  const wa=`https://wa.me/5493764108100?text=${encodeURIComponent("Hola 👋 Te mandé mi historia para el blog de Mascotas Perdidas Misiones. Te paso las fotos por acá 🐾")}`;
  if(listo)return (<div className="px-4 pt-10 text-center"><div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center" style={{background:C.brandSoft}}><Check size={32} color={C.brand}/></div><h2 className="text-xl font-extrabold mt-3">¡Gracias por tu historia! 🐾</h2><p className="text-sm mt-1" style={{color:C.muted}}>La leemos con cariño. Antes de publicarla te escribimos para confirmarla. Si querés sumar fotos, mandalas por WhatsApp.</p><a href={wa} target="_blank" rel="noreferrer" className="mt-5 w-full py-3 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:C.found}}><Phone size={16}/> Mandar fotos por WhatsApp</a><button onClick={()=>go("blog")} className="mt-2 w-full py-3 rounded-2xl font-bold" style={{background:C.surface,border:`1px solid ${C.line}`}}>Volver al blog</button></div>);
  return (<div className="px-4 pb-6"><Title back={()=>go("blog")} title="Contanos tu historia" tag="FUNCIONAL"/>
    <div className="rounded-2xl p-3 mb-4 text-[12px] flex gap-2" style={{background:C.brandSoft,color:C.ink}}><Heart size={16} className="shrink-0 mt-0.5" style={{color:C.brand}}/><span>¿Tu mascota se perdió y volvió? ¿Encontraste una y diste con su familia? Contanos y la publicamos en el blog para inspirar a otros. Tu mensaje llega en privado: <b>no se publica nada sin tu permiso</b> y tu teléfono nunca se muestra.</span></div>
    <div className="space-y-3">
      <Field label="Tu nombre *"><input value={f.nombre} onChange={e=>set("nombre",e.target.value)} className="inp" placeholder="Tu nombre" maxLength={60}/></Field>
      <Field label="Tu WhatsApp o email (solo lo vemos nosotros) *"><input value={f.contacto} onChange={e=>set("contacto",e.target.value)} className="inp" placeholder="Para confirmarte antes de publicar" maxLength={60}/></Field>
      <Field label="Nombre de la mascota"><input value={f.mascota} onChange={e=>set("mascota",e.target.value)} className="inp" placeholder="Ej: Luna" maxLength={40}/></Field>
      <Field label="Tu historia *"><textarea value={f.historia} onChange={e=>set("historia",e.target.value)} rows={8} className="inp" placeholder="Contanos qué pasó: cómo se perdió, cómo la buscaron, quién la encontró y cómo fue el reencuentro…" maxLength={3000}/></Field>
      <Field label="¿Cómo querés que figure tu nombre?"><select value={f.firma} onChange={e=>set("firma",e.target.value)} className="inp"><option>Con mi nombre de pila</option><option>Con nombre y apellido</option><option>De forma anónima</option></select></Field>
      <label className="flex items-start gap-2 text-[12px]" style={{color:C.ink}}><input type="checkbox" checked={f.ok} onChange={e=>set("ok",e.target.checked)} className="mt-0.5"/><span>Autorizo a Mascotas Perdidas Misiones a publicar mi historia en el blog y en sus redes, después de que me la confirmen. Puedo pedir que la saquen cuando quiera.</span></label>
    </div>
    <button onClick={enviar} disabled={busy||!puede} className="mt-5 w-full py-3.5 rounded-2xl font-bold text-white text-[15px] flex items-center justify-center gap-2" style={{background:puede?C.brand:C.line}}>{busy&&<Loader2 size={18} className="animate-spin"/>}Enviar mi historia</button>
    <p className="text-[11px] mt-2 text-center" style={{color:C.muted}}>Podés sumar fotos por WhatsApp después de enviarla.</p>
  </div>);
}

/* ------------------------------- Contacto -------------------------------- */
const TIPOS_CONTACTO=["Consulta","Reportar una publicación","Sumar refugio","Sugerencia","Publicidad","Historia para el blog","Otro"];
function ContactoView({ go, onSend }){
  const [f,setF]=useState({nombre:"",contacto:"",tipo:TIPOS_CONTACTO[0],mensaje:""});
  const [busy,setBusy]=useState(false);const [ok,setOk]=useState(false);
  const set=(k,v)=>setF(s=>({...s,[k]:v}));
  const enviar=async()=>{ if(!f.nombre||!f.contacto||!f.mensaje)return; setBusy(true); const r=await onSend(f); setBusy(false); if(r)setOk(true); };
  if(ok)return (<div className="px-4 pt-10 text-center"><div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center" style={{background:C.brandSoft}}><Check size={32} color={C.brand}/></div><h2 className="text-xl font-extrabold mt-3">¡Mensaje enviado! 🎉</h2><p className="text-sm mt-1" style={{color:C.muted}}>Gracias por escribirnos. Te vamos a responder pronto.</p><button onClick={()=>go("home")} className="mt-5 w-full py-3 rounded-2xl font-bold text-white" style={{background:C.brand}}>Volver al inicio</button></div>);
  const canSend=f.nombre&&f.contacto&&f.mensaje;
  return (<div className="px-4 pb-6"><Title back={()=>go("home")} title="Contacto" tag="FUNCIONAL"/>
    <div className="rounded-2xl p-3 mb-4 text-[12px] flex gap-2" style={{background:C.brandSoft,color:C.ink}}><Mail size={16} className="shrink-0 mt-0.5" style={{color:C.brand}}/><span>¿Querés publicitar tu negocio, sumar un refugio o hacer una sugerencia? Escribinos y te contactamos.</span></div>
    <div className="space-y-3">
      <Field label="Nombre *"><input value={f.nombre} onChange={e=>set("nombre",e.target.value)} className="inp" placeholder="Tu nombre"/></Field>
      <Field label="Teléfono / WhatsApp / Email *"><input value={f.contacto} onChange={e=>set("contacto",e.target.value)} className="inp" placeholder="Cómo te contactamos"/></Field>
      <Field label="Tipo de consulta"><select value={f.tipo} onChange={e=>set("tipo",e.target.value)} className="inp">{TIPOS_CONTACTO.map(t=><option key={t}>{t}</option>)}</select></Field>
      <Field label="Mensaje *"><textarea value={f.mensaje} onChange={e=>set("mensaje",e.target.value)} rows={4} className="inp" placeholder="Contanos en qué podemos ayudarte…"/></Field>
    </div>
    <button onClick={enviar} disabled={busy||!canSend} className="mt-5 w-full py-3.5 rounded-2xl font-bold text-white text-[15px] flex items-center justify-center gap-2" style={{background:canSend?C.brand:C.line}}>{busy&&<Loader2 size={18} className="animate-spin"/>}Enviar mensaje</button>
  </div>);
}

/* ------------------------------- Negocios -------------------------------- */
function BusinessView({ go }){
  const tiers=[{name:"Gratuito",price:"$0",color:C.muted,feats:["Ficha básica en Ayuda","1 foto","Contacto por WhatsApp"]},{name:"Destacado",price:"$$",color:C.brand,feats:["Aparece primero en su zona","Galería de fotos","Etiqueta destacada","Estadísticas de contactos"]},{name:"Premium",price:"$$$",color:C.reunited,feats:["Banner en el inicio","Alertas patrocinadas","Perfil completo + web","Soporte prioritario"]}];
  return (<div className="px-4"><Title back={()=>go("home")} title="Negocios amigos" tag="PENDIENTE"/><p className="text-[13px] mb-3" style={{color:C.muted}}>Veterinarias, pet shops, peluquerías y más pueden sumarse. Los pagos se integran después (🔴 no activar aún).</p><div className="space-y-3 mb-2">{tiers.map(t=>(<div key={t.name} className="rounded-2xl p-4" style={{background:C.surface,border:`1.5px solid ${t.color}`}}><div className="flex items-center justify-between"><div className="font-extrabold" style={{color:t.color}}>{t.name}</div><div className="font-bold">{t.price}</div></div><ul className="mt-2 space-y-1">{t.feats.map(f=><li key={f} className="text-[12px] flex items-center gap-1.5"><Check size={14} color={t.color}/> {f}</li>)}</ul><button className="mt-3 w-full py-2 rounded-xl text-xs font-bold" style={{background:C.bg,color:C.muted,border:`1px solid ${C.line}`}}>Sumar mi negocio (próximamente)</button></div>))}</div></div>);
}

/* --------------------------- Control de costos --------------------------- */
function CostsView({ go, conn }){
  const rows=[
    { s:"Supabase (base + login + fotos)", c:"$0", lim:"Free: 500 MB base · 1 GB fotos · 50.000 usuarios/mes · 5 GB tráfico · 2 proyectos. Se pausa tras 7 días sin uso.", card:"No", ok:true },
    { s:"OpenStreetMap (tiles del mapa)", c:"$0", lim:"Uso razonable según su Tile Usage Policy. VERIFICAR en operations.osmfoundation.org.", card:"No", ok:true },
    { s:"Leaflet (librería del mapa)", c:"$0", lim:"Librería libre / open source.", card:"No", ok:true },
    { s:"Hosting (Cloudflare Pages o Netlify)", c:"$0", lim:"Free tier. VERIFICAR EN LA CUENTA. Vercel Hobby es gratis pero solo uso personal/no comercial.", card:"No", ok:true },
    { s:"Login con Google (opcional)", c:"$0", lim:"Requiere configurar OAuth en Google Cloud (gratis).", card:"No", ok:true },
    { s:"Dominio", c:"$0", lim:"Usás el subdominio gratuito del hosting (.pages.dev / .netlify.app).", card:"No", ok:true },
    { s:"Notificaciones push (FCM)", c:"$0", lim:"🟡 PENDIENTE — gratis pero requiere configuración adicional.", card:"No", ok:false },
    { s:"IA visual (coincidencia por foto)", c:"—", lim:"🔴 REQUIERE SERVICIO PAGO — no activar en esta etapa.", card:"—", ok:false },
    { s:"Pagos de negocios", c:"—", lim:"🔴 No implementar todavía.", card:"—", ok:false },
  ];
  return (
    <div className="px-4">
      <Title back={()=>go("home")} title="💰 Control de costos" tag={conn==="cloud"?"FUNCIONAL":"PARCIAL"}/>
      <div className="rounded-2xl p-4 text-center mb-3" style={{background:C.brandSoft}}><div className="text-3xl font-extrabold" style={{color:C.brandDeep}}>$0 / mes</div><div className="text-[12px] font-semibold" style={{color:C.brand}}>costo de infraestructura en esta etapa</div></div>
      <div className="space-y-2 mb-2">{rows.map((r,i)=>(<div key={i} className="rounded-2xl p-3" style={{background:C.surface,border:`1px solid ${r.ok?C.line:"#F3E1B5"}`}}><div className="flex items-center justify-between"><div className="font-bold text-sm flex-1">{r.s}</div><div className="font-extrabold text-sm" style={{color:r.ok?C.found:C.seen}}>{r.c}</div></div><div className="text-[11px] mt-1" style={{color:C.muted}}>{r.lim}</div><div className="text-[10px] mt-1 font-semibold" style={{color:C.muted}}>¿Requiere tarjeta? <b style={{color:r.card==="No"?C.found:C.muted}}>{r.card}</b></div></div>))}</div>
      <div className="rounded-2xl p-3.5 text-[12px] flex gap-2 mb-2" style={{background:"#FFF7E6",border:"1px solid #F3E1B5",color:"#7A5B14"}}><AlertTriangle size={16} className="shrink-0 mt-0.5"/><p>No registres tarjeta ni actives pruebas premium. Ningún servicio de arriba lo requiere para el plan gratuito. Confirmá siempre los límites en la cuenta del servicio.</p></div>
    </div>
  );
}

/* -------------------------------- Perfil --------------------------------- */
function ProfileView({ posts, go, user, conn, onSignOut, onUpdateName }){
  const mine=posts.filter(p=>!p.demo&&user&&p.owner_id===user.id);
  const found=mine.filter(p=>p.status==="reunited").length;
  const [editName,setEditName]=useState(false);const [name,setName]=useState(user?user.name:"");
  return (
    <div className="px-4">
      <Title back={()=>go("home")} title="Mi perfil" tag={conn==="cloud"?"FUNCIONAL":"PARCIAL"}/>
      <div className="rounded-2xl p-3 mb-3 flex items-center gap-2 text-[12px]" style={{background:conn==="cloud"?C.brandSoft:"#FFF7E6",border:`1px solid ${conn==="cloud"?C.brand:"#F3E1B5"}`}}>{conn==="cloud"?<Cloud size={16} color={C.brand}/>:<CloudOff size={16} color={C.seen}/>}<span style={{color:conn==="cloud"?C.brandDeep:"#7A5B14"}}>{conn==="cloud"?"Nube conectada · las publicaciones se comparten entre todos.":"Modo local · configurá Supabase para compartir entre dispositivos."}</span></div>
      {user?(
        <>
          <div className="rounded-2xl p-4 flex items-center gap-3" style={{background:`linear-gradient(135deg, ${C.brand}, ${C.brandDeep})`}}><div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-white"><User size={26}/></div><div className="text-white flex-1"><div className="font-extrabold">{user.name}</div><div className="text-[12px] opacity-90">{user.email}</div></div></div>
          {editName?(<div className="mt-2 flex gap-2"><input value={name} onChange={e=>setName(e.target.value)} className="inp" placeholder="Tu nombre"/><button onClick={()=>{onUpdateName(name);setEditName(false);}} className="px-4 rounded-xl font-bold text-white" style={{background:C.brand}}>OK</button></div>):(<button onClick={()=>{setName(user.name);setEditName(true);}} className="mt-2 w-full py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2" style={{background:C.surface,border:`1px solid ${C.line}`}}><Pencil size={14}/> Editar nombre</button>)}
          <div className="grid grid-cols-3 gap-2.5 mt-3"><Stat n={mine.length} l="Publicadas"/><Stat n={mine.filter(p=>p.status!=="reunited").length} l="Activas"/><Stat n={found} l="Reunidas"/></div>
          <h3 className="font-extrabold text-sm mt-5 mb-1">Mis publicaciones</h3>
          <p className="text-[11px] mb-2" style={{color:C.muted}}>Volvé a compartir tus búsquedas cuando quieras. ¡Cuanto más se comparten, más chances de reencuentro! 🐾</p>
          {mine.length===0?<Empty text="Todavía no publicaste nada. Tocá el botón + para empezar."/>:
          <div className="space-y-2.5">{mine.map(p=>{ const est=TYPE[p.type]; const activa=p.status!=="reunited"; return (
            <div key={p.id} className="rounded-2xl overflow-hidden" style={{background:C.surface,border:`1px solid ${activa&&p.type==="lost"?C.lost:C.line}`}}>
              <button onClick={()=>go("detail",{post:p})} className="w-full flex items-center gap-3 p-3 text-left">
                {p.photo? <Fotito src={p.photo} alt={`${p.petName||p.species||"Mascota"}`} className="w-14 h-14 rounded-xl object-cover shrink-0"/> : <div className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0" style={{background:C.brandSoft}}>{EMO[p.species]||"🐾"}</div>}
                <div className="flex-1 min-w-0"><div className="font-bold text-sm truncate">{tituloPost(p)}</div><div className="text-[11px] flex items-center gap-1" style={{color:C.muted}}><span className="px-1.5 py-0.5 rounded-full text-white text-[9px] font-bold" style={{background:est.dot}}>{est.label}</span> {ubicTxt(p)}</div></div>
                <ChevronRight size={16} color={C.muted}/>
              </button>
              {activa && <div className="flex gap-2 px-3 pb-3">
                <button onClick={()=>compartirPost(p,"wa")} className="flex-1 py-2 rounded-xl text-[11px] font-bold text-white flex items-center justify-center gap-1" style={{background:"#25D366"}}><Share2 size={13}/> WhatsApp</button>
                <button onClick={()=>compartirPost(p,"fb")} className="flex-1 py-2 rounded-xl text-[11px] font-bold text-white flex items-center justify-center gap-1" style={{background:"#1877F2"}}>Facebook</button>
                <button onClick={()=>compartirPost(p,"native")} className="py-2 px-3 rounded-xl text-[11px] font-bold flex items-center justify-center" style={{background:C.brandSoft,color:C.brandDeep}}><Share2 size={13}/></button>
              </div>}
            </div>);})}</div>}
          {isAdmin(user) && <button onClick={()=>go("costs")} className="mt-4 w-full py-3 rounded-2xl font-bold flex items-center justify-center gap-2" style={{background:C.surface,border:`1px solid ${C.line}`}}><Wallet size={16} color={C.brand}/> Control de costos</button>}
          <button onClick={onSignOut} className="mt-2 mb-2 w-full py-3 rounded-2xl font-bold flex items-center justify-center gap-2" style={{color:C.lost,border:`1px solid ${C.line}`}}><LogOut size={16}/> Cerrar sesión</button>
        </>
      ):(
        <div className="rounded-2xl p-6 text-center" style={{background:C.surface,border:`1px solid ${C.line}`}}><CircleUserRound size={40} className="mx-auto" color={C.brand}/><p className="font-bold mt-2">Ingresá a tu cuenta</p><p className="text-[13px] mt-1" style={{color:C.muted}}>Para publicar, editar y seguir tus mascotas.</p><button onClick={()=>go("auth")} className="mt-4 w-full py-3 rounded-2xl font-bold text-white" style={{background:C.brand}}>Ingresar / Registrarme</button></div>
      )}
    </div>
  );
}
function Stat({ n, l }){ return <div className="rounded-2xl py-3 text-center" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="text-xl font-extrabold" style={{color:C.brand}}>{n}</div><div className="text-[10px] font-semibold" style={{color:C.muted}}>{l}</div></div>; }

/* ---------------------------- Administración ----------------------------- */
function AdminLocked({ go }){ return <div className="px-4"><Title back={()=>go("home")} title="Administración" tag="FUNCIONAL"/><div className="rounded-2xl p-6 text-center" style={{background:C.surface,border:`1px solid ${C.line}`}}><Shield size={38} className="mx-auto" color={C.brand}/><p className="font-bold mt-2">Solo administradores</p><p className="text-[13px] mt-1" style={{color:C.muted}}>Ingresá con un email de la lista ADMIN_EMAILS para acceder.</p><button onClick={()=>go("auth")} className="mt-4 w-full py-3 rounded-2xl font-bold text-white" style={{background:C.brand}}>Ingresar</button></div></div>; }
function AdminView({ mascotas=[], posts, reports, approve, removePost, go, clearReport, conn, mensajes=[], borrarMensaje, lugares=[], guardarLugar, borrarLugar, avistamientos=[], borrarAvistamiento, blog=[], guardarBlog, borrarBlog, onPublicar, guardarHuella, huellasListas=true, resenas=[], moderarResena, borrarResena, colabs=[], actualizarColab, borrarColab }){
  const [tab,setTab]=useState(()=>{ try{ return (window.__abrirRedes||new URLSearchParams(window.location.search).get("admin")==="redes")?"redes":"stats"; }catch{ return "stats"; } });
  const [cola,setCola]=useState([]);const cargarCola=async()=>{ try{ setCola(await ColaStore.list()); }catch{} };useEffect(()=>{ cargarCola(); },[]);
  const nCola=cola.filter(x=>x.estado==="pendiente").length;
  const [fBarrio,setFBarrio]=useState("all"),[fStatus,setFStatus]=useState("all"),[fSp,setFSp]=useState("all");
  const real=posts;const total=real.length;const lost=real.filter(p=>p.type==="lost").length;const found=real.filter(p=>p.type==="found").length;const seen=real.filter(p=>p.type==="seen").length;const reunited=real.filter(p=>p.status==="reunited").length;const recovered=real.filter(p=>p.status==="reunited"||p.status==="found").length;const pct=total?Math.round(recovered/total*100):0;
  const byBarrio=BARRIO_LIST.map(b=>({b,n:real.filter(p=>p.barrio===b).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n).slice(0,8);const maxB=Math.max(1,...byBarrio.map(x=>x.n));
  const repB=BARRIO_LIST.map(b=>({b,n:reports.filter(r=>r.barrio===b).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n).slice(0,5);
  const filtered=posts.filter(p=>(fBarrio==="all"||p.barrio===fBarrio||p.zona===fBarrio)&&(fStatus==="all"||p.status===fStatus)&&(fSp==="all"||p.species===fSp));
  return (
    <div className="px-4">
      <Title back={()=>go("home")} title="Panel administrador" tag="FUNCIONAL"/>
      <a href={GA_URL} target="_blank" rel="noreferrer" className="mb-3 w-full rounded-2xl p-3 flex items-center gap-3 text-left" style={{background:`linear-gradient(135deg, ${C.brand}, ${C.brandDeep})`,color:"#fff"}}><div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{background:"rgba(255,255,255,.18)"}}><BarChart3 size={20}/></div><div className="flex-1"><div className="font-extrabold text-sm">Ver visitas en Google Analytics</div><div className="text-[11px] opacity-90">Quién entra, desde dónde y en tiempo real</div></div><ExternalLink size={16}/></a>
      {conn!=="cloud"&&<div className="rounded-2xl p-2.5 mb-2 text-[11px] flex items-center gap-1.5" style={{background:"#FFF7E6",border:"1px solid #F3E1B5",color:"#7A5B14"}}><CloudOff size={13}/> Modo local: la moderación afecta solo este dispositivo.</div>}
      <div className="flex flex-wrap gap-2 mb-3">{[["stats","Estadísticas"],["fb","Desde Facebook"],["redes",`Para publicar en redes${nCola?` (${nCola})`:""}`],["mascotas",`Mascotas${mascotas.length?` (${mascotas.length})`:""}`],["visitas","Visitas"],["mod","Moderación"],["reports",`Reportes${reports.length?` (${reports.length})`:""}`],["mensajes",`Mensajes${mensajes.length?` (${mensajes.length})`:""}`],["avistamientos",`Avistamientos${avistamientos.length?` (${avistamientos.length})`:""}`],["blog",`Blog${blog.length?` (${blog.length})`:""}`],["resenas",`Reseñas${resenas.filter(r=>!r.aprobada).length?` (${resenas.filter(r=>!r.aprobada).length} nuevas)`:""}`],["colabs",`Colaboradores${colabs.filter(x=>x.estado==="pendiente").length?` (${colabs.filter(x=>x.estado==="pendiente").length} nuevos)`:""}`],["lugares","Lugares"],["estado","Estado"]].map(([k,l])=><button key={k} onClick={()=>setTab(k)} className="shrink-0 px-3 py-2 rounded-xl text-xs font-bold" style={{background:tab===k?C.ink:(k==="redes"&&nCola?"#E23B3B":C.surface),color:(tab===k||(k==="redes"&&nCola))?"#fff":C.muted,border:`1px solid ${tab===k?C.ink:(k==="redes"&&nCola?"#E23B3B":C.line)}`}}>{l}</button>)}</div>

      {tab==="visitas"&&<VisitasPanel conn={conn} posts={posts}/>}
      {tab==="fb"&&<FbRapidoAdmin onPublicar={onPublicar} go={go}/>}
      {tab==="redes"&&<RedesAdmin cola={cola} posts={posts} recargar={cargarCola}/>}
      {tab==="stats"&&(<div className="space-y-3 mb-2"><HuellasPanel posts={posts} guardarHuella={guardarHuella} listas={huellasListas}/><MiniaturasPanel posts={posts}/><div className="rounded-2xl p-4 text-center" style={{background:`linear-gradient(135deg, ${C.brand}, ${C.brandDeep})`,color:"#fff"}}><div className="text-4xl font-extrabold">{pct}%</div><div className="text-[12px] font-semibold opacity-90">porcentaje de recuperación</div></div><div className="grid grid-cols-2 gap-2.5"><Kpi n={total} l="Total publicaciones" c={C.ink}/><Kpi n={reunited} l="Reunidas con familia" c={C.reunited}/><Kpi n={lost} l="Perdidas" c={C.lost}/><Kpi n={found} l="Encontradas" c={C.found}/><Kpi n={seen} l="Vistas" c={C.seen}/><Kpi n={reports.length} l="Reportes" c={C.muted}/></div><div className="rounded-2xl p-4" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="font-bold text-sm mb-3">Publicaciones por barrio</div><Bars data={byBarrio} max={maxB} color={C.brand}/></div>{repB.length>0&&<div className="rounded-2xl p-4" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="font-bold text-sm mb-3">Barrios con más reportes</div><Bars data={repB} max={Math.max(1,...repB.map(x=>x.n))} color={C.lost}/></div>}</div>)}

      {tab==="mod"&&(<div className="mb-2"><div className="flex gap-2 mb-3 overflow-x-auto mp-scroll -mx-4 px-4"><Sel value={fBarrio} onChange={setFBarrio} options={[["all","Barrio / localidad"],...BARRIO_LIST.map(b=>[b,b]),...Object.keys(ZONAS).filter(z=>z!=="Posadas").map(z=>[z,z])]}/><Sel value={fStatus} onChange={setFStatus} options={[["all","Estado"],...Object.entries(STATUS).map(([k,v])=>[k,v.label])]}/><Sel value={fSp} onChange={setFSp} options={[["all","Especie"],["perro","Perro"],["gato","Gato"],["otro","Otro"]]}/></div><div className="text-[12px] font-semibold mb-2" style={{color:C.muted}}>{filtered.length} {filtered.length!==1?"publicaciones":"publicación"}</div><div className="space-y-2.5">{filtered.map(p=>(<div key={p.id} className="rounded-2xl p-2.5 flex items-center gap-2.5" style={{background:C.surface,border:`1px solid ${p.reported?C.lost:C.line}`,opacity:p.approved===false?0.55:1}}><div className="w-11 h-11 rounded-xl overflow-hidden shrink-0"><Thumb post={p} h={44}/></div><button onClick={()=>go("detail",{post:p})} className="flex-1 min-w-0 text-left"><div className="text-[10px] font-bold" style={{color:TYPE[p.type].dot}}>{TYPE[p.type].label}{STATUS[p.status].label!==TYPE[p.type].label?` · ${STATUS[p.status].label}`:""}{p.demo?" · DEMO":""}{p.reported?" · ⚠":""}</div><div className="font-bold text-sm truncate">{p.petName||p.species} · {ubicTxt(p)}</div></button><div className="flex gap-1.5 shrink-0"><button onClick={()=>approve(p.id,p.approved===false)} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{background:p.approved===false?C.found:C.bg}}>{p.approved===false?<Check size={15} color="#fff"/>:<EyeOff size={15} color={C.muted}/>}</button><button onClick={()=>removePost(p.id)} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{background:"#FBE7E7"}}><Trash2 size={15} color={C.lost}/></button></div></div>))}</div></div>)}

      {tab==="reports"&&(<div className="space-y-2.5 mb-2">{reports.length===0?<Empty text="No hay reportes pendientes."/>:reports.map(r=>(<div key={r.id} className="rounded-2xl p-3" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="flex items-center justify-between"><span className="text-[11px] font-bold px-2 py-0.5 rounded-full text-white" style={{background:C.lost}}>{r.reason}</span><span className="text-[10px]" style={{color:C.muted}}>{timeAgo(r.date)}</span></div><div className="font-bold text-sm mt-1.5">{r.postName} · {r.barrio}</div>{r.note&&<div className="text-[12px] mt-0.5" style={{color:C.muted}}>{r.note}</div>}<div className="flex gap-2 mt-2"><button onClick={()=>{const p=posts.find(x=>x.id===r.postId);if(p)go("detail",{post:p});}} className="flex-1 py-2 rounded-xl text-xs font-bold" style={{background:C.bg,border:`1px solid ${C.line}`}}>Ver</button><button onClick={()=>clearReport(r.id)} className="flex-1 py-2 rounded-xl text-xs font-bold text-white" style={{background:C.found}}>Resolver</button><button onClick={()=>removePost(r.postId)} className="py-2 px-3 rounded-xl text-xs font-bold" style={{background:"#FBE7E7",color:C.lost}}><Ban size={14}/></button></div></div>))}</div>)}

      {tab==="mensajes"&&(<div className="space-y-2.5 mb-2">{mensajes.length===0?<Empty text="No hay mensajes todavía. Acá vas a ver lo que te escriban desde Contacto."/>:mensajes.map(m=>(<div key={m.id} className="rounded-2xl p-3" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="flex items-center justify-between"><span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={{background:C.brandSoft,color:C.brandDeep}}>{m.tipo||"Consulta"}</span><span className="text-[10px]" style={{color:C.muted}}>{timeAgo(m.created_at)}</span></div><div className="font-bold text-sm mt-1.5">{m.nombre}</div><div className="text-[12px] flex items-center gap-1.5 mt-0.5" style={{color:C.brand}}><Phone size={11}/> {m.contacto}</div><div className="text-[13px] mt-1.5">{m.mensaje}</div><div className="flex gap-2 mt-2">{digits(m.contacto)&&<a href={`https://wa.me/${waNum(m.contacto)}`} target="_blank" rel="noreferrer" className="flex-1 py-2 rounded-xl text-xs font-bold text-white text-center" style={{background:C.found}}>Responder por WhatsApp</a>}<button onClick={()=>borrarMensaje(m.id)} className="py-2 px-3 rounded-xl text-xs font-bold" style={{background:"#FBE7E7",color:C.lost}}><Trash2 size={14}/></button></div></div>))}</div>)}

      {tab==="avistamientos"&&(<div className="space-y-2.5 mb-2">{avistamientos.length===0?<Empty text="No hay avistamientos todavía. Acá vas a ver los avisos de gente que escaneó un QR."/>:avistamientos.map(a=>(<div key={a.id} className="rounded-2xl p-3" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="flex items-center justify-between"><span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={{background:C.brandSoft,color:C.brandDeep}}>🐾 {a.mascota_nombre||a.mascota_codigo}</span><span className="text-[10px]" style={{color:C.muted}}>{timeAgo(a.created_at)}</span></div><div className="text-[13px] mt-1.5"><b>{a.quien}</b> la vio{a.zona?` en ${a.zona}`:""}</div>{a.nota&&<div className="text-[12px] mt-0.5" style={{color:C.muted}}>{a.nota}</div>}<div className="text-[12px] flex items-center gap-1.5 mt-1" style={{color:C.brand}}><Phone size={11}/> {a.contacto}</div><div className="flex gap-2 mt-2">{digits(a.contacto)&&<a href={`https://wa.me/${waNum(a.contacto)}`} target="_blank" rel="noreferrer" className="flex-1 py-2 rounded-xl text-xs font-bold text-white text-center" style={{background:C.found}}>Contactar por WhatsApp</a>}<button onClick={()=>borrarAvistamiento(a.id)} className="py-2 px-3 rounded-xl text-xs font-bold" style={{background:"#FBE7E7",color:C.lost}}><Trash2 size={14}/></button></div></div>))}</div>)}

      {tab==="resenas"&&(<div className="space-y-2.5 mb-2">{resenas.length===0?<Empty text="Todavía no hay reseñas. Cuando alguien deje una, aparece acá para que la apruebes."/>:resenas.map(r=>(<div key={r.id} className="rounded-2xl p-3" style={{background:C.surface,border:`1px solid ${r.aprobada?C.found:C.line}`}}>
        <div className="flex items-center justify-between gap-2"><div className="font-bold text-sm truncate">{r.nombre||"Anónimo"} · <span style={{color:"#E8A317"}}>{"★".repeat(r.estrellas||0)}{"☆".repeat(5-(r.estrellas||0))}</span></div><span className="text-[10px] shrink-0 font-bold" style={{color:r.aprobada?C.found:C.muted}}>{r.aprobada?"PUBLICADA":"PENDIENTE"}</span></div>
        <div className="text-[13px] mt-1 whitespace-pre-line">{r.texto}</div>
        <div className="flex gap-2 mt-2"><button onClick={()=>moderarResena(r.id,!r.aprobada)} className="px-3 py-1.5 rounded-lg text-[11px] font-bold text-white" style={{background:r.aprobada?C.muted:C.found}}>{r.aprobada?"Ocultar":"Aprobar y publicar"}</button><button onClick={()=>borrarResena(r.id)} className="px-3 py-1.5 rounded-lg text-[11px] font-bold" style={{background:C.brandSoft,color:C.brandDeep}}>Borrar</button></div>
      </div>))}</div>)}
      {tab==="colabs"&&<ColabAdmin colabs={colabs} actualizar={actualizarColab} borrar={borrarColab}/>}
      {tab==="blog"&&<BlogAdmin blog={blog} guardarBlog={guardarBlog} borrarBlog={borrarBlog}/>}

      {tab==="lugares"&&<LugaresAdmin lugares={lugares} guardarLugar={guardarLugar} borrarLugar={borrarLugar}/>}

      {tab==="mascotas"&&<MascotasAdmin mascotas={mascotas}/>}
      {tab==="estado"&&<AuditPanel conn={conn}/>}
    </div>
  );
}
function MascotasAdmin({ mascotas=[] }){
  const [q,setQ]=useState("");
  const lista=mascotas.filter(m=>{ const t=(q||"").toLowerCase().trim(); if(!t)return true; return [m.pet_name,m.petName,m.species,m.zona,m.codigo,m.phone,m.whatsapp,m.owner_id].some(v=>String(v||"").toLowerCase().includes(t)); });
  const hoy=mascotas.filter(m=>m.created_at&&(Date.now()-new Date(m.created_at).getTime())<86400000).length;
  const semana=mascotas.filter(m=>m.created_at&&(Date.now()-new Date(m.created_at).getTime())<7*86400000).length;
  return (<div className="mb-2">
    <div className="grid grid-cols-3 gap-2.5 mb-3"><Kpi n={mascotas.length} l="Registradas" c={C.brand}/><Kpi n={semana} l="Últimos 7 días" c={C.ink}/><Kpi n={hoy} l="Últimas 24 h" c={C.found}/></div>
    <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar por nombre, zona, código o teléfono…" className="w-full mb-3 px-3 py-2.5 rounded-xl text-sm outline-none" style={{background:C.surface,border:`1px solid ${C.line}`}}/>
    {lista.length===0?<Empty text="Todavía no hay mascotas registradas."/>:<div className="space-y-2.5">{lista.map(m=>{ const nom=m.pet_name||m.petName||"Sin nombre"; const tel=m.whatsapp||m.phone; return (<div key={m.id||m.codigo} className="rounded-2xl p-3 flex gap-3" style={{background:C.surface,border:`1px solid ${C.line}`}}>
      {m.photo?<img src={m.photo} alt={nom} className="w-16 h-16 rounded-xl object-cover shrink-0"/>:<div className="w-16 h-16 rounded-xl flex items-center justify-center shrink-0" style={{background:C.brandSoft,color:C.brand}}><PawPrint size={22}/></div>}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2"><div className="font-bold text-sm truncate">{nom}</div><span className="text-[10px] shrink-0" style={{color:C.muted}}>{m.created_at?timeAgo(m.created_at):""}</span></div>
        <div className="text-[11px]" style={{color:C.muted}}>{[m.species,m.sex,m.color,m.zona].filter(Boolean).join(" · ")}</div>
        <div className="text-[11px] mt-0.5" style={{color:C.muted}}>Código: <b>{m.codigo}</b>{m.created_at?` · ${new Date(m.created_at).toLocaleDateString("es-AR")}`:""}</div>
        <div className="text-[10px] mt-0.5 truncate" style={{color:C.muted}}>Cuenta: {m.owner_id?String(m.owner_id).slice(0,8)+"…":"sin cuenta"}</div>
        <div className="flex items-center gap-2 mt-1.5">{digits(tel)?<a href={`https://wa.me/${waNum(tel)}`} target="_blank" rel="noreferrer" className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-white flex items-center gap-1" style={{background:C.found}}><Phone size={11}/> {tel}</a>:<span className="text-[11px]" style={{color:C.muted}}>Sin teléfono</span>}<a href={`/?m=${m.codigo}`} target="_blank" rel="noreferrer" className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold" style={{background:C.brandSoft,color:C.brandDeep}}>Ver ficha</a></div>
      </div></div>); })}</div>}
  </div>);
}
/* Publicación rápida desde un enlace de Facebook (solo administradora): pega el enlace, la app lee el posteo y publica sola */
const adivinarFb=(title,descr)=>{
  const t=sinTildes(`${title||""} ${descr||""}`);
  const lost=/perdi|extravi|se escap|se me fue|se nos fue|desapareci|recompensa/.test(t);
  const found=/encontr(e|amos|ado|ada|aron|o una|o un)\b|hallad|rescat(e|amos)|apareci|(su|sus) due(n|ñ)o|sin due/.test(t);
  const type=(lost&&!found)?"lost":(found&&!lost)?"found":"";
  const gato=/\bgat(o|a|os|as|ito|ita|itos|itas)\b/.test(t);
  const perro=/\bperr(o|a|os|as|ito|ita|itos|itas)\b|cachorr|caniche|labrador|ovejero|pitbull|salchicha|golden|husky|chihuahua|beagle|rottweiler|\bcan\b/.test(t);
  const species=(gato&&!perro)?"gato":(perro&&!gato)?"perro":"";
  let zona="Posadas",barrio="";
  for(const z of ZONA_LIST){ if(z==="Posadas"||z==="Otra localidad")continue; if(new RegExp(`\\b${sinTildes(z)}\\b`).test(t)){zona=z;break;} }
  if(zona==="Posadas"){ for(const b of BARRIO_LIST){ if(b==="Centro")continue; if(new RegExp(`\\b${sinTildes(b)}\\b`).test(t)){barrio=b;break;} } }
  const desc=(descr||"").replace(/https?:\/\/\S+/g,"").replace(/\+?\d[\d\s().-]{6,}\d/g,"").replace(/\s+/g," ").trim().slice(0,400);
  return { type, species, zona, barrio, desc };
};
function FbRapidoAdmin({ onPublicar, go }){
  const [link,setLink]=useState(""),[type,setType]=useState(""),[species,setSpecies]=useState(""),[zona,setZona]=useState("Posadas"),[barrio,setBarrio]=useState("");
  const [nombre,setNombre]=useState(""),[color,setColor]=useState(""),[desc,setDesc]=useState(""),[foto,setFoto]=useState(""),[imgUrl,setImgUrl]=useState("");
  const [busy,setBusy]=useState(false),[msg,setMsg]=useState(""),[info,setInfo]=useState(""),[ultimo,setUltimo]=useState(""),[auto,setAuto]=useState(true);
  const ok=esLinkFb(link);
  const traerFoto=async(u)=>{ const r=await fetch(`/api/img?u=${encodeURIComponent(u)}`); if(!r.ok)throw new Error(); const b=await r.blob(); return await compressImage(new File([b],"foto.jpg",{type:b.type||"image/jpeg"}),1600,0.85); };
  const subirFoto=async(e)=>{ const file=e.target.files&&e.target.files[0]; if(!file)return; setBusy(true); try{ setFoto(await compressImage(file,1600,0.85)); setMsg(""); }catch{ setMsg("No se pudo leer esa foto."); } setBusy(false); };
  const fotoDesdeLink=async()=>{ const u=imgUrl.trim(); if(!u)return; setBusy(true); try{ setFoto(await traerFoto(u)); setImgUrl(""); setMsg(""); }catch{ setMsg("No se pudo traer esa foto. Probá subiéndola desde el celular."); } setBusy(false); };
  const publicarCon=async(d)=>{
    setBusy(true); setMsg("");
    const c=(d.zona==="Posadas"&&d.barrio&&BARRIOS[d.barrio])?{lat:BARRIOS[d.barrio][0],lng:BARRIOS[d.barrio][1]}:(()=>{const z=coordDe(d.zona);return {lat:z[0],lng:z[1]};})();
    const fields={ type:d.type, petName:clean(d.nombre,40), species:d.species, sex:"", ageApprox:"", color:clean(d.color,80)||"Ver en Facebook", features:"", date:new Date().toISOString().slice(0,10), time:"", place:"", zona:d.zona, barrio:d.zona==="Posadas"?d.barrio:"", cp:zonaCP(d.zona), description:cleanText(d.desc,600), phone:"", whatsapp:"", reward:"", lat:c.lat, lng:c.lng, preciseLocation:false, photo:d.foto||null, photos:d.foto?[d.foto]:[], mascotaCodigo:"", fbUrl:d.link.trim() };
    const saved=await onPublicar(fields);
    setBusy(false);
    if(saved){ setLink("");setUltimo("");setType("");setSpecies("");setNombre("");setColor("");setDesc("");setFoto("");setBarrio("");setZona("Posadas");setInfo(""); go("detail",{post:saved}); } else setMsg("No se pudo publicar. Probá de nuevo.");
  };
  const analizar=async(u)=>{
    setBusy(true); setMsg(""); setInfo("Leyendo el posteo de Facebook…");
    const d={ link:u, type, species, zona, barrio, nombre, color, desc, foto };
    let leido=false;
    try{
      const ctl=new AbortController(); const to=setTimeout(()=>ctl.abort(),15000);
      const r=await fetch(`/api/fbinfo?u=${encodeURIComponent(u)}`,{signal:ctl.signal}); clearTimeout(to);
      const j=await r.json();
      if(j&&j.ok){
        leido=true; const g=adivinarFb(j.title,j.description);
        if(!d.type&&g.type)d.type=g.type; if(!d.species&&g.species)d.species=g.species;
        d.zona=g.zona; d.barrio=g.barrio; if(!d.desc&&g.desc)d.desc=g.desc;
        if(!d.foto&&j.image){ try{ d.foto=await traerFoto(j.image); }catch{} }
      }
    }catch{}
    setType(d.type);setSpecies(d.species);setZona(d.zona);setBarrio(d.barrio);setDesc(d.desc);setFoto(d.foto);
    if(auto&&d.type&&d.species){ setInfo("Listo, publicando…"); await publicarCon(d); return; }
    setBusy(false);
    setInfo(leido?"Leí el posteo pero no pude saber con seguridad si está perdida o encontrada, o qué animal es. Elegilo y tocá Publicar.":"No pude leer ese posteo (puede ser de un grupo privado o Facebook no lo dejó). Elegí qué es y la especie, y tocá Publicar.");
  };
  useEffect(()=>{ if(!esLinkFb(link))return; const u=link.trim(); if(u===ultimo)return; const t=setTimeout(()=>{ setUltimo(u); analizar(u); },900); return ()=>clearTimeout(t); },[link]);
  const puede=ok&&type&&species&&!busy;
  const publicar=()=>{ if(!ok){ setMsg("Pegá el enlace completo del posteo de Facebook."); return; } if(!type||!species){ setMsg("Elegí si está perdida o encontrada, y la especie."); return; } publicarCon({link,type,species,zona,barrio,nombre,color,desc,foto}); };
  return (<div className="mb-2 space-y-3">
    <div className="rounded-2xl p-3 text-[12px] flex gap-2" style={{background:C.brandSoft,color:C.ink}}><FbIcon size={16} color="#1877F2"/><span>Pegá el enlace del posteo de Facebook y la página lo lee y lo publica sola. Si el posteo es público, toma la foto y detecta si está perdida o encontrada, la especie y el barrio. Nunca publica teléfonos. Si no puede leerlo, te pide elegir lo que falta.</span></div>
    <Field label="Enlace del posteo de Facebook *"><input inputMode="url" value={link} onChange={e=>setLink(e.target.value)} className="inp" placeholder="https://www.facebook.com/…"/></Field>
    {link&&!ok&&<div className="text-[11px] font-semibold" style={{color:C.lost}}>Pegá el enlace completo del posteo.</div>}
    {info&&<div className="rounded-xl p-2.5 text-[12px] font-semibold" style={{background:"#FFF7E6",border:"1px solid #F3E1B5",color:"#7A5B14"}}>{info}</div>}
    <label className="flex items-center gap-2 text-[12px] font-semibold" style={{color:C.muted}}><input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)}/> Publicar sola apenas lea el posteo</label>
    <div className="grid grid-cols-2 gap-3">
      <Field label="¿Qué es? *"><select value={type} onChange={e=>setType(e.target.value)} className="inp"><option value="" disabled>Elegí…</option><option value="lost">Perdida</option><option value="found">Encontrada</option><option value="seen">Avistada</option></select></Field>
      <Field label="Especie *"><select value={species} onChange={e=>setSpecies(e.target.value)} className="inp"><option value="" disabled>Elegí…</option><option value="perro">🐕 Perro</option><option value="gato">🐈 Gato</option><option value="otro">🐾 Otro</option></select></Field>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <Field label="Localidad *"><select value={zona} onChange={e=>{setZona(e.target.value); if(e.target.value!=="Posadas")setBarrio("");}} className="inp">{ZONA_LIST.map(z=><option key={z}>{z}</option>)}</select></Field>
      {zona==="Posadas"?<Field label="Barrio (opcional)"><select value={barrio} onChange={e=>setBarrio(e.target.value)} className="inp"><option value="">— Elegir —</option>{BARRIO_LIST.map(b=><option key={b}>{b}</option>)}</select></Field>:<div/>}
    </div>
    <div className="grid grid-cols-2 gap-3">
      <Field label="Nombre (si lo dice)"><input value={nombre} onChange={e=>setNombre(e.target.value)} className="inp" placeholder="Ej: Rocco"/></Field>
      <Field label="Color"><input value={color} onChange={e=>setColor(e.target.value)} className="inp" placeholder="Marrón y blanco"/></Field>
    </div>
    <Field label="Descripción (opcional)"><textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={2} className="inp" placeholder="Breve, sin teléfonos"/></Field>
    <div>
      <div className="text-[12px] font-semibold mb-1" style={{color:C.muted}}>Foto (opcional, para que se vea en la lista)</div>
      {foto?<div className="flex items-center gap-3"><img src={foto} alt="Foto de la mascota" className="w-20 h-20 rounded-xl object-cover"/><button type="button" onClick={()=>setFoto("")} className="text-[12px] font-bold" style={{color:C.lost}}>Quitar</button></div>
      :<div className="space-y-2"><input type="file" accept="image/*" onChange={subirFoto} className="text-[12px]"/><div className="flex gap-2"><input value={imgUrl} onChange={e=>setImgUrl(e.target.value)} className="inp flex-1" placeholder="o enlace de la imagen de Facebook"/><button type="button" onClick={fotoDesdeLink} className="px-3 rounded-xl text-[12px] font-bold text-white" style={{background:C.brand}}>Cargar</button></div></div>}
    </div>
    {msg&&<div className="text-[12px] font-semibold" style={{color:C.lost}}>{msg}</div>}
    <button type="button" disabled={busy&&!puede} onClick={publicar} className="w-full py-3.5 rounded-2xl font-bold text-white" style={{background:puede?"#1877F2":"#9CA3AF"}}>{busy?"Trabajando…":"Publicar desde Facebook"}</button>
  </div>);
}
function Sel({ value, onChange, options }){ return <select value={value} onChange={e=>onChange(e.target.value)} className="shrink-0 px-3 py-2 rounded-xl text-xs font-semibold" style={{background:C.surface,border:`1px solid ${C.line}`,color:C.ink}}>{options.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select>; }

function BlogAdmin({ blog=[], guardarBlog, borrarBlog }){
  const [f,setF]=useState({id:null,titulo:"",texto:"",foto:null});
  const [guardando,setGuardando]=useState(false);
  const fileRef=useRef(null);
  const set=(k,v)=>setF(s=>({...s,[k]:v}));
  const limpiar=()=>setF({id:null,titulo:"",texto:"",foto:null});
  const onFoto=async(e)=>{ const file=e.target.files&&e.target.files[0]; if(!file)return; try{ const data=await compressImage(file); set("foto",data); }catch{} };
  const guardar=async()=>{ if(!f.titulo.trim()){return;} setGuardando(true); const ok=await guardarBlog(f); setGuardando(false); if(ok)limpiar(); };
  const editar=(e)=>{ setF({id:e.id,titulo:e.titulo,texto:e.texto||"",foto:e.foto||null}); if(typeof window!=="undefined")window.scrollTo(0,0); };
  return (<div className="mb-2">
    <div className="rounded-2xl p-3.5 mb-3" style={{background:C.surface,border:`1px solid ${C.line}`}}>
      <div className="font-extrabold text-sm mb-3">{f.id?"Editar entrada":"Nueva entrada del blog"}</div>
      <button onClick={()=>fileRef.current&&fileRef.current.click()} className="w-full rounded-xl overflow-hidden mb-3 flex items-center justify-center" style={{background:C.bg,border:`1.5px dashed ${C.line}`,height:f.foto?160:80}}>
        {f.foto? <img src={f.foto} alt="" className="w-full h-full object-contain"/> : <div className="text-center text-[12px]" style={{color:C.muted}}><Camera size={20} className="mx-auto mb-1"/>Foto (opcional)</div>}
      </button>
      <input ref={fileRef} type="file" accept="image/*" onChange={onFoto} className="hidden"/>
      <input value={f.titulo} onChange={e=>set("titulo",e.target.value)} className="inp mb-2" placeholder="Título (ej: Toby volvió a casa 🎉)"/>
      <textarea value={f.texto} onChange={e=>set("texto",e.target.value)} rows={10} className="inp" placeholder="Escribí la historia o la novedad acá… (dejá una línea en blanco entre párrafos)"/>
      <div className="flex gap-2 mt-3">
        <button onClick={guardar} disabled={guardando||!f.titulo.trim()} className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1" style={{background:f.titulo.trim()?C.brand:C.line}}>{guardando&&<Loader2 size={14} className="animate-spin"/>}{f.id?"Guardar cambios":"Publicar entrada"}</button>
        {f.id&&<button onClick={limpiar} className="py-2.5 px-3 rounded-xl text-xs font-bold" style={{background:C.bg,border:`1px solid ${C.line}`}}>Cancelar</button>}
      </div>
    </div>
    <div className="space-y-2.5">
      {blog.length===0?<Empty text="Todavía no publicaste entradas. Creá la primera arriba."/>:blog.map(e=>(
        <div key={e.id} className="rounded-2xl p-3 flex items-center gap-3" style={{background:C.surface,border:`1px solid ${C.line}`}}>
          {e.foto? <img src={e.foto} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0"/> : <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{background:C.brandSoft}}>📝</div>}
          <div className="flex-1 min-w-0"><div className="font-bold text-sm truncate">{e.titulo}</div><div className="text-[11px]" style={{color:C.muted}}>{e.texto?e.texto.slice(0,50):""}{e.texto&&e.texto.length>50?"…":""}</div></div>
          <button onClick={()=>editar(e)} className="py-2 px-2.5 rounded-xl text-xs font-bold" style={{background:C.brandSoft,color:C.brandDeep}}><Pencil size={13}/></button>
          <button onClick={()=>borrarBlog(e.id)} className="py-2 px-2.5 rounded-xl text-xs font-bold" style={{background:"#FBE7E7",color:C.lost}}><Trash2 size={13}/></button>
        </div>
      ))}
    </div>
  </div>);
}

function LugaresAdmin({ lugares=[], guardarLugar, borrarLugar }){
  const vacio={ id:null, kind:"veterinaria", name:"", barrio:"", address:"", phone:"", whatsapp:"", hours:"", emerg:false };
  const [f,setF]=useState(vacio);const [editando,setEditando]=useState(false);const [busy,setBusy]=useState(false);
  const set=(k,v)=>setF(s=>({...s,[k]:v}));
  const KIND=[["veterinaria","Veterinaria"],["refugio","Refugio"],["negocio","Negocio"]];
  const editar=(l)=>{ setF({id:l.id,kind:l.kind,name:l.name,barrio:l.barrio||"",address:l.address||"",phone:l.phone||"",whatsapp:l.whatsapp||"",hours:l.hours||"",emerg:!!l.emerg}); setEditando(true); window.scrollTo(0,0); };
  const cancelar=()=>{ setF(vacio); setEditando(false); };
  const guardar=async()=>{ if(!f.name){return;} setBusy(true); const r=await guardarLugar(f); setBusy(false); if(r)cancelar(); };
  return (
    <div className="mb-2">
      <div className="rounded-2xl p-4 mb-3" style={{background:C.surface,border:`1px solid ${C.line}`}}>
        <div className="font-extrabold text-sm mb-3 flex items-center gap-1.5">{editando?<><Pencil size={15} color={C.brand}/> Editar lugar</>:<><Plus size={15} color={C.brand}/> Agregar lugar</>}</div>
        <div className="space-y-3">
          <Field label="Tipo"><select value={f.kind} onChange={e=>set("kind",e.target.value)} className="inp">{KIND.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></Field>
          <Field label="Nombre *"><input value={f.name} onChange={e=>set("name",e.target.value)} className="inp" placeholder="Ej: Veterinaria San Roque"/></Field>
          <div className="grid grid-cols-2 gap-3"><Field label="Teléfono"><input inputMode="numeric" value={f.phone} onChange={e=>set("phone",e.target.value)} className="inp" placeholder="3764..."/></Field><Field label="WhatsApp"><input inputMode="numeric" value={f.whatsapp} onChange={e=>set("whatsapp",e.target.value)} className="inp" placeholder="igual al teléfono"/></Field></div>
          <Field label="Dirección"><input value={f.address} onChange={e=>set("address",e.target.value)} className="inp" placeholder="Calle y número"/></Field>
          <div className="grid grid-cols-2 gap-3"><Field label="Barrio"><select value={f.barrio} onChange={e=>set("barrio",e.target.value)} className="inp"><option value="">—</option>{BARRIO_LIST.map(b=><option key={b}>{b}</option>)}</select></Field><Field label="Horario"><input value={f.hours} onChange={e=>set("hours",e.target.value)} className="inp" placeholder="Lun a Sáb 8–20"/></Field></div>
          <label className="flex items-center gap-2 text-sm font-semibold" style={{color:C.ink}}><input type="checkbox" checked={f.emerg} onChange={e=>set("emerg",e.target.checked)}/> Atiende urgencias 24h</label>
        </div>
        <div className="flex gap-2 mt-4"><button onClick={guardar} disabled={busy||!f.name} className="flex-1 py-3 rounded-2xl font-bold text-white flex items-center justify-center gap-2" style={{background:f.name?C.brand:C.line}}>{busy&&<Loader2 size={16} className="animate-spin"/>}{editando?"Guardar cambios":"Agregar"}</button>{editando&&<button onClick={cancelar} className="px-4 py-3 rounded-2xl font-bold" style={{background:C.surface,border:`1px solid ${C.line}`}}>Cancelar</button>}</div>
      </div>
      <div className="text-[12px] font-semibold mb-2" style={{color:C.muted}}>{lugares.length} lugar{lugares.length!==1?"es":""} cargado{lugares.length!==1?"s":""}</div>
      <div className="space-y-2">{lugares.map(l=>(<div key={l.id} className="rounded-2xl p-3 flex items-center gap-3" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="flex-1 min-w-0"><div className="font-bold text-sm truncate">{l.name} {l.emerg&&<span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full text-white" style={{background:C.lost}}>24h</span>}</div><div className="text-[11px]" style={{color:C.muted}}>{l.kind}{l.barrio?" · "+l.barrio:""}{l.phone?" · "+l.phone:""}</div></div><button onClick={()=>editar(l)} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{background:C.brandSoft}}><Pencil size={14} color={C.brand}/></button><button onClick={()=>borrarLugar(l.id)} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{background:"#FBE7E7"}}><Trash2 size={14} color={C.lost}/></button></div>))}</div>
    </div>
  );
}
function VisitasPanel({ conn, posts=[] }){
  const [rows,setRows]=useState(null); const [err,setErr]=useState(""); const [per,setPer]=useState(7);
  useEffect(()=>{ (async()=>{ if(conn!=="cloud"){ setRows([]); return; } try{ const c=await getClient(); const desde=new Date(Date.now()-30*864e5).toISOString(); const {data,error}=await c.from("eventos").select("tipo,post_id,barrio,created_at").gte("created_at",desde).order("created_at",{ascending:false}).limit(10000); if(error)throw error; setRows(data||[]); }catch(e){ setErr("Todavía no hay datos de visitas (o falta crear la tabla en Supabase)."); setRows([]); } })(); },[conn]);
  if(rows===null) return <div className="py-10 flex justify-center"><Loader2 className="animate-spin" color={C.brand}/></div>;
  const hoy=new Date(); hoy.setHours(0,0,0,0);
  const desde=per===1?hoy.getTime():Date.now()-per*864e5;
  const r=rows.filter(x=>new Date(x.created_at).getTime()>=desde);
  const cnt=(t)=>r.filter(x=>x.tipo===t).length;
  const dias=[...Array(14)].map((_,k)=>{ const d=new Date(hoy.getTime()-(13-k)*864e5); const n=rows.filter(x=>x.tipo==="visita"&&new Date(x.created_at).toDateString()===d.toDateString()).length; return { b:d.toLocaleDateString("es-AR",{weekday:"short",day:"numeric"}), n }; });
  const maxD=Math.max(1,...dias.map(x=>x.n));
  const vistas={}; r.filter(x=>x.tipo==="ver_publicacion"&&x.post_id).forEach(x=>{ vistas[x.post_id]=(vistas[x.post_id]||0)+1; });
  const top=Object.entries(vistas).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([id,n])=>{ const p=posts.find(q=>String(q.id)===id); return { b:p?(p.petName||`${p.species||"mascota"} ${p.color||""}`.trim()):`#${id}`, n, p }; });
  const maxT=Math.max(1,...top.map(x=>x.n));
  const contactos=r.filter(x=>x.tipo==="contacto_whatsapp"||x.tipo==="contacto_facebook").slice(0,15).map(x=>({ ...x, p:x.post_id?posts.find(q=>String(q.id)===String(x.post_id)):null }));
  const barrios={}; r.filter(x=>x.barrio).forEach(x=>{ barrios[x.barrio]=(barrios[x.barrio]||0)+1; });
  const topB=Object.entries(barrios).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([b,n])=>({b,n})); const maxBB=Math.max(1,...topB.map(x=>x.n));
  return (<div className="space-y-3 mb-2">
    <div className="flex gap-2">{[[1,"Hoy"],[7,"7 días"],[30,"30 días"]].map(([d,l])=><button key={d} onClick={()=>setPer(d)} className="flex-1 py-2 rounded-xl text-xs font-bold" style={{background:per===d?C.brand:C.surface,color:per===d?"#fff":C.muted,border:`1px solid ${per===d?C.brand:C.line}`}}>{l}</button>)}</div>
    {err&&<div className="rounded-2xl p-3 text-[12px]" style={{background:"#FFF7E6",border:"1px solid #F3E1B5",color:"#7A5B14"}}>{err}</div>}
    <div className="grid grid-cols-2 gap-2.5">{Object.entries(EVENTOS).map(([k,l])=><Kpi key={k} n={cnt(k)} l={l} c={k==="visita"?C.brand:k.startsWith("contacto")?C.found:C.ink}/>)}</div>
    {contactos.length>0&&<div className="rounded-2xl p-4" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="font-bold text-sm">Contactos recientes</div><div className="text-[11px] mb-3" style={{color:C.muted}}>De qué mascota fue cada contacto. No se guarda quién escribió.</div><div className="space-y-2">{contactos.map((x,i)=>{ const wa=x.tipo==="contacto_whatsapp"; const cuando=new Date(x.created_at).toLocaleString("es-AR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}); const fila=(<div className="flex items-center gap-2.5 rounded-xl p-2.5" style={{background:C.bg}}><span className="text-[10px] font-extrabold px-2 py-1 rounded-full text-white shrink-0" style={{background:wa?C.found:"#1877F2"}}>{wa?"WhatsApp":"Facebook"}</span><div className="flex-1 min-w-0"><div className="text-[13px] font-bold truncate">{x.p?`${tituloPost(x.p)}${x.p.legajo?` · #${x.p.legajo}`:""}`:"Publicación que ya no está"}</div><div className="text-[11px]" style={{color:C.muted}}>{cuando}{x.barrio?` · ${x.barrio}`:""}</div></div></div>); return x.p?<a key={i} href={linkPost(x.p)} className="block">{fila}</a>:<div key={i}>{fila}</div>; })}</div></div>}
    <div className="rounded-2xl p-4" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="font-bold text-sm mb-3">Visitas por día (últimas 2 semanas)</div><Bars data={dias} max={maxD} color={C.brand}/></div>
    {top.length>0&&<div className="rounded-2xl p-4" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="font-bold text-sm mb-3">Publicaciones más vistas</div><Bars data={top} max={maxT} color={C.lost}/></div>}
    {topB.length>0&&<div className="rounded-2xl p-4" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="font-bold text-sm mb-3">Barrios con más movimiento</div><Bars data={topB} max={maxBB} color={C.found}/></div>}
    <p className="text-[11px]" style={{color:C.muted}}>Se cuenta una visita por persona cada vez que abre la página. Tus propias visitas como administradora no se cuentan. Los datos se guardan sin nombres ni teléfonos.</p>
  </div>);
}
function Bars({ data, max, color }){ return <div className="space-y-2">{data.map(x=><div key={x.b} className="flex items-center gap-2"><div className="w-24 text-[11px] truncate" style={{color:C.muted}}>{x.b}</div><div className="flex-1 h-3 rounded-full overflow-hidden" style={{background:C.bg}}><div style={{width:`${x.n/max*100}%`,background:color,height:"100%"}}/></div><div className="w-5 text-right text-[11px] font-bold">{x.n}</div></div>)}</div>; }
function Kpi({ n, l, c }){ return <div className="rounded-2xl p-3.5" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="text-2xl font-extrabold" style={{color:c}}>{n}</div><div className="text-[11px] font-semibold" style={{color:C.muted}}>{l}</div></div>; }
function MiniaturasPanel({ posts }){
  const [run,setRun]=useState(false); const [msg,setMsg]=useState("");
  const lista=posts.filter(p=>typeof p.photo==="string"&&/\/storage\/v1\/object\/public\/fotos\/pub\/[^?#]+\.jpg$/i.test(p.photo)&&!/_t\.jpg$/i.test(p.photo));
  const generar=async()=>{ if(run)return; setRun(true); let ok=0,mal=0;
    try{ const c=await getClient(); for(let i=0;i<lista.length;i++){ setMsg(`Generando ${i+1} de ${lista.length}…`); try{ const b=await(await fetch(lista[i].photo)).blob(); const n=lista[i].photo.split("/storage/v1/object/public/fotos/")[1]; if(await subirMiniatura(c,b,n))ok++; else mal++; }catch{ mal++; } } }catch{ setMsg("No se pudo conectar."); setRun(false); return; }
    setMsg(`Listo: ${ok} miniaturas, ${mal} con error.`); setRun(false); };
  return (<div className="rounded-2xl p-3.5 mb-3" style={{background:C.surface,border:`1px solid ${C.line}`}}>
    <div className="font-extrabold text-sm">Miniaturas de fotos</div>
    <p className="text-[11px] mt-1" style={{color:C.muted}}>Hacen que la portada cargue mucho más rápido. Las fotos nuevas las generan solas; acá podés crear las de las publicaciones anteriores.</p>
    <button onClick={generar} disabled={run} className="mt-2 w-full py-2.5 rounded-xl text-sm font-bold text-white" style={{background:run?C.muted:C.brand}}>{run?"Trabajando…":"Generar miniaturas"}</button>
    {msg&&<div className="text-[11px] mt-2 font-semibold" style={{color:C.ink}}>{msg}</div>}
  </div>);
}
function HuellasPanel({ posts, guardarHuella, listas=true }){
  const [run,setRun]=useState(false); const [msg,setMsg]=useState("");
  const conFoto=posts.filter(p=>typeof p.photo==="string"&&p.photo.startsWith("http"));
  const pend=conFoto.filter(p=>!huellaEsV2(p.huella)&&p.status!=="reunited"); const con=conFoto.filter(p=>huellaEsV2(p.huella));
  const pares=useMemo(()=>{ const out=[]; for(const a of con.filter(x=>x.type==="lost")){ for(const m of MatchEngine.rank(a,con)){ out.push({a,b:m.post,score:m.score,vs:m.visualScore}); } } return out.sort((x,y)=>y.score-x.score).slice(0,8); },[con.length]);
  const auto=useRef(false);
  const calcular=async()=>{ if(run)return; setRun(true); let ok=0,mal=0; try{ await cargarEmbedder(); }catch{ setMsg("No se pudo cargar el modelo de Google. Revisá la conexión y probá de nuevo."); setRun(false); return; }
    for(let i=0;i<pend.length;i++){ setMsg(`Calculando ${i+1} de ${pend.length}…`); try{ const h=await calcularHuella(pend[i].photo); const g=await guardarHuella(pend[i].id,h); if(g)ok++; else mal++; }catch{ mal++; } }
    setMsg(mal?`Listo: ${ok} calculadas, ${mal} con error. ${ok===0?"Puede faltar crear la columna huella en Supabase.":""}`:`Listo: ${ok} calculadas.`); setRun(false); };
  useEffect(()=>{ if(!listas||auto.current||run||!pend.length)return; auto.current=true; calcular(); },[pend.length,listas]);
  return (
    <div className="rounded-2xl p-3.5 mb-3" style={{background:C.surface,border:`1px solid ${C.line}`}}>
      <div className="flex items-center gap-2 font-extrabold text-sm"><Sparkles size={16} color={C.reunited}/> Comparar mascotas por foto <Tag t="IA GRATIS"/></div>
      <p className="text-[11px] mt-1" style={{color:C.muted}}>Con fotos analizadas: {con.length} · pendientes: {pend.length}. Usa los modelos gratuitos de Google (MediaPipe) en tu navegador: recorta al animal y compara su foto.</p>
      {pend.length>0&&<button onClick={calcular} disabled={run} className="mt-2 w-full py-2.5 rounded-xl text-sm font-bold text-white" style={{background:run?C.muted:C.brand}}>{run?"Trabajando…":`Analizar ${pend.length} foto${pend.length===1?"":"s"}`}</button>}
      {msg&&<div className="text-[11px] mt-2 font-semibold" style={{color:C.ink}}>{msg}</div>}
      {pares.length>0&&<div className="mt-3"><div className="text-[11px] font-bold mb-1" style={{color:C.muted}}>Posibles coincidencias perdida ↔ encontrada/avistada (foto + zona + tiempo)</div>{pares.map((x,i)=>(<div key={i} className="text-[12px] flex justify-between py-0.5"><span>#{x.a.legajo} {x.a.petName||x.a.species} ↔ #{x.b.legajo} {x.b.petName||x.b.species}</span><b>{x.score}%</b></div>))}</div>}
    </div>
  );
}
function AuditPanel({ conn }){
  const green=["Publicar (perdida/encontrada/vista) con foto","Buscador sin tildes y filtros","Mapa con publicaciones reales, agrupadas y en zona aproximada","Coincidencias por características, distancia y tiempo","WhatsApp al dueño con el anuncio y su enlace","Compartir con enlace directo y vista previa con foto","Botón atrás dentro de la página","Multiusuario en la nube (Supabase + Netlify)","Moderación, reportes y ocultado automático con 3 reportes","Revisión automática de fotos: sin animal o repetida queda en revisión (gratis)","Registro de mascotas con QR y avisos al dueño (campanita)","Blog con notas y enlaces directos","Todo sin costo ($0)"];
  const yellow=["Notificaciones en el celular con la página cerrada: se puede sumar gratis, requiere configuración","Avisos al dueño: se ven al abrir la página"];
  const red=["Comparar fotos entre sí para encontrar coincidencias: requiere servicio pago, no activar","Cobro a negocios: no implementar"];
  const Block=({t,items,c})=><div className="rounded-2xl p-3.5 mb-2.5" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="font-extrabold text-sm mb-2" style={{color:c}}>{t}</div><ul className="space-y-1">{items.map(i=><li key={i} className="text-[12px] flex gap-1.5"><span style={{color:c}}>•</span> {i}</li>)}</ul></div>;
  return (<div className="mb-2"><div className="rounded-2xl p-3 mb-2.5 text-[12px] flex items-center gap-2" style={{background:conn==="cloud"?C.brandSoft:"#FFF7E6",border:`1px solid ${conn==="cloud"?C.brand:"#F3E1B5"}`}}>{conn==="cloud"?<Cloud size={16} color={C.brand}/>:<CloudOff size={16} color={C.seen}/>}<b style={{color:conn==="cloud"?C.brandDeep:"#7A5B14"}}>Modo actual: {conn==="cloud"?"NUBE (multiusuario)":"LOCAL (este dispositivo)"}</b></div><Block t="🟢 Funcional" items={green} c={C.found}/><Block t="🟡 Parcial" items={yellow} c={C.seen}/><Block t="🔴 Requiere pago / no activar" items={red} c={C.lost}/></div>);
}

/* ------------------------ Asistente de ayuda (sin costo) ------------------------
   Un "chat" con opciones: guía a la persona según lo que le pasó y la lleva a la acción. */
const AYUDA=[
  { k:"perdi", t:"🐾 Perdí mi mascota", intro:"Lo sentimos mucho. Actuar rápido ayuda un montón. Hacé esto:",
    pasos:["Publicala ahora con una foto clara y el barrio donde se perdió.","Compartí el anuncio por WhatsApp y en los grupos de tu barrio.","Recorré la zona, preguntá a vecinos y avisá a veterinarias cercanas."],
    acciones:[["Publicar mascota perdida","new:lost"],["Ver la guía de las primeras 24 horas","nota:24horas"]] },
  { k:"encontre", t:"🏠 Encontré una mascota", intro:"¡Gracias por ayudar! Así la podés devolver a su familia:",
    pasos:["Fijate si tiene chapita o código QR. Si tiene QR, escanealo con la cámara del celular: su familia recibe tu aviso.","Ofrecele agua y, si podés, tenela en un lugar seguro.","Publicala como encontrada con foto y barrio para que la familia la vea en el mapa."],
    acciones:[["Publicar mascota encontrada","new:found"],["Qué hacer si encontraste un perro","nota:encontre"]] },
  { k:"vi", t:"👀 Vi una mascota suelta", intro:"Tu dato puede ser justo lo que alguien necesita:",
    pasos:["Si podés, sacale una foto sin acercarte si está asustada.","Publicala como vista, marcando dónde la viste.","Revisá el mapa: quizás su familia ya la está buscando."],
    acciones:[["Publicar que la vi","new:seen"],["Ver el mapa","go:map"]] },
  { k:"qr", t:"🔖 ¿Cómo funciona el QR?", intro:"Registrás a tu mascota gratis y te damos un código QR para su collar o chapita.",
    pasos:["Si se pierde, quien la encuentre escanea el código con la cámara del celular.","Ve la ficha de tu mascota y te deja un aviso con su WhatsApp y dónde la vio.","Vos lo ves en la campanita, sin que tu teléfono quede a la vista."],
    acciones:[["Registrar mi mascota","go:registrar_mascota"],["Leer más sobre la chapita QR","nota:qr"]] },
  { k:"dni", t:"🪪 ¿Cómo funciona el DNI de mi mascota?", intro:"Es una tarjeta con la foto, los datos y el QR de tu mascota, para guardar o imprimir. Es gratis.",
    pasos:["Ingresá con tu cuenta y registrá a tu mascota (si todavía no lo hiciste).","Tocá \"¡Descargá el DNI de tu mascota!\", completá raza, fecha de nacimiento y residencia, y mirá la vista previa.","Descargalo o imprimilo en tamaño tarjeta. El número de DNI es el legajo del registro y el QR abre su ficha: si se pierde, quien lo escanee te avisa."],
    acciones:[["Crear el DNI de mi mascota","go:dni_mascota"],["Registrar mi mascota","go:registrar_mascota"]] },
  { k:"plata", t:"⚠️ Me piden plata", intro:"Cuidado: es una estafa común con mascotas perdidas.",
    pasos:["No pagues nada antes de ver a tu mascota. Pedí una foto o un video actual, con algo que pruebe que es de hoy.","Si se encuentran, que sea en un lugar público y acompañado/a.","Reportá la publicación desde el botón de reporte del anuncio. Si hay amenazas o extorsión, hacé la denuncia policial."],
    acciones:[] },
  { k:"guia", t:"📖 Ver cómo funciona la página", intro:"Te mostramos en pocas imágenes cómo usarla.", pasos:[], acciones:[["Ver la guía","go:guia"]] },
  { k:"otra", t:"💬 Otra consulta", intro:"Escribinos y te respondemos a la brevedad.", pasos:[], acciones:[["Escribir un mensaje","go:contacto"]] },
];
function AyudaBot({ go, abrirNota, abrirGuia=()=>{} }){
  const [open,setOpen]=useState(false); const [sel,setSel]=useState(null);
  const css=<style>{`.mp-ayuda{right:max(16px,calc(50vw - 224px))}@media (min-width:768px){.mp-ayuda{right:calc(50vw - 324px)}}`}</style>;
  const hacer=(a)=>{ const [tipo,val]=a.split(":"); setOpen(false); setSel(null);
    if(tipo==="new")go("new",{type:val,edit:null}); else if(tipo==="nota")abrirNota(val); else if(val==="guia")abrirGuia(); else go(val); };
  const burbuja=(txt,yo)=>(<div className={`max-w-[85%] rounded-2xl px-3 py-2 text-[13px] leading-snug ${yo?"self-end":"self-start"}`} style={{background:yo?C.brand:C.bg,color:yo?"#fff":C.ink}}>{txt}</div>);
  return (<>
    {css}
    {!open && <button onClick={()=>setOpen(true)} aria-label="Ayuda" className="mp-ayuda fixed z-[650] bottom-24 rounded-full shadow-lg flex items-center gap-1.5 pl-3 pr-3.5 py-2.5 text-white text-[13px] font-bold" style={{background:C.brandDeep}}><HelpCircle size={18}/> Ayuda</button>}
    {open && <div className="fixed inset-0 z-[900] flex items-end justify-center" style={{background:"rgba(0,0,0,.35)"}} onClick={()=>{setOpen(false);setSel(null);}}>
      <div onClick={e=>e.stopPropagation()} className="w-full max-w-[480px] md:max-w-[680px] rounded-t-3xl p-4 pb-6 flex flex-col" style={{background:C.surface,maxHeight:"80vh"}}>
        <div className="flex items-center justify-between mb-3"><div className="font-extrabold text-[15px] flex items-center gap-2" style={{color:C.brandDeep}}><HelpCircle size={18}/> Asistente de ayuda</div><button onClick={()=>{setOpen(false);setSel(null);}} aria-label="Cerrar" className="w-8 h-8 rounded-full flex items-center justify-center" style={{background:C.bg}}><X size={16}/></button></div>
        <div className="flex flex-col gap-2 overflow-y-auto">
          {burbuja("¡Hola! 👋 Soy el asistente de Mascotas Perdidas Misiones. ¿Qué te pasó?",false)}
          {!sel && <div className="flex flex-col gap-2 mt-1">{AYUDA.map(o=><button key={o.k} onClick={()=>setSel(o)} className="text-left rounded-2xl px-3.5 py-2.5 text-[13px] font-semibold" style={{border:`1.5px solid ${C.brand}`,color:C.brandDeep}}>{o.t}</button>)}</div>}
          {sel && <>
            {burbuja(sel.t.replace(/^\S+\s/,""),true)}
            {burbuja(sel.intro,false)}
            {sel.pasos.map((p,i)=><div key={i}>{burbuja(`${i+1}. ${p}`,false)}</div>)}
            <div className="flex flex-col gap-2 mt-1">{sel.acciones.map(([txt,a])=><button key={a} onClick={()=>hacer(a)} className="rounded-2xl px-3.5 py-2.5 text-[13px] font-bold text-white" style={{background:C.brand}}>{txt}</button>)}
              <button onClick={()=>setSel(null)} className="rounded-2xl px-3.5 py-2 text-[12px] font-semibold" style={{color:C.muted}}>← Volver a las opciones</button></div>
          </>}
        </div>
      </div>
    </div>}
  </>);
}

/* ------------------------ Guía "Cómo funciona" (presentación) ------------------------ */
const GUIA=["01-portada","02-que-es","03-perdi","04-encontre","05-prevenir","06-dni","07-estafas","08-ayudar","09-cierre"].map(n=>`/guia/${n}.jpg`);
function GuiaView({ onClose }){
  const [i,setI]=useState(0); const [x0,setX0]=useState(null);
  const ir=(d)=>setI(v=>Math.max(0,Math.min(GUIA.length-1,v+d)));
  useEffect(()=>{ const k=(e)=>{ if(e.key==="ArrowRight")ir(1); if(e.key==="ArrowLeft")ir(-1); if(e.key==="Escape")onClose(); }; window.addEventListener("keydown",k); return ()=>window.removeEventListener("keydown",k); },[]);
  return (<div className="fixed inset-0 z-[950] flex flex-col items-center justify-center p-3" style={{background:"rgba(10,25,22,.92)"}} onClick={onClose}>
    <div onClick={e=>e.stopPropagation()} className="w-full max-w-[900px]">
      <div className="flex items-center justify-between mb-2 text-white"><div className="font-extrabold text-[15px] flex items-center gap-2"><PawPrint size={18}/> Cómo funciona</div><button onClick={onClose} aria-label="Cerrar" className="w-9 h-9 rounded-full flex items-center justify-center" style={{background:"rgba(255,255,255,.15)"}}><X size={18} color="#fff"/></button></div>
      <div className="relative rounded-2xl overflow-hidden" style={{aspectRatio:"16/9",background:"#12302B"}} onTouchStart={e=>setX0(e.touches[0].clientX)} onTouchEnd={e=>{ if(x0==null)return; const dx=e.changedTouches[0].clientX-x0; if(Math.abs(dx)>40)ir(dx<0?1:-1); setX0(null); }}>
        <img src={GUIA[i]} alt={`Diapositiva ${i+1} de ${GUIA.length} de la guía Cómo funciona`} className="w-full h-full object-contain"/>
        {i>0&&<button onClick={()=>ir(-1)} aria-label="Anterior" className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center" style={{background:"rgba(0,0,0,.45)"}}><ChevronLeft size={22} color="#fff"/></button>}
        {i<GUIA.length-1&&<button onClick={()=>ir(1)} aria-label="Siguiente" className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center" style={{background:"rgba(0,0,0,.45)"}}><ChevronRight size={22} color="#fff"/></button>}
      </div>
      <div className="flex items-center justify-center gap-1.5 mt-3">{GUIA.map((_,k)=><button key={k} onClick={()=>setI(k)} aria-label={`Ir a la diapositiva ${k+1}`} className="rounded-full" style={{width:k===i?22:8,height:8,background:k===i?"#9FD8C6":"rgba(255,255,255,.35)"}}/>)}</div>
      {i===GUIA.length-1&&<button onClick={onClose} className="mt-3 w-full py-3 rounded-2xl font-bold text-white" style={{background:C.brand}}>¡Entendido, empezar!</button>}
    </div>
  </div>);
}

/* ------------------------------ Bottom nav ------------------------------- */
function BottomNav({ view, go }){
  const items=[["home",Home,"Inicio"],["map",MapPin,"Mapa"],["__new",null,""],["search",Search,"Buscar"],["profile",User,"Perfil"]];
  return (<div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] md:max-w-[680px] z-[600] px-4 pb-3 pt-2" style={{background:"linear-gradient(to top, "+C.bg+" 70%, transparent)"}}><div className="rounded-2xl flex items-center justify-between px-2 py-1.5 shadow-lg" style={{background:C.surface,border:`1px solid ${C.line}`}}>{items.map(([k,Ico,l])=>k==="__new"?(<button key={k} onClick={()=>go("new",{type:"lost",edit:null})} className="w-12 h-12 rounded-2xl flex items-center justify-center -mt-6 shadow-lg" style={{background:C.brand}}><Plus size={24} color="#fff"/></button>):(<button key={k} onClick={()=>go(k)} className="flex-1 flex flex-col items-center gap-0.5 py-1.5"><Ico size={20} color={view===k?C.brand:C.muted}/><span className="text-[10px] font-semibold" style={{color:view===k?C.brand:C.muted}}>{l}</span></button>))}</div></div>);
}

/* ------------------------------- Helpers UI ------------------------------ */
function Title({ back, title, tag }){ return <div className="flex items-center gap-3 mt-4 mb-3">{back&&<button onClick={back} className="w-9 h-9 rounded-xl flex items-center justify-center" style={{background:C.surface,border:`1px solid ${C.line}`}}><ChevronLeft size={19}/></button>}<h2 className="text-lg font-extrabold flex-1">{title}</h2>{tag&&<Tag t={tag}/>}</div>; }
function Tag({ t }){ return null; const m={FUNCIONAL:C.found,PARCIAL:C.seen,PENDIENTE:C.muted,DEMO:C.brand}; return <span className="text-[9px] font-extrabold px-2 py-1 rounded-full" style={{background:(m[t]||C.muted)+"22",color:m[t]||C.muted}}>{t}</span>; }
function Empty({ text }){ return <div className="rounded-2xl p-8 text-center text-sm" style={{background:C.surface,border:`1px dashed ${C.line}`,color:C.muted}}><PawPrint className="mx-auto mb-2 opacity-40"/> {text}</div>; }


/* ===================== PUBLICAR EN REDES (con OK de Lili) ===================== */
// Reglas fijas: solo la PÁGINA y @macotasperdidasmisiones (nunca grupos), sin teléfonos, sin promoción paga.
const textosRedes=(p)=>{
  const t=TYPE[p.type]||{ico:"🐾",label:"Mascota"}; const nombre=p.petName||p.species||"mascota"; const ub=ubicTxt(p); const link=linkPost(p); const frase=fraseCompartir(p);
  const fb=`${t.ico} ${t.label.toUpperCase()}: ${nombre} en ${ub}.\n${frase} 🐾\n\nMás datos y cómo comunicarte: ${link}`;
  const ig=`${t.ico} ${t.label.toUpperCase()}: ${nombre} en ${ub}.\n${frase} 🐾\n\nFicha completa y contacto: ${SITE_HOST}/?post=${p.id}\n\n#MascotasPerdidas #Posadas #Misiones`;
  return { fb, ig };
};
const ColaStore={
  async list(){ if(CLOUD){ const c=await getClient(); const {data,error}=await c.from("cola_redes").select("*").order("created_at",{ascending:false}).limit(60); if(error)throw error; return data||[]; } return await Local.get("mp:cola:v1",[]); },
  async update(id,cambios){ if(CLOUD){ const c=await getClient(); const {error}=await c.from("cola_redes").update({...cambios,updated_at:new Date().toISOString()}).eq("id",id); if(error)throw error; return; } const l=await Local.get("mp:cola:v1",[]); await Local.set("mp:cola:v1",l.map(x=>x.id===id?{...x,...cambios}:x)); },
};
// Anota la publicación como "pendiente de aprobar" y le avisa a Lili. Si algo falla, no molesta a quien publica.
async function anotarEnCola(post){
  try{
    if(!post||!post.id||post.demo)return;
    const tx=textosRedes(post);
    if(CLOUD){
      const c=await getClient(); const {error}=await c.from("cola_redes").insert({ post_id:String(post.id), estado:"pendiente", texto_fb:tx.fb, texto_ig:tx.ig });
      if(error)return; // ya estaba anotada, o la tabla todavía no existe
      fetch("/api/avisar-redes",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({post_id:String(post.id)})}).catch(()=>{});
    } else {
      const l=await Local.get("mp:cola:v1",[]); if(l.some(x=>x.post_id===String(post.id)))return;
      await Local.set("mp:cola:v1",[{id:"loc-"+Date.now()+"-"+post.id,post_id:String(post.id),estado:"pendiente",texto_fb:tx.fb,texto_ig:tx.ig,created_at:new Date().toISOString()},...l]);
    }
  }catch{}
}
function AficheVista({ post }){
  const [src,setSrc]=useState(null);
  useEffect(()=>{ let vivo=true; (async()=>{ try{ const cv=await generarAfiche({...post,whatsapp:"",phone:""}); if(vivo)setSrc(cv.toDataURL("image/jpeg",0.8)); }catch{} })(); return ()=>{ vivo=false; }; },[post&&post.id]);
  return src?<img src={src} alt="Afiche" className="w-full rounded-xl" style={{border:`1px solid ${C.line}`}}/>:<div className="w-full rounded-xl flex items-center justify-center text-xs" style={{aspectRatio:"4/5",background:C.surface,color:C.muted}}>Armando el afiche…</div>;
}
function RedesAdmin({ cola, posts, recargar }){
  const [txt,setTxt]=useState({}); const [ocupado,setOcupado]=useState(null); const [msg,setMsg]=useState("");
  const pend=cola.filter(x=>x.estado==="pendiente"); const hist=cola.filter(x=>x.estado!=="pendiente").slice(0,8);
  const postDe=(x)=>posts.find(p=>String(p.id)===String(x.post_id));
  const val=(x,k)=>(txt[x.id]&&txt[x.id][k]!==undefined)?txt[x.id][k]:(k==="fb"?x.texto_fb:x.texto_ig)||"";
  const edit=(x,k,v)=>setTxt(t=>({...t,[x.id]:{...(t[x.id]||{}),[k]:v}}));
  const descartar=async(x)=>{ setOcupado(x.id); try{ await ColaStore.update(x.id,{estado:"descartada",detalle:"Descartada por Lili"}); setMsg("Descartada. No se publicó nada."); }catch{ setMsg("No se pudo descartar."); } setOcupado(null); recargar(); };
  const aprobar=async(x)=>{
    const post=postDe(x); if(!post){ setMsg("No encuentro la publicación."); return; }
    setOcupado(x.id); setMsg("");
    try{
      const tFb=val(x,"fb"), tIg=val(x,"ig"); let aficheUrl=null;
      if(CLOUD){
        const c=await getClient(); const cv=await generarAfiche({...post,whatsapp:"",phone:""});
        const blob=await new Promise(r=>cv.toBlob(r,"image/jpeg",0.9));
        const nombre=`afiches/${post.id}-${Date.now()}.jpg`; const up=await c.storage.from("fotos").upload(nombre,blob,{contentType:"image/jpeg",upsert:true}); if(up.error)throw up.error;
        aficheUrl=c.storage.from("fotos").getPublicUrl(nombre).data.publicUrl;
        await ColaStore.update(x.id,{afiche_url:aficheUrl,texto_fb:tFb,texto_ig:tIg});
        const ses=(await c.auth.getSession()).data.session;
        const r=await fetch("/api/publicar-redes",{method:"POST",headers:{"content-type":"application/json",authorization:`Bearer ${ses&&ses.access_token}`},body:JSON.stringify({id:x.id})});
        const j=await r.json().catch(()=>({}));
        setMsg(j.ok?(j.prueba?"Prueba lista: no se publicó nada real.":"Publicada en Facebook e Instagram ✓"):("No se pudo publicar: "+((j.errores&&j.errores.join(" · "))||j.error||"error")));
      } else { await ColaStore.update(x.id,{estado:"publicada",detalle:"MODO LOCAL: no se publicó nada",texto_fb:tFb,texto_ig:tIg}); setMsg("Modo local: no se publicó nada real."); }
    }catch(e){ setMsg("No se pudo publicar. No se publicó nada."); }
    setOcupado(null); recargar();
  };
  return (<div className="space-y-3 mb-2">
    <div className="rounded-2xl p-3 text-[12px]" style={{background:"#EAF6F2",border:`1px solid ${C.line}`,color:C.ink}}>Se publica <b>solo en la página Mascotas Perdidas Misiones y en @macotasperdidasmisiones</b>. Nunca en grupos, sin teléfonos y sin promoción paga. Revisá el afiche y los textos; los podés corregir antes de aprobar.</div>
    {msg&&<div className="rounded-2xl p-3 text-[12px] font-bold" style={{background:C.surface,border:`1px solid ${C.line}`}}>{msg}</div>}
    {pend.length===0?<Empty text="No hay mascotas esperando tu OK. Cuando alguien publique una, te aviso por WhatsApp y aparece acá."/>:pend.map(x=>{ const p=postDe(x); return (
      <div key={x.id} className="rounded-2xl p-3" style={{background:C.surface,border:`1px solid ${C.line}`}}>
        <div className="font-extrabold text-sm mb-2">{p?`${TYPE[p.type]?TYPE[p.type].label:"Mascota"}: ${p.petName||p.species} · ${ubicTxt(p)}`:"Publicación no encontrada"}</div>
        {p&&<div className="max-w-[260px] mx-auto mb-3"><AficheVista post={p}/></div>}
        <div className="text-[11px] font-bold mb-1" style={{color:C.muted}}>Texto para Facebook</div>
        <textarea value={val(x,"fb")} onChange={e=>edit(x,"fb",e.target.value)} rows={5} className="inp w-full mb-2" style={{fontSize:13}}/>
        <div className="text-[11px] font-bold mb-1" style={{color:C.muted}}>Texto para Instagram</div>
        <textarea value={val(x,"ig")} onChange={e=>edit(x,"ig",e.target.value)} rows={6} className="inp w-full mb-2" style={{fontSize:13}}/>
        <div className="flex gap-2">
          <button disabled={ocupado===x.id||!p} onClick={()=>aprobar(x)} className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white" style={{background:C.found,opacity:ocupado===x.id?0.6:1}}>{ocupado===x.id?"Publicando…":"Aprobar y publicar"}</button>
          <button disabled={ocupado===x.id} onClick={()=>descartar(x)} className="px-4 py-2.5 rounded-xl text-sm font-bold" style={{background:"#fff",border:`1px solid ${C.line}`,color:C.muted}}>Descartar</button>
        </div>
      </div>); })}
    {hist.length>0&&<div className="rounded-2xl p-3" style={{background:C.surface,border:`1px solid ${C.line}`}}><div className="text-[11px] font-bold mb-1" style={{color:C.muted}}>Últimas resueltas</div>{hist.map(x=>{ const p=postDe(x); return <div key={x.id} className="text-[12px] py-0.5">{x.estado==="publicada"?"✅":x.estado==="descartada"?"🚫":"⚠️"} {p?(p.petName||p.species):x.post_id} · {x.estado}{x.detalle?` · ${x.detalle}`:""}</div>; })}</div>}
  </div>);
}
