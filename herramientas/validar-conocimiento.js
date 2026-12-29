#!/usr/bin/env node
/* Revisa conocimiento.json antes de publicarlo. Compara con la versión que está
   en main para que ninguna actualización borre lo que Pulso ya sabía.
   Uso: node herramientas/validar-conocimiento.js [archivo-anterior.json]      */
const fs = require("fs"), path = require("path"), cp = require("child_process");
const raiz = path.join(__dirname, ".."), malas = [];
const mal = (id, m) => malas.push(`${id}: ${m}`);
const texto = fs.readFileSync(path.join(raiz, "conocimiento.json"), "utf8");
let k; try{ k = JSON.parse(texto); }catch(e){ console.error("No es JSON válido: " + e.message); process.exit(1); }
const FUENTES = ["pubmed.ncbi.nlm.nih.gov","pmc.ncbi.nlm.nih.gov","doi.org","www.frontiersin.org","link.springer.com",
  "jissn.biomedcentral.com","www.mdpi.com","bjsm.bmj.com","journals.plos.org","www.cochranelibrary.com","portal.fis.tum.de"];
const FECHA = /^\d{4}-\d{2}-\d{2}$/, ids = new Set();
if(!FECHA.test(k.actualizado||"")) mal("archivo", "falta la fecha «actualizado»");
if(!Array.isArray(k.entradas) || !k.entradas.length){ console.error("Sin entradas"); process.exit(1); }
for(const e of k.entradas){
  const id = e.id || "(sin id)";
  if(!/^[a-z0-9-]+$/.test(id)) mal(id, "id no válido");
  if(ids.has(id)) mal(id, "id repetido"); ids.add(id);
  if(!k.temas[e.tema]) mal(id, "tema desconocido");
  if(!["fuerte","media","baja"].includes(e.nivel)) mal(id, "nivel no válido");
  if(!FECHA.test(e.revisado||"")) mal(id, "falta la fecha de revisión");
  if(!(e.claves||[]).length) mal(id, "sin claves de búsqueda");
  for(const c of [...(e.claves||[]), ...(e.extra||[])]) if(c !== c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")) mal(id, `clave con tilde o mayúscula: ${c}`);
  for(const [campo,max] of [["pregunta",80],["corta",120],["texto",700]]){
    if(!e[campo]) mal(id, `falta ${campo}`); else if(e[campo].length > max) mal(id, `${campo} pasa de ${max} letras`);
    if(/[<>]/.test(e[campo]||"")) mal(id, `${campo} trae etiquetas`);
  }
  if(!(e.fuentes||[]).length) mal(id, "sin estudios");
  for(const f of e.fuentes||[]){
    let u; try{ u = new URL(f.url); }catch(_){ mal(id, "enlace roto"); continue; }
    if(u.protocol !== "https:" || !FUENTES.includes(u.hostname)) mal(id, `fuente no permitida: ${f.url}`);
    if(!f.titulo || !f.tipo || !f.revista || !(f.anio >= 1980 && f.anio <= new Date().getFullYear()+1)) mal(id, "fuente incompleta");
  }
}
let antes = null;
try{ antes = JSON.parse(process.argv[2] ? fs.readFileSync(process.argv[2],"utf8") : cp.execSync("git show origin/main:conocimiento.json", { cwd:raiz, stdio:["ignore","pipe","ignore"] })); }catch(e){}
if(antes) for(const e of antes.entradas) if(!ids.has(e.id)) mal(e.id, "desapareció: corrígela, no la borres");
if(texto.length > 600000) mal("archivo", "pasa de 600 KB");
if(malas.length){ console.error(malas.join("\n")); process.exit(1); }
console.log(`Correcto: ${k.entradas.length} respuestas, actualizado ${k.actualizado}`);
