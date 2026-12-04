const Engine = require("./engine.js");
const kb = require("./kb.json");
const e = new Engine(kb);
let fail = 0;

// 1) Chaque fiche doit être retrouvée par sa propre question (FR et AR)
let self = 0;
for (const x of kb) {
  const r = e.search(x.q, { lang: x.lang, k: 1 })[0];
  if (r && r.entry.id === x.id) self++; else { fail++; console.log("FAIL auto-recherche", x.id, "->", r && r.entry.id); }
}
console.log(`Auto-recherche : ${self}/${kb.length}`);

// 2) Questions formulées librement (paraphrases, fautes de frappe)
const cases = [
  ["mon enfant a la diarrhée", "diarrhee.fr"], ["mon enfant a la diarhée", "diarrhee.fr"],
  ["comment purifier l'eau du puits", "eau-potable.fr"],
  ["se laver les mains avec du savon", "mains.fr"],
  ["j'ai de la fièvre et peut-être le palu", "fievre.fr"],
  ["moustiquaire contre les moustiques", "paludisme.fr"],
  ["je me suis brûlé avec de l'eau chaude", "brulure.fr"], ["je me suis brûlé", "brulure.fr"], ["mon bébé a de la fièvre", "fievre.fr"],
  ["un serpent m'a mordu", "morsure.fr"],
  ["un serpent a été détecté près du camp", "serpent-camp.fr"], ["que vérifier avant de partir en raid", "sortie-checklist.fr"],
  ["tempête de sable que faire", "tempete-sable.fr"], ["je suis perdu dans le désert", "perdu.fr"], ["j'ai peur d'un orage dans l'oued", "orage-oued.fr"],
  ["comment appeler l'hélicoptère de secours", "secours-position.fr"], ["comment protéger ma peau du soleil", "protection-soleil.fr"],
  ["signes du coup de chaleur", "chaleur-signes.fr"], ["je suis déshydraté", "deshydratation.fr"], ["nettoyer les panneaux solaires", "energie-solaire.fr"],
  ["la nuit il fait très froid", "froid-nuit.fr"], ["je suis épuisé comment rester vigilant", "vigilance-fatigue.fr"],
  ["ماذا أفعل في عاصفة رملية", "tempete-sable.ar"], ["قائمة ما أحضره قبل الرحلة", "sortie-checklist.ar"], ["تهت في الصحراء", "perdu.ar"],
  ["stocker le mil sans insectes", "stockage-grains.fr"],
  ["calculer 20 % de 150", "pourcentage.fr"],
  ["aire d'un rectangle", "aire.fr"],
  ["on m'a demandé mon code pin par sms", "arnaque.fr"],
  ["fumée du charbon dans la chambre", "monoxyde.fr"],
  ["mon chameau est malade", "elevage.fr"],
  ["le sable envahit mon champ", "desertification.fr"],
  ["pouvez-vous me dire comment purifier l'eau", "eau-potable.fr"], ["L'hépatite B est un maladie provoqué par quoi ?", "hepatite-b.fr"], ["طفلي لا يحب القراءة", "lecture-enfant.ar"],
  ["quelle sont les causes de diarrhée ?", "diarrhee-causes.fr"], ["pourquoi mon enfant a la diarrhée", "diarrhee-causes.fr"],
  ["comment éviter la diarrhée chez les enfants", "diarrhee-prevention.fr"], ["que faire en cas de diarrhée", "diarrhee.fr"],
  ["ما هي أسباب الإسهال", "diarrhee-causes.ar"], ["كيف أتجنب الإسهال", "diarrhee-prevention.ar"],
  ["الاسهال عند الطفل", "diarrhee.ar"], ["كيف اغسل يدي بالصابون", "mains.ar"],
  ["ري بالتنقيط", "irrigation.ar"], ["لدغة عقرب", "morsure.ar"],
  ["كيف احمي نفسي من البعوض", "paludisme.ar"], ["رسالة تقول لقد ربحت", "arnaque.ar"],
  ["فيضان ماء يرتفع", "inondation.ar"], ["طفلي لا يحب القراءة", "lecture-enfant.ar"],
  // anglais
  ["what causes diarrhea", "diarrhee-causes.en"], ["how can I prevent diarrhoea in children", "diarrhee-prevention.en"], ["what should I do for diarrhea", "diarrhee.en"],
  ["what is hepatitis B and how do I protect myself", "hepatite-b.en"], ["how is hepatitis B transmitted", "hepatite-b.en"],
  ["I was bitten by a snake", "morsure.en"], ["a snake was spotted near the camp", "serpent-camp.en"], ["what to check before leaving on a desert trip", "sortie-checklist.en"],
  ["what should I do in a sandstorm", "tempete-sable.en"], ["I am lost in the desert", "perdu.en"], ["how do I call for a rescue helicopter", "secours-position.en"],
  ["signs of heat stroke", "chaleur-signes.en"], ["what to do for heat stroke", "chaleur.en"], ["how to treat dehydration", "deshydratation.en"],
  ["how do I make water safe to drink", "eau-potable.en"], ["how to protect my skin from the sun", "protection-soleil.en"], ["how to clean solar panels", "energie-solaire.en"],
  ["it is very cold at night", "froid-nuit.en"], ["how can I stay alert when exhausted", "vigilance-fatigue.en"], ["flash flood in a dry riverbed", "orage-oued.en"],
  ["my phone battery drains fast", "batterie.en"], ["how to avoid mobile money scams", "arnaque.en"], ["how to calculate a percentage", "pourcentage.en"],
  ["how to wash hands properly", "mains.en"], ["protect myself from malaria mosquitoes", "paludisme.en"], ["burned myself with hot water", "brulure.en"],
];
let ok = 0;
for (const [q, id] of cases) {
  const r = e.search(q, { lang: Engine.detectLang(q), k: 1 })[0];
  const pass = r && r.entry.id === id && r.confident; ok += pass; if (!pass) fail++;   // la bonne fiche ET assez sûre pour être affichée
  console.log(pass ? "OK  " : "FAIL", q, "->", r ? r.entry.id + " " + r.score.toFixed(1) + (r.confident ? "" : " (pas assez sûr)") : "aucun");
}
console.log(`Questions libres : ${ok}/${cases.length}`);

// 3) Les sujets hors base doivent être rejetés (pas d'hallucination)
for (const q of ["qui a gagné le match de football hier", "qui a gagné le match hier", "من فاز بالمباراة أمس", "capitale de la Norvège", "quel temps fera-t-il demain", "who won the football match yesterday", "what is the capital of Norway", "which phone is the best to buy"]) {
  const r = e.search(q, { lang: Engine.detectLang(q), k: 1 })[0];
  const pass = !r || !r.confident; if (!pass) fail++;
  console.log(pass ? "OK  " : "FAIL", "hors-sujet rejeté :", q, r ? r.score.toFixed(1) : "");
}

// 3 bis) Régression (capture d'écran de l'utilisateur) : sujet absent de la base -> ne pas répondre à côté
const sans = new Engine(kb.filter(x => !x.id.startsWith("hepatite-b")));
for (const q of ["que est ce l'hépatite B", "L'hépatite B est un maladie provoqué par quoi ?", "comment se transmet l'hépatite B", "ما سبب التهاب الكبد ب"]) {
  const r = sans.search(q, { lang: Engine.detectLang(q), k: 1 })[0];
  const pass = !r || !r.confident; if (!pass) fail++;
  console.log(pass ? "OK  " : "FAIL", "sujet absent, pas de fausse réponse :", q, r ? "(" + r.entry.id + ")" : "");
}

// 4) Rapidité
const t0 = process.hrtime.bigint();
for (let i = 0; i < 200; i++) e.search("mon enfant a la diarrhée", { lang: "fr" });
console.log(`Latence moyenne : ${(Number(process.hrtime.bigint() - t0) / 1e6 / 200).toFixed(2)} ms / question`);

// 5) Mode IA : construction des prompts (sans GPU) + syntaxe des scripts navigateur
(async () => {
  const fs = require("fs");
  const mod = await import("data:text/javascript;base64," + fs.readFileSync(__dirname + "/llm.js").toString("base64"));
  const f = kb.find(x => x.id === "hepatite-b.fr");
  const m1 = mod.buildMessages("comment se transmet l'hépatite B ?", "fr", [f]);
  const m2 = mod.buildMessages("ما هو داء السكري؟", "ar", []);
  const m3 = mod.buildMessages("what is diabetes?", "en", []);
  const checks = [
    ["prompt ancré contient la fiche", m1[1].content.includes(f.a) && /uniquement sur les FICHES/.test(m1[0].content)],
    ["prompt sans fiche demande la prudence", /Aucune fiche validée|لا توجد بطاقة/.test(mod.buildMessages("x", "fr", [])[0].content)],
    ["prompt arabe en arabe", /[\u0600-\u06FF]/.test(m2[0].content) && m2.length === 2],
    ["prompt anglais en anglais", /English/.test(m3[0].content) && /No verified fiche/.test(m3[0].content)],
    ["interdit dosage/diagnostic", /dosage/.test(m1[0].content) && /جرعات/.test(m2[0].content)],
  ];
  for (const [n, ok] of checks) { if (!ok) fail++; console.log(ok ? "OK  " : "FAIL", n); }
  require("child_process").execSync("node --check app.js && node --check sw.js && node --check engine.js && node --check i18n.js", { cwd: __dirname });
  console.log("OK   syntaxe app.js / sw.js / engine.js / i18n.js");
  // parité des textes FR / AR
  const I = require("./i18n.js"); const kf = Object.keys(I.fr);
  const miss = ["ar", "en"].flatMap(l => { const kl = Object.keys(I[l]); return kf.filter(k => !kl.includes(k)).concat(kl.filter(k => !kf.includes(k))); });
  const sosMiss = ["ar", "en"].flatMap(l => Object.keys(I.fr.sosLabels).filter(k => !I[l].sosLabels[k]));
  const okI = !miss.length && !sosMiss.length; if (!okI) fail++;
  console.log(okI ? "OK  " : "FAIL", "textes d'interface FR/AR/EN alignés", miss.concat(sosMiss).join(","));
  // toutes les fiches d'urgence existent dans les deux langues
  const sos = Object.keys(I.fr.sosLabels);
  const lost = sos.filter(id => ["fr", "ar", "en"].some(l => !kb.find(x => x.id === id + "." + l))); if (lost.length) fail++;
  console.log(lost.length ? "FAIL" : "OK  ", "fiches d'urgence présentes", lost.join(","));
  process.exit(fail ? 1 : 0);
})();
