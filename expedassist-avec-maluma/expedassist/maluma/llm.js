// Mode IA optionnel : petit modèle Qwen2.5 exécuté DANS le navigateur (WebLLM + WebGPU).
// Chargé à la demande seulement : l'application de base (≈ 19 Ko) reste utilisable sans lui.
// Après un premier téléchargement (Wi-Fi conseillé), le modèle est mis en cache et marche hors ligne.
const WEBLLM_URL = "https://esm.run/@mlc-ai/web-llm@0.2.84";

export const MODELS = {
  // [identifiant WebLLM, taille approx. du téléchargement en Mo]
  base:  { id: "Qwen2.5-1.5B-Instruct", mb: 1100, label: "Qwen2.5-1.5B" },
  small: { id: "Qwen2.5-0.5B-Instruct", mb: 400,  label: "Qwen2.5-0.5B" },
};

// Quel modèle l'appareil peut-il faire tourner ?
export async function capability() {
  if (!("gpu" in navigator)) return { ok: false, reason: "no-webgpu" };
  let adapter = null;
  try { adapter = await navigator.gpu.requestAdapter(); } catch (e) {}
  if (!adapter) return { ok: false, reason: "no-adapter" };
  const f16 = adapter.features.has("shader-f16");
  const mem = navigator.deviceMemory || 4;              // Go (approximatif, plafonné à 8)
  const tier = mem >= 4 ? "base" : "small";
  const m = MODELS[tier];
  return { ok: true, tier, model: `${m.id}-${f16 ? "q4f16_1" : "q4f32_1"}-MLC`, mb: m.mb, label: m.label,
           cellular: !!(navigator.connection && (navigator.connection.type === "cellular" || navigator.connection.saveData)) };
}

export async function load(modelId, onProgress) {
  const webllm = await import(WEBLLM_URL);
  return webllm.CreateMLCEngine(modelId, { initProgressCallback: p => onProgress && onProgress(p) });
}

const SYS = {
  fr: "Tu es un assistant d'information pratique pour des personnes en Mauritanie. Réponds uniquement en français, avec des mots simples, en 6 phrases au maximum. " +
      "Santé : pas de diagnostic, pas de dosage de médicament ; recommande de consulter un centre de santé ou un médecin quand c'est utile. " +
      "Si tu n'es pas sûr, dis-le. N'invente jamais.",
  en: "You are a practical information assistant for people in Mauritania. Answer only in English, with simple words, in at most 6 sentences. Never diagnose, never give medicine doses; for danger signs, tell the person to seek a professional. ",
  ar: "أنت مساعد معلومات عملية لأشخاص في موريتانيا. أجب بالعربية الفصحى المبسطة فقط، وبجمل قصيرة لا تتجاوز ست جمل. " +
      "في الصحة: لا تشخّص ولا تحدد جرعات أدوية، وانصح بمراجعة المركز الصحي أو الطبيب عند الحاجة. " +
      "إذا لم تكن متأكدا فقل ذلك. لا تختلق معلومات."
};
const GROUND = {
  fr: ["Appuie-toi uniquement sur les FICHES ci-dessous. Si elles ne répondent pas à la question, dis-le.", "FICHES", "QUESTION"],
  en: ["Rely only on the FICHES below. If they do not answer the question, say so.", "FICHES", "QUESTION"],
  ar: ["اعتمد فقط على البطاقات التالية. إذا لم تجب عن السؤال فقل ذلك.", "البطاقات", "السؤال"]
};
const FREE = {
  fr: "Aucune fiche validée n'existe sur ce sujet : donne seulement des informations générales et prudentes, et invite à vérifier auprès d'un professionnel.",
  en: "No verified fiche exists on this topic: give only general, cautious information and invite the person to check with a professional.",
  ar: "لا توجد بطاقة موثّقة حول هذا الموضوع: قدّم معلومات عامة وحذرة فقط، وادعُ إلى التحقق لدى مختص."
};

// Construit les messages envoyés au modèle (fonction pure, testable sans GPU)
export function buildMessages(question, lang, facts) {
  const g = GROUND[lang];
  if (facts && facts.length) {
    const ctx = facts.map((f, i) => `[${i + 1}] ${f.q}\n${f.a}`).join("\n\n");
    return [{ role: "system", content: SYS[lang] + " " + g[0] },
            { role: "user", content: `${g[1]} :\n${ctx}\n\n${g[2]} : ${question}` }];
  }
  return [{ role: "system", content: SYS[lang] + " " + FREE[lang] },
          { role: "user", content: question }];
}

// Compréhension : Qwen lit la question (n'importe quelle formulation, dialecte, faute) et choisit
// la fiche qui y répond parmi la liste. Il ne rédige rien : la réponse affichée reste la fiche vérifiée.
const ROUTE = {
  fr: ["Tu relies une question à la fiche qui y répond. Réponds uniquement par le numéro de la fiche, ou 0 si aucune fiche ne répond à la question.", "FICHES", "QUESTION", "Numéro"],
  en: ["You match a question to the guide that answers it. Reply with only the guide number, or 0 if no guide answers the question.", "GUIDES", "QUESTION", "Number"],
  ar: ["أنت تربط السؤال بالبطاقة التي تجيب عنه. أجب برقم البطاقة فقط، أو 0 إذا لم تجب أي بطاقة عن السؤال.", "البطاقات", "السؤال", "الرقم"]
};
export async function route(engine, question, lang, titles) {
  const w = ROUTE[lang] || ROUTE.fr, list = titles.map((t, i) => `${i + 1}. ${t}`).join("\n");
  const r = await engine.chat.completions.create({ messages: [{ role: "system", content: w[0] },
    { role: "user", content: `${w[1]}:\n${list}\n\n${w[2]}: ${question}\n${w[3]}:` }], temperature: 0, max_tokens: 4 });
  const m = ((r.choices[0] && r.choices[0].message.content) || "").match(/\d+/), n = m ? +m[0] : 0;
  return n >= 1 && n <= titles.length ? n - 1 : null;            // index de la fiche, ou null si aucune
}

export async function generate(engine, question, lang, facts, onToken) {
  const stream = await engine.chat.completions.create({
    messages: buildMessages(question, lang, facts),
    stream: true, temperature: 0.2, max_tokens: 320,
  });
  let out = "";
  for await (const chunk of stream) {
    const d = chunk.choices[0] && chunk.choices[0].delta && chunk.choices[0].delta.content;
    if (d) { out += d; onToken && onToken(out); }
  }
  return out;
}
