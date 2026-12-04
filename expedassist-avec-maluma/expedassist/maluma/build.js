// Compile kb-src.json (fiches appariées FR/AR) -> kb.json (compact) + contrôle qualité + mesures de frugalité.
const fs = require("fs"), zlib = require("zlib");
const src = JSON.parse(fs.readFileSync(__dirname + "/kb-src.json", "utf8"));
const out = [], errors = [], ids = new Set();
const TOPIC_EN = JSON.parse(fs.readFileSync(__dirname + "/topics-en.json", "utf8"));
const LANGS = ["fr", "ar", "en"];
for (const f of src) {
  if (ids.has(f.id)) errors.push("id en double : " + f.id);
  ids.add(f.id);
  if (!TOPIC_EN[f.topic[0]]) errors.push(`${f.id} : rubrique « ${f.topic[0]} » absente de topics-en.json`);
  LANGS.forEach(lang => {
    const e = f[lang];
    if (!e || !e.q || !e.a || !e.k) return errors.push(`${f.id} : champ manquant en ${lang}`);
    if (lang === "ar" && !/[؀-ۿ]/.test(e.a)) errors.push(`${f.id} : réponse AR sans caractères arabes`);
    if (lang !== "ar" && /[؀-ۿ]/.test(e.a)) errors.push(`${f.id} : réponse ${lang.toUpperCase()} contient de l'arabe`);
    const topic = lang === "fr" ? f.topic[0] : lang === "ar" ? f.topic[1] : TOPIC_EN[f.topic[0]];
    out.push({ id: `${f.id}.${lang}`, base: f.id, lang, topic, intent: f.intent || "action", q: e.q, keywords: e.k, a: e.a });
  });
}
if (errors.length) { console.error("ERREURS :\n- " + errors.join("\n- ")); process.exit(1); }
const json = JSON.stringify(out);
fs.writeFileSync(__dirname + "/kb.json", json);
const files = ["index.html", "style.css", "i18n.js", "app.js", "engine.js", "sw.js", "manifest.json", "kb.json", "icon.svg"];
let raw = 0, gz = 0;
files.forEach(n => { const b = fs.readFileSync(__dirname + "/" + n); raw += b.length; gz += zlib.gzipSync(b).length; });
const crypto = require("crypto");
const h = crypto.createHash("sha1");
["index.html", "style.css", "i18n.js", "app.js", "engine.js", "llm.js", "kb.json", "manifest.json", "icon.svg", "embed.js"].forEach(n => h.update(fs.readFileSync(__dirname + "/" + n)));
const stamp = h.digest("hex").slice(0, 8);
fs.writeFileSync(__dirname + "/sw.js", fs.readFileSync(__dirname + "/sw.js", "utf8").replace(/const VERSION = "[^"]*";/, `const VERSION = "${stamp}";`));
console.log("Version du cache hors ligne :", stamp);
console.log(`${src.length} fiches × 3 langues = ${out.length} entrées`);
console.log(`Application complète : ${(raw / 1024).toFixed(1)} Ko brut, ${(gz / 1024).toFixed(1)} Ko compressé (gzip)`);
