/* Moteur de recherche BM25 léger (FR / AR / EN), sans dépendance.
 * Fonctionne dans le navigateur et sous Node.
 * Compréhension des questions (sans toucher aux fiches) :
 *  - expressions et synonymes, y compris dialecte (hassaniya / maghrébin) et mots familiers ;
 *  - arabe : préfixes et suffixes collés (بالماء، اولادي، لدغني) ;
 *  - un mot présent dans le titre ou les mots-clés d'une fiche compte plus qu'un mot cité dans sa réponse. */
(function (root) {
  const STOP = new Set(("le la les un une des de du d l et ou a au aux en dans sur pour par avec sans que qui quoi " +
    "est sont ce cet cette ces je tu il elle on nous vous ils elles mon ma mes ton ta tes son sa ses comment faire " +
    "quel quelle quels quelles y il se si ne pas plus tres" +
    " في من على الى إلى عن مع هو هي ما ماذا كيف هل هذا هذه ان أن" +
    " pouvez peux pouvoir dire savoir svp merci bonjour salut aide aider besoin voudrais veux veut explique expliquer donne donner parle parler" +
    " رجاء فضلك اريد اود اعرف ساعدني مساعده" +
    " me te moi toi lui leur leurs suis es sommes etes ai as avons avez ont fait fais mal bien tout tous faut doit dois" +
    " لا لم لن قد كل ليس اي" +
    " the an of to at for with without and or is are was were be been am do does did how what which who whom why when where can could should would will may might" +
    " i my you your it its we our they their this that these those there here not yes please help need want tell about from by as if than then so too very just have has had get got give make" +
    " depuis hier aujourd demain maintenant toujours souvent beaucoup trop tres encore aussi pendant avant apres chez entre comme quand parce alors autre autres meme cette cela ceci dont vers voici voila quelque quelques plusieurs chaque jour jours ans mois semaine moment fois vraiment peuvent ete avait avais deja jamais rien ici celui celle ceux ainsi donc mais car sous selon" +
    " منذ اليوم امس غدا الان دائما كثيرا جدا ايضا بين عند كان كانت يكون هناك هنا ذلك تلك بعد قبل او ثم لكن" +
    // dialecte et formules sans contenu
    " شنهو اشنهو شنو اشنو واش كيفاش وين فين ندير نعمل نفعل ادير نسوي افعل نفعلو بزاف برشا ياسر عندو عندها عندي عندك معايا معاي راه راني هاذ هذي ذا هاد شي حاجه بسرعه" +
    " اني انا انت مصاب مصابه تخلص يخلص تكمل يكمل يوقف توقف جات جاتني جاني وصلتني اجعل نجعل ياكل تاكل شب امراتي زوجتي مرتي راجلي" +
    " qu ca ça truc chose choses quoi est-ce dois-je peut-on faut-il svp stp vite tellement commence commencer fort forte arrive arriver arrivons supporter supporte" +
    " dit importe plein collegue copain copine ami amie astuce astuces avoir vu vue vois voir cote presque consommation garde" +
    " علاج نعالج اعالج عالج" +
    " autour know knowing" +
    " im ive dont cant whats keep tips way ways something thing things in on saw seen caught").split(/\s+/));

  function normalize(s) {
    return s.toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")          // accents latins
      .replace(/[ً-ٰٟـ]/g, "")                // tashkeel + tatweel
      .replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[’`]/g, "'")
      .replace(/[،؛؟٪۔]/g, " ");                            // ponctuation arabe : sinon « البيت؟ » reste collé au mot
  }
  const isAr = t => /[؀-ۿ]/.test(t);

  function stem(t) {
    if (/^[؀-ۿ]+$/.test(t)) {                           // arabe : retire "ال" et "و"
      if (t.length > 4 && t.startsWith("ال")) t = t.slice(2);
      if (t.length >= 4 && t.endsWith("ي")) t = t.slice(0, -1);        // « طفلي » -> « طفل »
      if (t.length > 4 && t.startsWith("و")) t = t.slice(1);
      return t;
    }
    if (/^coupur/.test(t)) return "coupur";                    // « coupure » ne doit pas devenir « coup » (coup de chaleur)
    if (t.length > 4) t = t.replace(/(s|x)$/, "");               // pluriels français / anglais
    if (t.length > 5) t = t.replace(/(ing|ed)$/, "");            // anglais : bleeding -> bleed
    if (t.length > 4) t = t.replace(/(ure|ee|es|er|ez|e)$/, "");  // brûlé / brûlée / brûler / brûlure -> brul
    return t;
  }

  // ---------- expressions : remplacées avant le découpage en mots ----------
  // [expression normalisée (regex), remplacement]. Le remplacement emploie le vocabulaire des fiches.
  const PHRASES = [
    // français
    [/\bd'?\s?ou (vient|viennent|provient)\b/g, " pourquoi "], [/\bc'?est du a quoi\b/g, " pourquoi "],
    [/\ba cause d(e|u|es)\b/g, " "], [/\b(suis|s'est|se|me|m'|t'es|s'|est) ?coupee?s?\b/g, " coupure "],
    [/\barreter (d'|de )?allaiter\b/g, " sevrage allaitement "], [/\bla courante\b/g, " diarrhee "],
    [/\b(3[89]|4[0-2])([.,]\d)? ?(°c?|degres?|de (temperature|fievre))/g, " fievre "], [/\b(l'?\s?)?eau monte\b/g, " inondation "],
    [/\bsupporter (la )?(canicule|chaleur)\b/g, " proteger canicule "],
    [/\b(dit n'?\s?importe quoi|delire|divague|ne sait plus ou il est)\b/g, " confusion "], [/\bmal (a la|au) ventre\b/g, " ventre "],
    [/\bmanque d'?\s?eau\b/g, " deshydratation "], [/\beau (sale|trouble|douteuse)\b/g, " eau potable purifier "],
    [/\bboire sans danger\b/g, " eau potable "], [/\bcoups? de soleil\b/g, " protection soleil brulure "],
    [/\btombe(r)? dans les pommes\b/g, " malaise "], [/\bperdu connaissance\b/g, " malaise "],
    [/\bau volant\b/g, " somnolence conduite "], [/\ben conduisant\b/g, " somnolence conduite "],
    [/\byeux jaunes\b/g, " jaunisse "], [/\bmettre de l'?\s?argent de cote\b/g, " epargne "],
    [/\bfaire des economies\b/g, " epargne "], [/\b(se vide|se decharge)\b/g, " autonomie "],
    [/\bforfait (internet|data)\b/g, " donnees mobiles "], [/\bmal de tete\b/g, " maux tete "],
    // anglais
    [/\bheat ?wave\b/g, " heatwave "], [/\b(very )?hot (days?|weather)\b/g, " heatwave "], [/\bhigh (temperature|temp)\b/g, " fever "], [/\bwatery stools?\b/g, " diarrhea "],
    [/\bthe runs\b/g, " diarrhea "], [/\bpassed out\b/g, " faint "], [/\bat the wheel\b/g, " drowsy driving "],
    [/\bfalling asleep\b/g, " drowsy "], [/\buse less\b/g, " save "], [/\bput money aside\b/g, " savings "],
    [/\bdust ?storm\b/g, " sandstorm "], [/\bstore (drinking )?water\b/g, " water storage container "],
    // arabe (forme normalisée)
    [/الماء دخل/g, " فيضان "], [/دخل الماء/g, " فيضان "], [/طاح من (الحر|الشمس)/g, " ضربه شمس اغماء "],
    [/(الحر|الحراره) الشديد[هة]?/g, " موجه حر "], [/ضربه الشمس/g, " ضربه شمس "],
    [/حرار(ته|تها|تي|ه) (مرتفعه|عاليه|طالعه)/g, " حمي "],
    [/(^| )(ضعت|تهت|ضايع|ضايعه|تايه|تايهه|تلفت)(?= |$)/g, " تايه فقدت اتجاه "],   // « je suis perdu » : perdu + direction perdue
  ];
  function rewrite(q) { let s = " " + normalize(q) + " "; PHRASES.forEach(([re, to]) => (s = s.replace(re, to))); return s; }

  // ---------- synonymes : mot de la question -> mots des fiches ----------
  // Chaque ligne : « variantes > mots des fiches ». Comparaison après normalisation et racinisation.
  const SYN_SRC = `
    courante chiasse > diarrhee
    evanoui evanouie evanouissement evanouir syncope > malaise vertige
    insolation > chaleur
    tente bivouac campement > camp
    paume paumee egare egaree > perdu
    endors endormir somnole somnoler > somnolence vigilance
    epuise epuisee crevé creve > epuisement fatigue
    pipi > urine
    emporter emmener prendre affaires materiel > paquetage materiel
    gaspiller gaspillage > economiser
    fertile > fertilite
    couteau lame > coupure
    saigne saigner saignent saignait > saignement saigne
    brulant brulante > chaude
    concentrer > concentration
    dormi dormir dors > sommeil
    allume allumer allumes > chauffage
    indoors inside > closed
    strong > good
    مخزون المخزون > تخزين
    خصبه خصب > خصوبه
    مطبخ المطبخ > بيت
    pleuvoir pleut > pluie
    confus confuse confused > confusion
    bebe bebes > enfant bebe
    baby babies infant > child baby
    رضيع رضيعه > طفل رضيع
    رمل الرمل > رمال
    يغطي يغزو يزحف > زحف
    allaiter > allaitement
    sevrer > sevrage
    rechaud brasero > charbon braise
    nourrisson nourrissons gamin gamins gosse gosses fils fille enfants > enfant
    palu > paludisme
    moustiques > moustique
    chameaux dromadaire dromadaires > chameau
    chevres > chevre
    moutons brebis > mouton
    fievreux > fievre
    sabel sabble > sable
    temp > temperature
    pee peeing > urine
    collapsed collapse fainted > faint
    sleepy > drowsy
    kid kids son daughter children toddler > child
    runs > diarrhea
    sunburnt > sunburn
    freezing > cold
    lost > lost
    gear stuff > gear equipment
    zap zapped > shock
    حنش حيه حيات افاعي افعي > ثعبان
    لدغني لدغتني لدغه لدغته > لدغه
    عضني عضته عضتني > عضه لدغه
    طاح طايح سقط اغمي غمي اغمي عليه > اغماء دوخه
    تهت ضعت ضايع تايه تلفت > تائه ضائع
    سخانه سخونيه سخون > حمي سخونه
    السخون الساخن سخونه > ساخن
    بوصفير صفير > يرقان التهاب الكبد
    نحيف نحيفه ضعيف رقيق > نحافه سوء التغذيه
    سوس > حشرات
    زرع > حبوب
    فلوس دراهم اواق > مال اموال
    ادخر نحوش نجمع > ادخار
    نوفر اوفر يوفر نقتصد اقتصد > توفير
    اواني اناء انيه > اناء
    تغطيه نغطي غطي > غطاء
    ينزف نزف تنزف > نزيف
    eveille eveiller reveille eveil > vigilance
    pirate pirater > piratage
    reduire diminuer limiter > economiser
    inonde inondee > inondation
    rehydrater rehydratation > hydratation deshydratation
    orienter > orientation
    transmitted transmit spread catch > transmission
    malnourished undernourished > malnutrition
    covering covers cover bury burying > invades
    kitchen > house
    heatstroke > stroke heat
    saving > savings
    اذاكر نذاكر نراجع اراجع ذاكر > مراجعه دراسه
    بلاستيكيه البلاستيكيه > بلاستيك
    دار الدار منزل > بيت
    تقطير بالتقطير > بالتنقيط
    نطعم اطعم نلقح > تطعيم لقاح
    تحرقت احترقت انحرقت > حرق
    جرحت انجرحت > جرح
    سكين موس > جرح قطع
    اسعاف الاسعاف > نجده
    عيني عيوني > عيون
    جلدي > جلد
    تعبان تعبانه عيان عيانه > تعب
    نركز اركز > تركيز
    اولادي اولاد ولدي ولد بنتي بنت وليدي طفلي > طفل
    ابل الابل جمل جمال ناقه > ابل
    نحمل احمل ناخذ اخذ > تحضير معدات
    ناموس الناموس > بعوض
    انقي ننقي نصفي > تصفيه تعقيم
    موبايل تلفون تيليفون > هاتف
    الانترنت انترنت كونيكسيون > انترنت
    نحسب احسب > حساب
    نحفظ احفظ > حفظ
    نتجنب اتجنب نتفادي اتفادي > تجنب
    نحمي > احمي حمايه
    نتحمل > حمايه
  `;
  const SYN = {};
  SYN_SRC.trim().split("\n").forEach(line => {
    const [from, to] = line.split(">").map(s => s.trim()); if (!from || !to) return;
    const target = to.split(/\s+/).map(w => stem(normalize(w)));
    from.split(/\s+/).forEach(w => { const k = stem(normalize(w)); SYN[k] = (SYN[k] || []).concat(target); });
  });

  // Mots de danger immédiat (après racinisation)
  const URGENT = new Set(("serpent vipere scorpion morsure piqure venin sang saigne saignement feu incendie fumee noyade " +
    "snake viper scorpion bite sting venom blood bleeding fire smoke " +
    "ثعبان افعي عقرب لدغه عضه سم دم نزيف حريق نار دخان").split(" ").map(w => stem(normalize(w))));

  // Verbes très généraux (« apprendre à nager » ne doit pas mener à la fiche « apprendre à lire »)
  const GENERIC = new Set("apprendre apprend learn learning تعلم نتعلم اتعلم utiliser use using".split(" ").map(w => stem(normalize(w))));

  // Mots de contexte (qui, où) : ils précisent la question mais n'en sont pas le sujet
  const CONTEXT = new Set(("enfant enfants bebe nourrisson fils fille femme homme maison famille " +
    "child children kid kids baby infant son daughter woman man home house family " +
    "طفل اطفال اولاد ولد بنت رضيع امراه رجل بيت دار منزل عائله").split(" ").map(w => stem(normalize(w))));

  // Type de question : le sujet seul ne suffit pas (« causes de la diarrhée » != « que faire en cas de diarrhée »)
  const INTENT = {
    cause: "cause causes pourquoi provoque provoquee origine why reason reasons سبب اسباب لماذا يسبب تسبب علاش",
    prevention: "eviter prevenir prevention proteger protection empecher avoid prevent protect تجنب وقايه الوقايه حمايه منع احمي نحمي يحمي نتجنب اتجنب نتفادي اتفادي نتقي",
    symptome: "symptome symptomes signe signes reconnaitre symptom symptoms sign signs recognize recognise اعراض علامات علامه"
  };
  const INTENT_OF = {};
  Object.keys(INTENT).forEach(k => INTENT[k].split(" ").forEach(w => (INTENT_OF[w] = k)));
  const INTENT_TOK = new Set(tokenize(Object.values(INTENT).join(" ")));
  function intentOf(query) {
    const ws = rewrite(query).split(/[^a-z0-9؀-ۿ]+/);
    for (const w of ws) { const k = INTENT_OF[w] || (w.length >= 4 && INTENT_OF[w.slice(1)]); if (k) return k; }
    return null;                                  // pas d'intention précise : « que faire / comment »
  }

  function tokenize(s) {
    return normalize(s).split(/[^a-z0-9؀-ۿ]+/)
      .filter(t => t.length > 1 && !STOP.has(t)).map(stem);
  }

  // arabe : formes possibles d'un mot collé (préfixes و ف ب ل ك ال…, suffixes ها هم ي نا…)
  const AR_PRE = ["وال", "بال", "فال", "كال", "لل", "ال", "و", "ف", "ب", "ل", "ك", "س", "ن", "ي", "ت", "ا"];
  const AR_SUF = ["هما", "كم", "هم", "هن", "ها", "نا", "ني", "تي", "وا", "ات", "ون", "ين", "ان", "ه", "ك", "ي", "ت"];
  function arForms(t) {
    const out = new Set();
    const pre = [t]; AR_PRE.forEach(p => { if (t.startsWith(p) && t.length - p.length >= 2) pre.push(t.slice(p.length)); });
    pre.forEach(w => { out.add(w); AR_SUF.forEach(s => { if (w.endsWith(s) && w.length - s.length >= 2) out.add(w.slice(0, -s.length)); }); });
    out.delete(t); return [...out];
  }

  function Engine(kb) {
    this.kb = kb;
    this.docs = kb.map(e => tokenize([e.q, e.q, e.keywords || "", e.a].join(" ")));
    this.head = kb.map(e => new Set(tokenize(e.q + " " + (e.keywords || ""))));   // titre + mots-clés
    this.qIntent = kb.map(e => intentOf(e.q));     // l'intention exprimée par la question de la fiche elle-même (« signes… », « pourquoi… »)
    // un index par langue : le vocabulaire et les fréquences d'une langue ne doivent pas fausser les autres
    this.idx = {};
    this.docs.forEach((d, i) => ["*", kb[i].lang].forEach(l => {
      const x = this.idx[l] || (this.idx[l] = { df: {}, n: 0, len: 0 });
      x.n++; x.len += d.length; new Set(d).forEach(t => (x.df[t] = (x.df[t] || 0) + 1));
    }));
    Object.keys(this.idx).forEach(l => (this.idx[l].avg = this.idx[l].len / (this.idx[l].n || 1)));
  }

  // vrai si les deux mots diffèrent d'au plus 1 caractère (faute de frappe)
  function near(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++d > 1) return false;
      if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; }
    }
    return d + (a.length - i) + (b.length - j) <= 1;
  }

  // Chaque mot de la question devient un groupe d'alternatives (synonymes, formes arabes, fautes de frappe)
  // `sure` : le mot est connu tel quel, ou par un synonyme / une forme arabe (pas seulement « corrigé »)
  Engine.prototype.expand = function (tokens, prefix, df) {
    const vocab = Object.keys(df);
    return tokens.map(t => {
      const alt = new Set();
      if (df[t]) alt.add(t);
      (SYN[t] || []).forEach(s => df[s] && alt.add(s));
      if (!alt.size && isAr(t)) arForms(t).forEach(f => { if (df[f]) alt.add(f); (SYN[f] || []).forEach(s => df[s] && alt.add(s)); });
      const sure = alt.size > 0;
      if (!alt.size && prefix && t.length >= 3) vocab.filter(v => v.startsWith(t)).forEach(v => alt.add(v));       // « hépat » -> « hépatite »
      if (!alt.size && t.length >= 5 && !isAr(t)) vocab.filter(v => v.length >= 5 && near(t, v)).forEach(v => alt.add(v));   // fautes de frappe (latin ; en arabe, 1 lettre change souvent le sens : عاصمة / عاصفة)
      const g = alt.size ? [...alt] : [t]; g.sure = sure; return g;
    });
  };

  Engine.prototype.search = function (query, opts) {
    opts = opts || {};
    const k1 = 1.4, b = 0.75, X = this.idx[opts.lang] || this.idx["*"], df = X.df, N = X.n * 2;   // N doublé : calibrage conservé depuis la version à deux langues (seuils de confiance)
    const toks = tokenize(rewrite(query)).filter(t => !(INTENT_TOK.has(t) || (t.length >= 4 && isAr(t) && INTENT_TOK.has(t.slice(1)))));
    const groups = this.expand(toks, opts.prefix, df);
    if (!groups.length) return [];
    // mot précis que la base ne connaît pas du tout, même après synonymes et formes arabes
    const strong = groups.map((g, gi) => !g.sure && toks[gi].length >= (isAr(toks[gi]) ? 4 : 5));
    const generic = toks.map(t => GENERIC.has(t));      // verbe très général : compte dans le score, pas comme preuve du sujet
    const want = intentOf(query);
    const res = this.docs.map((d, i) => {
      if (opts.lang && this.kb[i].lang !== opts.lang) return { i, s: 0, cov: 0, miss: 0 };
      const tf = {}, head = this.head[i];
      d.forEach(t => (tf[t] = (tf[t] || 0) + 1));
      let s = 0, hit = 0, miss = 0, headHit = 0;
      groups.forEach((g, gi) => {
        let best = 0, inHead = false;                   // pour une variante corrigée, on garde la meilleure alternative
        g.forEach(t => {
          if (!tf[t]) return;
          const idf = Math.log(1 + (N - df[t] + 0.5) / (df[t] + 0.5));
          let v = idf * (tf[t] * (k1 + 1)) / (tf[t] + k1 * (1 - b + b * d.length / X.avg));
          if (head.has(t)) inHead = true; else v *= 0.55;   // cité seulement dans la réponse : indice faible
          if (URGENT.has(t)) v *= 1.4;                       // danger immédiat : prioritaire si la phrase mélange deux sujets
          else if (CONTEXT.has(t)) v *= 0.5;                 // « pour qui / où » : utile, mais ce n'est pas le sujet
          best = Math.max(best, v);
        });
        if (best > 0) { s += best; if (!generic[gi]) { hit++; if (inHead) headHit++; } }
        if (strong[gi]) miss++;                       // mot précis inconnu de la base : il reste suspect
      });
      const have = this.kb[i].intent || "action", qi = this.qIntent[i];
      // sans intention précise (« que faire… »), une fiche de prévention reste acceptable mais passe après
      const ok = have === "info" || (want ? have === want || qi === want : have !== "cause" && have !== "symptome");
      if (want && (have === want || qi === want)) s *= 1.5; else if (want && have === "info") s *= 1.2; else if (!ok) s *= 0.5;
      else if (!want && (have === "prevention" || qi)) s *= 0.85;   // question générale : la fiche « que faire » passe avant « signes / causes / prévention »
      return { i, s, cov: hit / groups.length, miss, headHit, mismatch: !ok };
    }).filter(r => r.s > 0).sort((a, c) => c.s - a.s);
    const top = res.slice(0, opts.k || 3).map(r => ({
      entry: this.kb[r.i], score: r.s, coverage: r.cov, mismatch: r.mismatch, miss: r.miss,
      related: r.mismatch && r.s >= 2 && r.cov >= 0.3 && r.headHit > 0,     // bon sujet, mais pas le type d'information demandé
      // peu de mots reconnus, aucun mot du titre ou des mots-clés, ou un mot précis ignoré -> on ne prétend pas savoir
      confident: !r.mismatch && r.headHit > 0 && r.s >= (opts.min || 3) && ((r.miss === 0 ? r.cov >= 0.5 : r.cov >= 0.6) || (r.miss === 0 && r.s >= 6.5 && r.cov >= 0.3))
    }));
    // deux fiches de sujets différents presque à égalité : on propose les deux au lieu de choisir au hasard
    if (top[0] && top[1] && top[0].confident && top[1].score >= 0.85 * top[0].score && !top[1].mismatch
        && top[0].entry.base && top[1].entry.base && top[0].entry.topic !== top[1].entry.topic) { top[0].confident = false; top[0].ambiguous = true; }
    return top;
  };

  const EN_W = new Set("the is are was what how do does can i my you your to of in and or for with when where why which should if it be have has at from after before not about this that there help".split(" "));
  const FR_W = new Set("le la les un une des du de et est sont que qui quoi comment pour avec sans dans sur je mon ma mes tu il elle nous vous quand ou pourquoi quel quelle ce cette en au aux ne pas faire dois peux puis".split(" "));
  // Arabe, français ou anglais. Si le texte est ambigu (« snake », « diarrhee »), on prend la langue préférée.
  Engine.detectLang = (q, prefer) => {
    if (/[؀-ۿ]/.test(q)) return "ar";
    if (/[àâçéèêëîïôùûüœ]/i.test(q)) return "fr";
    let en = 0, fr = 0;
    q.toLowerCase().split(/[^a-z']+/).forEach(w => { if (EN_W.has(w)) en++; if (FR_W.has(w)) fr++; });
    return en > fr ? "en" : fr > en ? "fr" : (prefer === "en" ? "en" : "fr");
  };
  // Variante plus sûre quand le texte ne contient aucun petit mot repère : on compte les mots connus dans chaque langue
  Engine.prototype.detectLang = function (q, prefer) {
    const l = Engine.detectLang(q, prefer);
    if (l === "ar" || /[àâçéèêëîïôùûüœ]/i.test(q)) return l;
    let en = 0, fr = 0;
    q.toLowerCase().split(/[^a-z']+/).forEach(w => { if (EN_W.has(w)) en++; if (FR_W.has(w)) fr++; });
    if (en !== fr) return l;
    const toks = tokenize(rewrite(q)), E = this.idx.en ? this.idx.en.df : {}, F = this.idx.fr ? this.idx.fr.df : {};
    toks.forEach(t => { if (E[t] || (SYN[t] || []).some(s => E[s])) en++; if (F[t] || (SYN[t] || []).some(s => F[s])) fr++; });
    return en > fr ? "en" : fr > en ? "fr" : l;
  };
  Engine.tokenize = tokenize;
  Engine.intentOf = intentOf;

  if (typeof module !== "undefined") module.exports = Engine; else root.Engine = Engine;
})(this);
