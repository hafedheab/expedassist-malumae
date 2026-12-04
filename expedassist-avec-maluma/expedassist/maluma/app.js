(async function () {
  "use strict";
  const $ = s => document.querySelector(s);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const NS = "http://www.w3.org/2000/svg";
  const ico = name => { const s = document.createElementNS(NS, "svg"); s.setAttribute("class", "i"); s.setAttribute("aria-hidden", "true");
    const u = document.createElementNS(NS, "use"); u.setAttribute("href", "#i-" + name); s.appendChild(u); return s; };
  const store = {
    get(k, d) { try { const v = localStorage.getItem("maluma." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("maluma." + k, JSON.stringify(v)); } catch (e) {} }
  };
  const ART = ["dunes.jpg", "medkit.jpg", "soap.jpg", "water.jpg", "field.jpg", "camel.svg", "tree.jpg", "books.svg", "phone.svg", "shield.svg", "coins.svg", "oasis.jpg"];
  const APP_FILES = ["index.html", "style.css", "i18n.js", "engine.js", "app.js", "kb.json", "manifest.json", "icon.svg", ...ART.map(a => "art/" + a)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  // ---------- données ----------
  const kbResp = await fetch("kb.json");
  const kbBytes = (await kbResp.clone().arrayBuffer()).byteLength;
  const kb = await kbResp.json();
  const byId = {}; kb.forEach(e => (byId[e.id] = e));
  const engine = new Engine(kb);
  const initT = performance.now();

  const ICON = { "Expédition": "compass", "Santé": "health", "Hygiène": "hands", "Eau": "drop", "Agriculture": "sprout", "Élevage": "paw",
                 "Environnement": "leaf", "Éducation": "book", "Numérique": "phone", "Sécurité": "shield", "Vie pratique": "coin" };
  const TOPIC_ART = { "Expédition": "dunes.jpg", "Santé": "medkit.jpg", "Hygiène": "soap.jpg", "Eau": "water.jpg", "Agriculture": "field.jpg", "Élevage": "camel.svg",
                      "Environnement": "tree.jpg", "Éducation": "books.svg", "Numérique": "phone.svg", "Sécurité": "shield.svg", "Vie pratique": "coins.svg" };
  // icône de chaque fiche dans les listes (affichage seulement ; sinon icône du sujet)
  const FICHE_ICON = { "sortie-checklist": "list", deshydratation: "drop", "chaleur-signes": "thermo", "serpent-camp": "snake", "tempete-sable": "wind",
    "orage-oued": "rain", perdu: "compass", "secours-position": "call", "protection-soleil": "sunny", "froid-nuit": "moon", "vigilance-fatigue": "battery",
    "energie-solaire": "sunny", diarrhee: "drop", "diarrhee-causes": "bug", "diarrhee-prevention": "shield", fievre: "thermo", paludisme: "bug", chaleur: "sunny",
    brulure: "flame", plaie: "bandage", morsure: "snake", grossesse: "heart", allaitement: "baby", vaccins: "syringe", "hepatite-b": "syringe", malnutrition: "baby",
    "eau-potable": "drop", "eau-stockage": "drop", "eau-economie": "drop", arnaque: "alert", motdepasse: "lock", batterie: "battery", "donnees-mobiles": "phone",
    incendie: "flame", monoxyde: "alert", route: "road", inondation: "rain", dechets: "trash", canicule: "thermo", pourcentage: "calc", "regle-trois": "calc", aire: "calc" };
  const artUrl = name => `url("art/${name}")`;
  const topicOf = e => topics.find(tp => tp[e.lang] === e.topic);
  const topics = [], seenTopic = {};
  kb.filter(e => e.lang === "fr").forEach(e => {
    let tp = seenTopic[e.topic];
    if (!tp) { tp = seenTopic[e.topic] = { fr: e.topic, ar: byId[e.base + ".ar"].topic, en: byId[e.base + ".en"].topic, n: 0, ids: [], icon: ICON[e.topic] || "health", art: TOPIC_ART[e.topic] || "dunes.jpg" }; topics.push(tp); }
    tp.n++; tp.ids.push(e.id.replace(/\.fr$/, ""));
  });
  const EXAMPLE_IDS = ["sortie-checklist", "chaleur-signes", "serpent-camp", "tempete-sable"];
  const SOS_IDS = ["secours-position", "chaleur", "morsure", "deshydratation", "perdu", "tempete-sable", "brulure", "plaie", "incendie", "fievre", "diarrhee", "grossesse", "monoxyde", "inondation"];

  // ---------- état ----------
  const S = {
    ui: store.get("ui", ({ ar: "ar", en: "en" })[(navigator.language || "").toLowerCase().slice(0, 2)] || "fr"),
    theme: store.get("theme", "auto"), size: store.get("size", 0), eco: store.get("eco", false),
    recent: store.get("recent", []), unans: store.get("unans", []), fb: store.get("fb", []),
    ai: null, aiLabel: "", lat: []
  };
  let llm = null, netReq = 0, sizeCache = null;
  const input = $("#q");
  const L = (lang, key, ...a) => { const v = I18N[lang][key]; return typeof v === "function" ? v(...a) : v; };
  const t = (key, ...a) => L(S.ui, key, ...a);

  // compteur honnête de requêtes réseau après le démarrage (hors fichiers de l'application)
  const appAbs = new Set(APP_FILES.map(f => new URL(f, location.href).href));
  try {
    new PerformanceObserver(list => list.getEntries().forEach(e => { if (e.startTime > initT && !appAbs.has(e.name)) netReq++; }))
      .observe({ type: "resource" });
  } catch (e) {}

  let toastT;
  function toast(msg, ms) {
    const n = $("#toast"); n.textContent = msg; n.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(() => n.classList.remove("on"), ms || 2800);
  }

  // ---------- interface ----------
  let applyUI = function () {
    const h = document.documentElement;
    h.lang = S.ui; h.dir = S.ui === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(n => (n.textContent = t(n.dataset.i18n)));
    document.querySelectorAll("[data-i18n-label]").forEach(n => { const v = t(n.dataset.i18nLabel); n.setAttribute("aria-label", v); n.title = v; });
    input.setAttribute("aria-label", t("ph"));
    h.dataset.size = S.size;
    if (S.theme === "auto") delete h.dataset.theme; else h.dataset.theme = S.theme;
    h.dataset.eco = S.eco ? "1" : "0";
    const th = { auto: "auto", light: "sun", dark: "moon" }[S.theme];
    const lbl = t("theme" + S.theme[0].toUpperCase() + S.theme.slice(1));
    document.querySelectorAll(".theme-use").forEach(u => u.setAttribute("href", "#i-" + th));
    document.querySelectorAll(".theme-t").forEach(n => (n.textContent = lbl));
    document.querySelectorAll(".js-theme").forEach(b => { b.setAttribute("aria-label", lbl); b.title = lbl; });
    $("#btn-lang span").textContent = t("langBtn");
    $("#btn-ai").setAttribute("aria-label", t("ai")); $("#btn-ai").title = t("ai");
    $("#btn-mic").setAttribute("aria-label", t("mic")); $("#btn-mic").title = t("mic");
    $("#eco").checked = S.eco;
    renderTopics(); renderExamples(); renderRecent(); renderNet(); renderSos(); startTyping();
  };

  function renderTopics() {
    const box = $("#tiles"); box.textContent = "";
    topics.forEach((tp, i) => {
      const b = el("button", "tile"); b.type = "button"; b.style.setProperty("--i", i);
      const art = el("span", "art"); art.style.backgroundImage = artUrl(tp.art); art.setAttribute("aria-hidden", "true");
      b.append(art, ico(tp.icon));
      const d = el("div"); d.append(el("b", "", tp[S.ui]), el("small", "", t("nFiches", tp.n))); b.append(d);
      b.onclick = () => showTopic(tp);
      box.append(b);
    });
  }
  function renderExamples() {
    const box = $("#examples"); box.textContent = "";
    EXAMPLE_IDS.forEach(id => { const e = byId[id + "." + S.ui]; if (!e) return;
      const b = el("button", "chip", e.q); b.type = "button"; b.onclick = () => ask(e.q); box.append(b); });
  }
  function renderRecent() {
    const box = $("#recent-list"); box.textContent = "";
    S.recent.slice(0, 5).forEach(q => { const b = el("button", "chip", q); b.type = "button"; b.onclick = () => ask(q); box.append(b); });
    $("#recent").hidden = !S.recent.length;
  }
  function renderNet() {
    const on = navigator.onLine;
    ["", "2"].forEach(k => { $("#net" + k).dataset.on = on ? "1" : "0"; $("#net" + k + "-t").textContent = t(on ? "online" : "offline"); });
    $("#btn-mic").setAttribute("aria-disabled", on ? "false" : "true");
    $("#btn-mic").style.opacity = on ? "" : ".45";
  }
  function renderSos() {
    const g = $("#sos-grid"); g.textContent = "";
    SOS_IDS.forEach(id => { const b = el("button"); b.type = "button"; b.append(ico("alert"), el("span", "", I18N[S.ui].sosLabels[id]));
      b.onclick = () => { $("#dlg-sos").close(); enterChat(); openEntry(byId[id + "." + S.ui]); }; g.append(b); });
  }

  // champ de saisie qui « tape » des exemples : montre ce qu'on peut demander
  let typeT = null, exIdx = 0;
  function startTyping() {
    clearTimeout(typeT);
    input.placeholder = t("ph");
    if (S.eco || reduce.matches || document.body.classList.contains("chat") || document.activeElement === input || input.value) return;
    const list = EXAMPLE_IDS.map(id => byId[id + "." + S.ui]).filter(Boolean).map(e => e.q);
    const q = list[exIdx % list.length]; let i = 0;
    const step = () => {
      if (document.activeElement === input || input.value || document.body.classList.contains("chat")) { input.placeholder = t("ph"); return; }
      if (i <= q.length) { input.placeholder = q.slice(0, i++) + "▍"; typeT = setTimeout(step, 42); }
      else { input.placeholder = q; typeT = setTimeout(() => { exIdx++; startTyping(); }, 2600); }
    };
    step();
  }
  input.addEventListener("focus", () => { clearTimeout(typeT); input.placeholder = t("ph"); });
  input.addEventListener("blur", () => { setTimeout(() => { hideSugg(); startTyping(); }, 120); });

  // une seule vue à la fois : accueil, liste d'un sujet, ou question + réponse
  let curTopic = null, view = "home";
  function enterChat() { document.body.classList.add("chat"); $("#thread").hidden = false; $("#btn-back").hidden = false; clearTimeout(typeT); }
  function newView(kind) {
    enterChat(); view = kind; $("#thread").textContent = "";
    if (window.speechSynthesis) speechSynthesis.cancel();
    window.scrollTo(0, 0);
  }
  function banner(tp, withCount) {
    const b = el("div", "banner"); b.lang = S.ui;
    const art = el("span", "art"); art.style.backgroundImage = artUrl(tp.art); art.setAttribute("aria-hidden", "true");
    const r = el("span", "ring"); r.append(ico(tp.icon));
    const d = el("div"); d.append(el("h2", "", tp[S.ui])); if (withCount) d.append(el("small", "", t("nFiches", tp.n)));
    b.append(art, r, d); return b;
  }
  function goHome() {
    view = "home"; curTopic = null; $("#btn-back").hidden = true;
    $("#thread").textContent = ""; $("#thread").hidden = true; document.body.classList.remove("chat");
    if (window.speechSynthesis) speechSynthesis.cancel();
    window.scrollTo(0, 0); startTyping();
  }
  const scrollTo = n => n.scrollIntoView({ block: "start", behavior: reduce.matches ? "auto" : "smooth" });

  // ---------- rendu d'une fiche ----------
  const LANGNAME = { fr: "Français", ar: "العربية", en: "English" };
  const BCP = { fr: "fr-FR", ar: "ar-SA", en: "en-US" };
  // Encadré rouge « Quand consulter » : seulement les vraies consignes d'urgence ou de consultation.
  // NEUTRAL efface d'abord les faux amis (trousse de secours, paiement urgent, راجع = réviser…).
  const NEUTRAL = /trousse de (premiers )?secours|first[- ]aid kit|(a beacon or )?(other )?way to call for help|moyen d'alerte|paiement urgent|urgent payment|signaler sa position[^.]*|report your position[^.]*|donn[ée] par le centre de sant[ée]|يحدده المركز الصحي|ابلغ المخيم او النجده|المراجعه|حقيبه اسعاف/gi;
  const DANGER = /consult a|see a doctor|see a health|emergency|urgent|immediately|rescue|call for help|get help|consulter|urgence|imm[ée]diat|secours|centre de sant[ée]|m[ée]decin|aller sans attendre|طارئ|طوارئ|اسعاف|نجده|المركز الصحي|(ال)?طبيب|اذهب فورا|توجه فورا/i;
  const plainAr = s => s.replace(/[ً-ٰٟ]/g, "").replace(/[إأآ]/g, "ا").replace(/ة/g, "ه");
  const isRisk = s => DANGER.test(plainAr(s).replace(NEUTRAL, " "));
  const sentences = text => text.replace(/([.!?؟])\s+/g, "$1\u0001").split("\u0001").map(s => s.trim()).filter(Boolean);

  function fillBody(box, text, lang) {          // phrases en liste ; consignes de danger isolées dans un encadré rouge
    box.textContent = "";
    if (lang === "fr") text = text.replace(/ ([:;!?»])/g, " $1").replace(/« /g, "« ");   // espaces fines (affichage seulement)
    const parts = sentences(text), calm = [], risk = [];
    parts.forEach(s => (isRisk(s) && parts.length > 1 ? risk : calm).push(s));
    if (!calm.length) { calm.push(...risk.splice(0)); }
    if (calm.length >= 2) { const ul = el("ul"); calm.forEach((s, i) => { const li = el("li"); const k = el("span", "ok"); k.append(ico("check"));
      li.append(k, el("span", "", s)); li.style.setProperty("--i", i); ul.append(li); }); box.append(ul); }
    else box.append(el("p", "", calm[0] || ""));
    if (risk.length) {
      const a = el("div", "alert"); a.style.setProperty("--i", calm.length); const b = el("b"); b.append(ico("alert"), document.createTextNode(L(lang, "whenSee")));
      a.append(b, el("p", "", risk.join(" "))); box.append(a);
    }
  }

  function actBtn(icon, label, fn) {
    const b = el("button", "act"); b.type = "button"; b.append(ico(icon), el("span", "", label)); b.onclick = () => fn(b); return b;
  }

  let asked = "";                                               // texte de la carte « question » affichée au-dessus de la réponse
  function addSheet({ entry, title, text, kind, lang }) {
    lang = lang || entry.lang;
    const a = el("article", "sheet paper " + kind); a.lang = lang; a.dir = lang === "ar" ? "rtl" : "ltr";
    const h = el("div", "sheet-h"); const hd = el("span", "sheet-t"); const di = el("span", "doc"); di.append(ico("doc"));
    hd.append(di, el("b", "", L(lang, "answer"))); h.append(hd, el("span", "tag", L(lang, kind === "valid" ? "valid" : kind === "related" ? "related" : "aiTag")));
    a.append(h);
    if (title.trim() !== asked.trim()) a.append(el("h2", "sheet-q", title));
    if (kind === "related") a.append(el("p", "note", L(lang, "relatedNote")));
    if (kind === "ai") a.append(el("p", "note", L(lang, "aiNote")));
    const body = el("div", "sheet-b"); a.append(body);
    const ref = { text };
    fillBody(body, text, lang);

    const acts = el("div", "acts");
    acts.append(actBtn("speaker", L(lang, "listen"), b => speak(ref.text, lang, b)));
    if (entry && entry.base && !root.classList.contains("embed")) ["fr", "ar", "en"].filter(l => l !== lang && byId[entry.base + "." + l]).forEach(l =>
      acts.append(actBtn("globe", LANGNAME[l], () => { enterChat(); const o = byId[entry.base + "." + l]; const s = addSheet({ entry: o, title: o.q, text: o.a, kind: "valid" }); scrollTo(s.a); })));
    if (S.ai && entry && kind !== "ai") acts.append(actBtn("spark", L(lang, "refine"), () => generate(entry.q, lang, [entry])));
    acts.append(actBtn("copy", L(lang, "copy"), b => { copyText(title + "\n" + ref.text); b.querySelector("span").textContent = L(lang, "copied"); }));
    const good = actBtn("check", L(lang, "helpful"), () => feedback(entry, kind, 1, acts, lang));
    const bad = actBtn("x", L(lang, "notHelpful"), () => feedback(entry, kind, -1, acts, lang));
    good.dataset.fb = bad.dataset.fb = "1";
    acts.append(good, bad);
    a.append(acts);

    if (entry) {
      const others = kb.filter(e => e.lang === lang && e.topic === entry.topic && e.id !== entry.id).slice(0, 3);
      if (others.length) { const w = el("div", "also"); w.append(el("span", "lbl", L(lang, "seeAlso")));
        others.forEach(o => { const c = el("button", "chip", o.q); c.type = "button"; c.onclick = () => ask(o.q); w.append(c); }); a.append(w); }
    }
    if (kind === "ai" || (entry && /^(Santé|Hygiène|الصحة|النظافة)$/.test(entry.topic))) a.append(el("p", "fine", L(lang, "fine")));
    if (kind !== "ai") { const art = el("span", "sheet-art"); art.setAttribute("aria-hidden", "true"); a.append(art); }
    $("#thread").append(a);
    return { a, set(txt) { ref.text = txt; fillBody(body, txt, lang); } };
  }

  function feedback(entry, kind, v, acts, lang) {
    S.fb.push({ id: entry ? entry.id : null, kind, v, t: Date.now() }); S.fb = S.fb.slice(-200); store.set("fb", S.fb);
    acts.querySelectorAll("[data-fb]").forEach(b => b.remove());
    acts.append(el("span", "thanks", L(lang, "thanks")));
  }
  function copyText(s) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).catch(() => {});
    else { const ta = el("textarea"); ta.value = s; document.body.append(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); }
  }
  function speak(text, lang, btn) {
    if (!window.speechSynthesis) return toast(L(lang, "noVoice"));
    const label = btn.querySelector("span");
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); btn.setAttribute("aria-pressed", "false"); label.textContent = L(lang, "listen"); return; }
    const voices = speechSynthesis.getVoices();
    if (lang === "ar" && voices.length && !voices.some(v => v.lang.toLowerCase().startsWith("ar"))) return toast(L(lang, "noVoice"), 4000);
    const u = new SpeechSynthesisUtterance(text); u.lang = BCP[lang];
    const done = () => { btn.setAttribute("aria-pressed", "false"); label.textContent = L(lang, "listen"); };
    u.onend = u.onerror = done;
    btn.setAttribute("aria-pressed", "true"); label.textContent = L(lang, "stop");
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }

  function questionCard(text, lang) {                          // la question, en grande carte claire
    asked = text;
    const q = el("div", "bubble paper", text); q.lang = lang; q.dir = lang === "ar" ? "rtl" : "ltr"; $("#thread").append(q); return q;
  }
  let shown = null;                                              // fiche affichée : elle suit la langue choisie en haut
  function openEntry(e) {
    newView("answer"); shown = e;
    const tp = topicOf(e); if (tp) $("#thread").append(banner(tp, false));
    questionCard(e.q, e.lang);
    addSheet({ entry: e, title: e.q, text: e.a, kind: "valid" });
  }

  function showTopic(tp) {
    newView("topic"); curTopic = tp;
    const a = el("section", "topic-view"); a.lang = S.ui; a.dir = S.ui === "ar" ? "rtl" : "ltr";
    a.append(banner(tp, true));
    const list = el("div", "card-list"); list.setAttribute("aria-label", t("topicIntro"));
    tp.ids.forEach((id, i) => { const e = byId[id + "." + S.ui];
      const c = el("button", "qrow"); c.type = "button"; c.style.setProperty("--i", i);
      c.append(ico(FICHE_ICON[id] || tp.icon), el("span", "", e.q), ico("chev"));
      c.onclick = () => ask(e.q); list.append(c); });
    a.append(list); $("#thread").append(a);
  }

  function addNone(text, lang, hits) {
    if (!S.unans.some(u => u.q === text)) { S.unans.push({ q: text, lang, t: new Date().toISOString() }); S.unans = S.unans.slice(-200); store.set("unans", S.unans); }
    const d = el("div", "none paper"); d.lang = lang; d.dir = lang === "ar" ? "rtl" : "ltr";
    d.append(el("h3", "", L(lang, "noneTitle")), el("p", "", L(lang, "noneBody")));
    const maybe = (hits || []).filter(h => h.score >= 3 && h.coverage >= 0.25 && !h.miss).slice(0, 3);       // pistes proches, jamais présentées comme une réponse
    if (maybe.length) {
      const w = el("div", "also"); w.append(el("span", "lbl", L(lang, "didYouMean")));
      maybe.forEach(h => { const c = el("button", "chip", h.entry.q); c.type = "button"; c.onclick = () => ask(h.entry.q); w.append(c); });
      d.append(w);
    }
    const acts = el("div", "acts");
    acts.append(actBtn("health", L(lang, "pickTopic"), () => { goHome(); setTimeout(() => $("#topics").scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth" }), 50); }));
    if (!S.ai) acts.append(actBtn("spark", L(lang, "enableAi"), () => $("#btn-ai").click()));
    d.append(acts); $("#thread").append(d);
    return d;
  }

  // ---------- poser une question ----------
  const BASES = [...new Set(kb.map(e => e.base))];                // les 52 fiches, dans l'ordre (liste donnée à Qwen)
  async function ask(text) {
    text = (text || "").trim(); if (!text) return;
    const fromTopic = view === "topic" ? curTopic : null;
    newView("answer"); hideSugg(); curTopic = fromTopic;          // « retour » ramène à la liste du sujet si on en vient
    let lang = engine.detectLang(text, S.ui);
    const bub = questionCard(text, lang);
    S.recent = [text, ...S.recent.filter(r => r !== text)].slice(0, 8); store.set("recent", S.recent);

    const t0 = performance.now();
    let hits = engine.search(text, { lang, k: 3 });
    if (lang !== "ar" && !(hits[0] && hits[0].confident)) {            // mot isolé ambigu : on essaie l'autre langue latine
      const alt = lang === "fr" ? "en" : "fr", h2 = engine.search(text, { lang: alt, k: 3 });
      if (h2[0] && h2[0].confident) { hits = h2; lang = alt; }
    }
    S.lat.push(performance.now() - t0); S.lat = S.lat.slice(-50);
    const best = hits[0], out = S.ui;                               // la réponse suit TOUJOURS la langue choisie en haut
    const inUi = e => byId[e.base + "." + out] || e;
    let pick = null, kind = "valid";
    if (best && best.confident) pick = best.entry;
    else if (S.ai) {                                                // moteur pas sûr : Qwen comprend la question et choisit la fiche
      const wait = el("p", "note thinking", L(out, "think")); $("#thread").append(wait);
      let id = null; try { id = await llm.route(S.ai, text, lang, BASES.map(b => byId[b + "." + lang].q)); } catch (err) { console.error(err); }
      wait.remove(); if (view !== "answer") return;                 // l'utilisateur est parti entre-temps
      if (id != null) { pick = byId[BASES[id] + "." + lang]; kind = "valid"; }
    }
    if (!pick && best && best.related) { pick = best.entry; kind = "related"; }
    shown = pick;
    if (pick) { const e = inUi(pick); addSheet({ entry: e, title: e.q, text: e.a, kind });
      const tp = topicOf(pick); if (tp) $("#thread").prepend(banner(tp, false)); }
    else if (S.ai) generate(text, out, hits.filter(h => h.score >= 3).slice(0, 2).map(h => inUi(h.entry)));
    else addNone(text, out, hits.map(h => Object.assign({}, h, { entry: inUi(h.entry) })));
    if (matchMedia("(pointer: coarse)").matches) input.blur();
  }

  // ---------- suggestions pendant la frappe ----------
  let sugItems = [], sugSel = -1;
  const sugg = $("#sugg");
  function hideSugg() { sugg.hidden = true; sugItems = []; sugSel = -1; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); }
  function updateSugg() {
    const v = input.value.trim();
    if (v.length < 2) return hideSugg();
    const r = engine.search(v, { lang: engine.detectLang(v, S.ui), k: 4, min: 1, prefix: true }).filter(x => x.score >= 1.5);
    sugItems = r.map(x => x.entry); sugSel = -1; sugg.textContent = "";
    if (!sugItems.length) return hideSugg();
    sugItems.forEach((e, i) => { const li = el("li"); li.id = "sg" + i; li.setAttribute("role", "option"); li.lang = e.lang; li.dir = e.lang === "ar" ? "rtl" : "ltr";
      li.append(el("span", "", e.q), el("small", "", e.topic));
      li.onmousedown = ev => { ev.preventDefault(); input.value = ""; ask(e.q); }; sugg.append(li); });
    sugg.hidden = false; input.setAttribute("aria-expanded", "true");
  }
  input.addEventListener("input", () => { updateSugg(); if (input.value) clearTimeout(typeT); });
  input.addEventListener("keydown", ev => {
    if (sugg.hidden) return;
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      ev.preventDefault(); sugSel = (sugSel + (ev.key === "ArrowDown" ? 1 : -1) + sugItems.length) % sugItems.length;
      [...sugg.children].forEach((li, i) => li.setAttribute("aria-selected", i === sugSel ? "true" : "false"));
      input.setAttribute("aria-activedescendant", "sg" + sugSel);
    } else if (ev.key === "Escape") hideSugg();
  });
  $("#ask").addEventListener("submit", ev => {
    ev.preventDefault();
    if (sugSel >= 0 && sugItems[sugSel]) { const q = sugItems[sugSel].q; input.value = ""; ask(q); return; }
    const v = input.value; input.value = ""; ask(v);
  });

  // ---------- dictée vocale (demande une connexion dans la plupart des navigateurs) ----------
  $("#btn-mic").onclick = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return toast(t("micNone"));
    if (!navigator.onLine) return toast(t("micNet"), 4000);
    const r = new SR(); r.lang = BCP[S.ui]; r.interimResults = false;
    const b = $("#btn-mic"); b.classList.add("live");
    r.onresult = e => { input.value = e.results[0][0].transcript; ask(input.value); input.value = ""; };
    r.onend = r.onerror = () => b.classList.remove("live");
    try { r.start(); } catch (e) { b.classList.remove("live"); }
  };

  // ---------- mode IA optionnel (Qwen2.5 dans le navigateur) ----------
  async function generate(question, lang, facts) {
    enterChat();
    const s = addSheet({ title: question, text: L(lang, "think"), kind: "ai", lang });
    scrollTo(s.a);
    try { await llm.generate(S.ai, question, lang, facts, txt => s.set(txt)); }
    catch (err) { console.error(err); s.set(L(lang, "noneBody")); }
  }
  $("#btn-ai").onclick = async () => {
    if (S.ai) return toast(t("aiOn"));
    const b = $("#btn-ai"), lab = $("#ai-t");
    try {
      llm = llm || await import("./llm.js");
      const cap = await llm.capability();
      if (!cap.ok) return toast(t("noGpu"), 5000);
      if (!confirm(t("aiAsk", cap.mb, cap.cellular))) return;
      b.disabled = true;
      S.ai = await llm.load(cap.model, p => { lab.textContent = Math.round((p.progress || 0) * 100) + "%"; lab.style.display = "inline"; });
      S.aiLabel = cap.label; b.disabled = false; b.dataset.state = "on"; lab.textContent = cap.label; lab.style.display = "inline";
      toast(t("aiOn") + " · " + cap.label);
    } catch (err) { console.error(err); S.ai = null; b.disabled = false; lab.textContent = ""; toast(t("aiFail"), 4500); }
  };

  // ---------- fenêtres : urgence et frugalité ----------
  document.querySelectorAll("dialog").forEach(d => {
    d.addEventListener("click", ev => { if (ev.target === d || ev.target.closest("[data-close]")) d.close(); });
  });
  $("#btn-sos").onclick = () => $("#dlg-sos").showModal();

  async function computeSize() {
    if (sizeCache != null) return sizeCache;
    let tot = 0;
    for (const f of APP_FILES) {
      try {
        const blob = await (await fetch(f)).blob(); let n = blob.size;
        if (window.CompressionStream) n = (await new Response(blob.stream().pipeThrough(new CompressionStream("gzip"))).blob()).size;
        tot += n;
      } catch (e) {}
    }
    return (sizeCache = tot);
  }
  const fmtKb = n => (n / 1024).toFixed(1) + ({ ar: " كيلوبايت", en: " KB", fr: " Ko" })[S.ui];

  async function openMeter() {
    const dl = $("#measures"), cr = $("#criteria"), dlg = $("#dlg-meter");
    const lat = S.lat.length ? S.lat[S.lat.length - 1].toFixed(1) + " / " + (S.lat.reduce((a, b) => a + b, 0) / S.lat.length).toFixed(1) + " ms" : "—";
    const items = [["mNet", String(netReq)], ["mLat", lat], ["mSize", "…"], ["mKb", `${kb.length / 3} × 3 · ${fmtKb(kbBytes)}`]];
    if (performance.memory) items.push(["mMem", (performance.memory.usedJSHeapSize / 1048576).toFixed(0) + ({ ar: " ميغابايت", en: " MB", fr: " Mo" })[S.ui]]);
    dl.textContent = ""; const refs = {};
    items.forEach(([k, v], i) => { const d = el("div"); d.style.setProperty("--i", i); const dd = el("dd", "", v); d.append(el("dt", "", t(k)), dd); dl.append(d); refs[k] = dd; });
    dlg.showModal();
    const gz = fmtKb(await computeSize());
    refs.mSize.textContent = gz;
    cr.textContent = "";
    [["cLight", t("pLight", gz, kb.length / 3)], ["cOffline", t("pOffline", netReq)], ["cAccess", t("pAccess")], ["cImpact", t("pImpact", topics.length)]]
      .forEach(([k, p], i) => { const li = el("li"); li.style.setProperty("--i", i); li.append(ico("check"), el("b", "", t(k)), el("span", "", p)); cr.append(li); });
    renderUnans();
    $("#btn-share").hidden = !navigator.share; $("#btn-install").hidden = !deferredInstall;
  }
  function renderUnans() {
    const row = $("#unans-row"); row.textContent = "";
    row.append(el("span", "", S.unans.length ? String(S.unans.length) : t("empty")));
    if (S.unans.length) {
      const ex = el("button", "btn", t("exportBtn")); ex.type = "button"; ex.onclick = exportUnans;
      const cl = el("button", "btn", t("clearBtn")); cl.type = "button"; cl.onclick = () => { S.unans = []; store.set("unans", S.unans); renderUnans(); };
      row.append(ex, cl);
    }
  }
  function exportUnans() {
    if (!S.unans.length) return toast(t("nothingExport"));
    const blob = new Blob([JSON.stringify(S.unans, null, 1)], { type: "application/json" });
    const a = el("a"); a.href = URL.createObjectURL(blob); a.download = "questions-sans-reponse.json"; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  $("#btn-meter").onclick = openMeter;
  $("#eco").onchange = ev => { S.eco = ev.target.checked; store.set("eco", S.eco); applyUI(); };

  let deferredInstall = null;
  addEventListener("beforeinstallprompt", ev => { ev.preventDefault(); deferredInstall = ev; });
  $("#btn-install").onclick = async () => { if (!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; $("#btn-install").hidden = true; };
  $("#btn-share").onclick = () => navigator.share({ title: "Maluma · معلومة", url: location.href }).catch(() => {});

  // ---------- barre du haut ----------
  $("#btn-home").onclick = goHome;
  $("#btn-back").onclick = () => { if (view === "answer" && curTopic) showTopic(curTopic); else goHome(); };
  $("#btn-lang").onclick = () => { S.ui = { fr: "ar", ar: "en", en: "fr" }[S.ui]; store.set("ui", S.ui); applyUI(); };
  document.querySelectorAll(".js-theme").forEach(b => (b.onclick = () => { S.theme = { auto: "light", light: "dark", dark: "auto" }[S.theme]; store.set("theme", S.theme); applyUI(); toast(b.getAttribute("aria-label")); }));
  document.querySelectorAll(".js-size").forEach(b => (b.onclick = () => { S.size = (S.size + 1) % 3; store.set("size", S.size); applyUI(); }));
  addEventListener("online", renderNet); addEventListener("offline", renderNet);

  // ---------- démarrage ----------
  if ("serviceWorker" in navigator) {
    const c0 = navigator.serviceWorker.controller, had = !!c0 && new URL(c0.scriptURL).pathname.startsWith(new URL("./", location.href).pathname);   // seul NOTRE service worker compte (l'hôte peut en avoir un autre)           // évite de recharger à la toute 1re installation
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (had) location.reload(); });
    navigator.serviceWorker.register("sw.js");
  }
  // ---------- mouvement : léger (≈2 Ko), coupé en mode éco ou si « réduire les animations » ----------
  const motionOK = () => !S.eco && !reduce.matches;
  const root = document.documentElement;
  function splitHero() {                                         // 2e phrase sur sa ligne, fin en couleur ; mot à mot si animations
    const h = $("#hero h1"); if (!h) return;
    const first = h.dataset.lang !== S.ui; h.dataset.lang = S.ui; h.classList.toggle("still", !first);   // l'animation ne rejoue qu'au changement de langue
    const parts = h.textContent.trim().replace(/([.!?؟])\s+/, "$1\u0001").split("\u0001");
    h.textContent = ""; let i = 0;
    parts.forEach((p, k) => {
      const line = el("span", "line"); const words = p.split(/\s+/);
      words.forEach((w, j) => {
        const s = el("span", "w" + (k > 0 && j > 0 ? " hl" : ""), w); s.style.setProperty("--i", i++);
        line.append(s); if (j < words.length - 1) line.append(document.createTextNode(" "));
      });
      h.append(line); if (k < parts.length - 1) h.append(document.createTextNode(" "));
    });
  }
  let bench = null;                                              // latence moyenne mesurée pour de vrai
  function runBench() {
    if (bench != null) return bench;
    const qs = kb.filter(e => e.lang === "fr").slice(0, 20).map(e => e.q);
    const t0 = performance.now();
    qs.forEach(q => engine.search(q, { lang: "fr", k: 3 }));
    return (bench = (performance.now() - t0) / Math.max(qs.length, 1));
  }
  function setMetrics(animate) {
    const targets = [["#m1", netReq, 0], ["#m2", runBench(), 1], ["#m3", kb.length / 3, 0]];
    targets.forEach(([sel, val, dec]) => {
      const n = $(sel); if (!n) return;
      const fmt = v => v.toLocaleString({ ar: "ar-EG", en: "en-US", fr: "fr-FR" }[S.ui], { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (!animate || !motionOK()) { n.textContent = fmt(val); return; }
      const t0 = performance.now(), D = 1100;
      const tick = now => { const p = Math.min((now - t0) / D, 1); n.textContent = fmt(val * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  }
  let io = null, metricsShown = false;
  function observeReveal() {
    if (!("IntersectionObserver" in window) || !motionOK()) { root.classList.remove("rv"); document.querySelectorAll(".reveal").forEach(n => n.classList.add("in")); return; }
    root.classList.add("rv");
    if (io) io.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in"); io.unobserve(e.target);
      if (e.target.classList.contains("how-box") && !metricsShown) { metricsShown = true; setMetrics(true); }
    }), { threshold: 0.25 });
    document.querySelectorAll(".reveal:not(.in)").forEach(n => io.observe(n));
  }
  function initPointer() {
    if (!matchMedia("(pointer: fine)").matches) return;
    let raf = 0, mx = 0, my = 0;
    addEventListener("pointermove", ev => {
      mx = ev.clientX; my = ev.clientY;
      if (raf || !motionOK()) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        root.style.setProperty("--mx", mx + "px"); root.style.setProperty("--my", my + "px");
        root.style.setProperty("--px", (mx / innerWidth - .5).toFixed(3)); root.style.setProperty("--py", (my / innerHeight - .5).toFixed(3));
      });
    }, { passive: true });
    const tiles = $("#tiles");
    tiles.addEventListener("pointermove", ev => {
      const tl = ev.target.closest(".tile"); if (!tl || !motionOK()) return;
      const r = tl.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      tl.style.setProperty("--ry", ((x - .5) * 10).toFixed(1) + "deg"); tl.style.setProperty("--rx", ((.5 - y) * 8).toFixed(1) + "deg");
      tl.style.setProperty("--gx", (x * 100).toFixed(0) + "%"); tl.style.setProperty("--gy", (y * 100).toFixed(0) + "%");
    });
    tiles.addEventListener("pointerout", ev => { const tl = ev.target.closest(".tile"); if (tl) { tl.style.removeProperty("--rx"); tl.style.removeProperty("--ry"); } });
  }
  (function initScroll() {
    const bar = $(".bar"); let raf = 0;
    addEventListener("scroll", () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; bar.classList.toggle("scrolled", scrollY > 8); if (motionOK()) root.style.setProperty("--sy", Math.min(scrollY, 400)); });
    }, { passive: true });
  })();
  $("#ask").addEventListener("submit", () => {                   // l'icône « s'envole »
    const b = $("#btn-send"); b.classList.remove("fly"); void b.offsetWidth; b.classList.add("fly");
    setTimeout(() => b.classList.remove("fly"), 700);
  });
  function afterUI() {
    splitHero(); if (metricsShown || !motionOK()) setMetrics(false);
    if (view === "topic" && curTopic) showTopic(curTopic);       // la liste suit la langue choisie
    else if (view === "answer" && shown && shown.lang !== S.ui && byId[shown.base + "." + S.ui]) { const tp = curTopic; openEntry(byId[shown.base + "." + S.ui]); curTopic = tp; input.value = ""; }
  }
  const _apply = applyUI; applyUI = () => { _apply(); afterUI(); };
  initPointer();
  applyUI(); observeReveal();
  // ---------- intégration dans une autre application (iframe) ----------
  // L'application hôte envoie : {maluma:"ask", text}  ou  {maluma:"alert", kind:"snake"|"heat"|"storm"|…}  ou {maluma:"lang", lang}
  const ALERTS = { snake: "serpent-camp", bite: "morsure", heat: "chaleur", heatsigns: "chaleur-signes", water: "deshydratation", storm: "orage-oued", sand: "tempete-sable",
    lost: "perdu", cold: "froid-nuit", fatigue: "vigilance-fatigue", checklist: "sortie-checklist", sos: "secours-position", sun: "protection-soleil", power: "energie-solaire" };
  const qs = new URLSearchParams(location.search);
  if (qs.get("embed") === "1") {
    root.classList.add("embed");
    const th = qs.get("theme"); if ((th === "dark" || th === "light") && store.get("theme", "auto") === "auto") { S.theme = th; applyUI(); }
    if (qs.get("topics") === "0") root.classList.add("no-topics");   // l'hôte affiche lui-même les sujets
  }
  addEventListener("message", ev => {
    const m = ev.data; if (!m || typeof m !== "object" || ev.source !== parent || !m.maluma) return;
    if (m.maluma === "lang" && (m.lang === "fr" || m.lang === "ar" || m.lang === "en")) { S.ui = m.lang; store.set("ui", S.ui); applyUI(); }
    else if (m.maluma === "ask" && typeof m.text === "string") { input.value = m.text.slice(0, 300); ask(input.value); }
    else if (m.maluma === "alert" && ALERTS[m.kind]) { const e = byId[ALERTS[m.kind] + "." + S.ui]; if (e) { enterChat(); openEntry(e); } }
    else if (m.maluma === "topic" && typeof m.topic === "string") { const tp = topics.find(x => x.fr === m.topic); if (tp) showTopic(tp); }
  });
  if (parent !== window) parent.postMessage({ maluma: "ready", fiches: kb.length / 3,
    topics: topics.map(tp => ({ fr: tp.fr, ar: tp.ar, en: tp.en, n: tp.n, icon: tp.icon, art: tp.art })) }, "*");

  window.__maluma = { ask, S, engine };                             // pratique pour les tests
})();
