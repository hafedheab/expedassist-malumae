// ============ ExpedAssist – Navigation & Interactions ============
const APP_PAGES = ['dashboard','health','environment','map','robots','tasks','data','notifications','emergency'];
const app = document.getElementById('app');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Arabic / French localization ---------- */
const translations = new Map(Object.entries({
  'الرئيسية': 'Accueil',
  'الصفحة الرئيسية': 'Page d’accueil',
  'المهمة': 'Mission',
  'تسجيل الدخول': 'Se connecter',
  'المساعد الرقمي': 'L’assistant numérique',
  'للمستكشف في': 'pour les explorateurs en',
  'الظروف القاسية': 'conditions extrêmes',
  'مراقبة • وقاية • مساعدة • قرار': 'Surveillance • prévention • assistance • décision',
  'ابدأ رحلتك': 'Commencer l’aventure',
  'اكتشف المهمة': 'Découvrir la mission',
  'إنشاء حساب جديد': 'Créer un compte',
  'البريد الإلكتروني': 'Adresse e-mail',
  'كلمة المرور': 'Mot de passe',
  'تأكيد كلمة المرور': 'Confirmer le mot de passe',
  'تذكرني': 'Se souvenir de moi',
  'نسيت كلمة المرور؟': 'Mot de passe oublié ?',
  'أو': 'ou',
  'متابعة عبر Google': 'Continuer avec Google',
  'متابعة عبر Apple': 'Continuer avec Apple',
  'ليس لديك حساب؟': 'Vous n’avez pas de compte ?',
  'إنشاء حساب': 'Créer un compte',
  'إنشاء الحساب': 'Créer le compte',
  'لديك حساب بالفعل؟': 'Vous avez déjà un compte ?',
  'الاسم الكامل': 'Nom complet',
  'إعداد الملف الشخصي': 'Configurer le profil',
  'معلومات شخصية': 'Informations personnelles',
  'التفضيلات': 'Préférences',
  'نوع المستخدم': 'Type d’utilisateur',
  'مستكشف / باحث': 'Explorateur / chercheur',
  'عالم': 'Scientifique',
  'مرشد': 'Guide',
  'هدف المهمة': 'Objectif de la mission',
  'استكشاف علمي': 'Exploration scientifique',
  'تدريب': 'Formation',
  'بحث وإنقاذ': 'Recherche et sauvetage',
  'مدة المهمة': 'Durée de la mission',
  '121 يوم': '121 jours',
  '60 يوم': '60 jours',
  '30 يوم': '30 jours',
  'متابعة': 'Continuer',
  'العودة إلى الرئيسية': 'Retour à l’accueil',
  'المستكشف': 'explorateur',
  'حساب تجريبي محفوظ في هذا المتصفح فقط': 'Compte de démonstration enregistré uniquement dans ce navigateur',
  'تسجيل الخروج': 'Se déconnecter',
  'مرحباً بك،': 'Bienvenue,',
  'هذا الحساب مسجل مسبقًا. سجل الدخول بدلًا من إنشاء حساب جديد.': 'Ce compte existe déjà. Connectez-vous au lieu d’en créer un nouveau.',
  'يرجى إدخال الاسم الكامل.': 'Veuillez saisir votre nom complet.',
  'كلمتا المرور غير متطابقتين.': 'Les mots de passe ne correspondent pas.',
  'تعذر التحقق من الحسابات المحفوظة. امسح بيانات الموقع ثم حاول مجددًا.': 'Impossible de vérifier les comptes enregistrés. Effacez les données du site puis réessayez.',
  'تعذر قراءة بيانات الحساب. امسح بيانات الموقع ثم أعد المحاولة.': 'Impossible de lire les données du compte. Effacez les données du site puis réessayez.',
  'البريد الإلكتروني أو كلمة المرور غير صحيحة.': 'Adresse e-mail ou mot de passe incorrect.',
  'يرجى تسجيل الدخول أولًا.': 'Veuillez d’abord vous connecter.',
  'اكتمل إعداد الملف.': 'Votre profil est configuré.',
  'تم تسجيل الخروج.': 'Vous êtes déconnecté.',
  'تسجيل الدخول الاجتماعي غير مفعّل في هذا النموذج.': 'La connexion sociale n’est pas activée dans cette démonstration.',
  'ميزة استعادة كلمة المرور غير مفعّلة في هذا النموذج.': 'La récupération du mot de passe n’est pas activée dans cette démonstration.',
  'تعذر إكمال العملية. تحقق من إعدادات المتصفح وحاول مرة أخرى.': 'Impossible de terminer l’opération. Vérifiez les paramètres du navigateur et réessayez.',
  'تم إنشاء الحساب. سجّل الدخول للمتابعة.': 'Compte créé. Connectez-vous pour continuer.',
  'مرحبًا بعودتك.': 'Bon retour.',
  'لوحة القيادة': 'Tableau de bord',
  'صحتي': 'Ma santé',
  'البيئة والطقس': 'Environnement et météo',
  'الخريطة': 'Carte',
  'الروبوتات': 'Robots',
  'المهام': 'Tâches',
  'البيانات': 'Données',
  'الإشعارات': 'Notifications',
  'الطوارئ': 'Urgences',
  'المساعد معلومة': 'Assistant Maluma',
  'نصائح معلومة: الحرارة': 'Conseils Maluma : chaleur',
  'علامات ضربة الشمس وما يجب فعله، دون اتصال بالإنترنت.': 'Signes du coup de chaleur et conduite à tenir, sans Internet.',
  'مساعد معلومة (يعمل دون إنترنت)': 'Assistant Maluma (fonctionne sans Internet)',
  'ماذا أفعل أثناء العاصفة الرملية؟': 'Que faire pendant la tempête de sable ?',
  'كيف أطلب النجدة؟': 'Comment appeler les secours ?',
  'أنا تائه': 'Je suis perdu',
  'مرحباً بك، المستكشف': 'Bienvenue, explorateur',
  'مهمة: "وحدي في ناميب"': 'Mission : « Seul dans le Namib »',
  'المحسوسة 67°C': 'Ressenti : 67 °C',
  'نبض القلب': 'Fréquence cardiaque',
  'الترطيب': 'Hydratation',
  'الترطيب (%)': 'Hydratation (%)',
  'ترطيب': 'Hydratation',
  'طاقة': 'Énergie',
  'الطاقة': 'Énergie',
  'تقدم المهمة': 'Progression de la mission',
  'خطر ارتفاع الحرارة': 'Risque de surchauffe',
  'درجة الحرارة مرتفعة ومستوى الترطيب منخفض. ننصح بالراحة وشرب الماء.': 'La température est élevée et le niveau d’hydratation est bas. Reposez-vous et buvez de l’eau.',
  'إشعار': 'Notification',
  'درجة الحرارة': 'Température',
  'مستوى الترطيب': 'Niveau d’hydratation',
  'مستوى التعب': 'Niveau de fatigue',
  'متوسط': 'Modéré',
  'خطر حراري': 'Risque thermique',
  'مؤشرات ارتفاع حرارة الجسم. خفف النشاط واشرب الماء.': 'Signes de hausse de la température corporelle. Réduisez votre activité et buvez de l’eau.',
  'الطقس': 'Météo',
  'الرياح': 'Vent',
  'الرطوبة': 'Humidité',
  'التوقعات': 'Prévisions',
  'الضغط': 'Pression',
  'الخريطة والموقع': 'Carte et position',
  'المخيم الرئيسي': 'Camp principal',
  'موقعي': 'Ma position',
  'المسافة': 'Distance',
  'الارتفاع': 'Altitude',
  'الروبوتات والطائرات': 'Robots et drones',
  'QrX16 (مهمة لوجيستيك)': 'QrX16 (logistique)',
  'CH2019 (مراقبة)': 'CH2019 (surveillance)',
  'جاهز · متصل': 'Prêt · connecté',
  'البطارية': 'Batterie',
  'الاتصال': 'Connexion',
  'جيد': 'Bonne',
  'الحمولة': 'Charge utile',
  'التحكم في الروبوت': 'Contrôler le robot',
  'تقرير الحالة': 'Rapport d’état',
  'المهام وقائمة التحقق': 'Tâches et liste de contrôle',
  'اليوم': 'aujourd’hui',
  '15 ديسمبر 2019': '15 décembre 2019',
  'تحقق من المعدات': 'Vérifier l’équipement',
  'تجهيز الروبوت QrX16': 'Préparer le robot QrX16',
  'مراجعة مخزون الماء والطاقة': 'Vérifier les réserves d’eau et d’énergie',
  'تسجيل ملاحظات بيئية': 'Consigner les observations environnementales',
  'إرسال التقرير اليومي': 'Envoyer le rapport quotidien',
  'إضافة مهمة جديدة': 'Ajouter une tâche',
  'اكتب اسم المهمة': 'Saisissez le nom de la tâche',
  'يرجى إدخال اسم المهمة.': 'Veuillez saisir le nom de la tâche.',
  'إضافة': 'Ajouter',
  'التقارير والبيانات': 'Rapports et données',
  'توليد تقرير المهمة': 'Générer le rapport de mission',
  'إشعارات': 'Notifications',
  'الكل': 'Tout',
  'أمني': 'Sécurité',
  'بيئي': 'Environnement',
  'صحي': 'Santé',
  'تحذير: حرارة مرتفعة': 'Alerte : température élevée',
  'درجة الحرارة المحسوسة (67°C)': 'Température ressentie (67 °C)',
  'تم فحص الروبوت QrX16': 'Le robot QrX16 a été inspecté',
  'جميع الأنظمة تعمل بشكل جيد.': 'Tous les systèmes fonctionnent correctement.',
  'تغير في حالة الطقس': 'Changement des conditions météo',
  'زيادة سرعة الرياح إلى 32 km/h.': 'La vitesse du vent a atteint 32 km/h.',
  'مسح الكل': 'Tout effacer',
  'لا توجد إشعارات': 'Aucune notification',
  'حالة طارئة': 'Urgence',
  'تم رصد كارثة محتملة': 'Un danger potentiel a été détecté',
  'عاصفة رملية شديدة': 'Forte tempête de sable',
  'الوصول خلال: 12 دقيقة': 'Arrivée dans : 12 minutes',
  'الإجراءات الموصى بها': 'Actions recommandées',
  'اتجه فوراً إلى المخيم أو منطقة آمنة.': 'Rejoignez immédiatement le camp ou une zone sûre.',
  'ثبت المعدات وتغطيتها.': 'Sécurisez et couvrez l’équipement.',
  'تواصل مع فريق الدعم.': 'Contactez l’équipe d’assistance.',
  'إرسال نداء استغاثة (SOS)': 'Envoyer un appel de détresse (SOS)',
  'تواصل عبر القمر الصناعي': 'Communiquer par satellite',
  'إعدادات الوصول': 'Accessibilité',
  'وضع القفازات والتباين العالي: متوقف': 'Mode gants et contraste élevé : désactivé',
  'وضع القفازات والتباين العالي: يعمل': 'Mode gants et contraste élevé : activé',
  'حالة الاتصال': 'État de la connexion',
  'متصل': 'Connecté',
  'متصل بالشبكة': 'Connecté au réseau',
  'قمر صناعي': 'Satellite',
  'بلا اتصال': 'Hors ligne',
  'نسخ الإحداثيات': 'Copier les coordonnées',
  'مشاركة الموقع': 'Partager la position',
  'الإحداثيات المعروضة ثابتة للعرض التجريبي، وليست موقعاً حياً.': 'Les coordonnées affichées sont fixes pour la démonstration et ne représentent pas une position en temps réel.',
  'نسخ الإحداثيات ومشاركتها': 'Copier et partager les coordonnées',
  'تم نسخ الإحداثيات.': 'Coordonnées copiées.',
  'تعذر نسخ الإحداثيات.': 'Impossible de copier les coordonnées.',
  'تمت مشاركة الموقع.': 'Position partagée.',
  'تعذر مشاركة الموقع.': 'Impossible de partager la position.',
  'تم نسخ الإحداثيات لأن المشاركة غير متاحة.': 'Coordonnées copiées car le partage n’est pas disponible.',
  'سجل أحداث الطوارئ': 'Journal des événements d’urgence',
  'يُحفظ هذا السجل محلياً في هذا المتصفح.': 'Ce journal est enregistré localement dans ce navigateur.',
  'تنزيل تقرير الحادث': 'Télécharger le rapport d’incident',
  'لم تُسجل أحداث بعد.': 'Aucun événement enregistré.',
  'تم رصد كارثة محتملة': 'Danger potentiel détecté',
  'تم إرسال نداء SOS مع الموقع.': 'Appel SOS envoyé avec la position.',
  'تم تسجيل طلب نداء SOS.': 'Demande d’appel SOS enregistrée.',
  'تم تسجيل طلب SOS في السجل التجريبي؛ لا يُرسل اتصالاً فعلياً.': 'Demande SOS enregistrée dans le journal de démonstration ; aucun appel réel n’est envoyé.',
  'تعذر إرسال نداء الاستغاثة إلى Firestore.': 'Impossible d’enregistrer la demande de détresse dans Firestore.',
  'تم الاتصال بفريق الدعم عبر القمر الصناعي.': 'Équipe d’assistance contactée par satellite.',
  'تم اختيار وضع القمر الصناعي؛ يعتمد الاتصال الفعلي على توفر جهاز وخدمة داعمين.': 'Mode satellite sélectionné ; une connexion réelle nécessite un appareil et un service compatibles.',
  'تم نسخ الإحداثيات.': 'Coordonnées copiées.',
  'تمت مشاركة الموقع.': 'Position partagée.',
  'تم تنزيل تقرير ما بعد الحادث.': 'Rapport après incident téléchargé.',
  'تعذر تنزيل تقرير ما بعد الحادث.': 'Impossible de télécharger le rapport après incident.',
  'تعذر حفظ حالة الاتصال.': 'Impossible d’enregistrer l’état de la connexion.',
  'الإجراء غير معروف.': 'Action inconnue.',
  'تم تفعيل وضع القفازات والتباين العالي.': 'Mode gants et contraste élevé activé.',
  'تم إيقاف وضع القفازات والتباين العالي.': 'Mode gants et contraste élevé désactivé.',
  'تم تغيير الاتصال إلى: متصل بالشبكة.': 'Connexion définie sur : réseau.',
  'تم تغيير الاتصال إلى: قمر صناعي.': 'Connexion définie sur : satellite.',
  'تم تغيير الاتصال إلى: بلا اتصال.': 'Connexion définie sur : hors ligne.',
  'تم تنفيذ الإجراء: الوصول إلى مكان آمن.': 'Action effectuée : rejoindre un lieu sûr.',
  'تم إلغاء الإجراء: الوصول إلى مكان آمن.': 'Action annulée : rejoindre un lieu sûr.',
  'تم تنفيذ الإجراء: تأمين المعدات.': 'Action effectuée : sécuriser l’équipement.',
  'تم إلغاء الإجراء: تأمين المعدات.': 'Action annulée : sécuriser l’équipement.',
  'تم تنفيذ الإجراء: التواصل مع فريق الدعم.': 'Action effectuée : contacter l’équipe d’assistance.',
  'تم إلغاء الإجراء: التواصل مع فريق الدعم.': 'Action annulée : contacter l’équipe d’assistance.',
  'تم تنزيل تقرير ما بعد الحادث.': 'Rapport après incident téléchargé.',
  'تعذر حفظ سجل الطوارئ. تحقق من مساحة التخزين في المتصفح.': 'Impossible d’enregistrer le journal d’urgence. Vérifiez le stockage du navigateur.',
  'تقرير ما بعد الحادث': 'Rapport après incident',
  'وقت التصدير': 'Heure d’exportation',
  'الإحداثيات': 'Coordonnées',
  'الأحداث المسجلة': 'Événements enregistrés',
  'لا توجد أحداث مسجلة.': 'Aucun événement enregistré.',
  'رحلة المستخدم في الموقع': 'Parcours utilisateur sur le site',
  '(الترتيب المقترح)': '(ordre suggéré)',
  'إعداد الملف': 'Configurer le profil',
  'الصحة': 'Santé'
}));

const originalTextNodes = new WeakMap();
const originalAttributes = new WeakMap();
const translatableAttributes = ['placeholder', 'title', 'aria-label', 'alt'];
let currentLanguage = localStorage.getItem('expedassist-language') === 'fr' ? 'fr' : 'ar';
const ACCOUNT_STORAGE_KEY = 'expedassist-demo-accounts';
const SESSION_STORAGE_KEY = 'expedassist-demo-session';
const PERSISTENT_SESSION_KEY = 'expedassist-demo-remembered-session';
const PENDING_ROUTE_KEY = 'expedassist-pending-route';
const EMERGENCY_LOG_PREFIX = 'expedassist-emergency-events:';
const ASSIST_MODE_KEY = 'expedassist-emergency-assist-mode';
const PASSWORD_HASH_ITERATIONS = 120000;
const COORDINATES = 'S 24.472° | E 16.705°';
const EMERGENCY_ACTIONS = new Map([
  ['shelter', {
    done: 'تم تنفيذ الإجراء: الوصول إلى مكان آمن.',
    undone: 'تم إلغاء الإجراء: الوصول إلى مكان آمن.'
  }],
  ['secure', {
    done: 'تم تنفيذ الإجراء: تأمين المعدات.',
    undone: 'تم إلغاء الإجراء: تأمين المعدات.'
  }],
  ['support', {
    done: 'تم تنفيذ الإجراء: التواصل مع فريق الدعم.',
    undone: 'تم إلغاء الإجراء: التواصل مع فريق الدعم.'
  }]
]);
const CONNECTION_LABELS = new Map([
  ['online', 'متصل بالشبكة'],
  ['satellite', 'قمر صناعي'],
  ['offline', 'بلا اتصال']
]);
const CONNECTION_EVENTS = new Map([
  ['online', 'تم تغيير الاتصال إلى: متصل بالشبكة.'],
  ['satellite', 'تم تغيير الاتصال إلى: قمر صناعي.'],
  ['offline', 'تم تغيير الاتصال إلى: بلا اتصال.']
]);
let emergencyEvents = [];
let activeEmergencyLogKey = '';

function emergencyLogKey() {
  const account = getAuthenticatedAccount();
  if (!account) throw new AuthError(authMessage('يرجى تسجيل الدخول أولًا.', 'Veuillez d’abord vous connecter.'));
  return EMERGENCY_LOG_PREFIX + encodeURIComponent(account.email);
}

function loadEmergencyEvents(key) {
  const stored = localStorage.getItem(key);
  if (stored === null) return [];
  let events;
  try {
    events = JSON.parse(stored);
  } catch {
    throw new AuthError(authMessage(
      'تعذر قراءة سجل الطوارئ. امسح بيانات سجل الموقع ثم حاول مجددًا.',
      'Impossible de lire le journal d’urgence. Effacez les données du site puis réessayez.'
    ));
  }
  if (!Array.isArray(events) || !events.every(event =>
    event !== null && typeof event === 'object'
    && typeof event.time === 'number'
    && Number.isFinite(event.time)
    && Number.isFinite(new Date(event.time).getTime())
    && typeof event.message === 'string'
    && (event.actionId === undefined || typeof event.actionId === 'string')
    && (event.completed === undefined || typeof event.completed === 'boolean')
  )) {
    throw new AuthError(authMessage(
      'تعذر التحقق من سجل الطوارئ. امسح بيانات سجل الموقع ثم حاول مجددًا.',
      'Impossible de vérifier le journal d’urgence. Effacez les données du site puis réessayez.'
    ));
  }
  return events;
}

function renderEmergencyEvents() {
  const list = $('#emergencyEventList');
  if (!list) return;
  list.replaceChildren();
  const actionStates = new Map();
  emergencyEvents.forEach(event => {
    if (event.actionId) actionStates.set(event.actionId, event.completed === true);
  });
  $$('.action-check', $('#emergencyActions')).forEach(button => {
    const checked = actionStates.get(button.dataset.action) === true;
    button.setAttribute('aria-checked', String(checked));
    button.classList.toggle('completed', checked);
  });
  if (!emergencyEvents.length) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = translateText('لم تُسجل أحداث بعد.');
    list.append(empty);
    return;
  }
  const formatter = new Intl.DateTimeFormat(currentLanguage === 'fr' ? 'fr-FR' : 'ar', {
    dateStyle: 'short',
    timeStyle: 'medium'
  });
  emergencyEvents.slice().reverse().forEach(event => {
    const item = document.createElement('li');
    const time = document.createElement('time');
    time.dateTime = new Date(event.time).toISOString();
    time.textContent = formatter.format(new Date(event.time));
    const detail = document.createElement('span');
    detail.textContent = translateText(event.message);
    item.append(time, detail);
    list.append(item);
  });
}

function recordEmergencyEvent(message, details = {}) {
  const key = emergencyLogKey();
  const events = key === activeEmergencyLogKey ? emergencyEvents.slice() : loadEmergencyEvents(key);
  events.push({ time: Date.now(), message, ...details });
  try {
    localStorage.setItem(key, JSON.stringify(events));
  } catch (error) {
    toast('تعذر حفظ سجل الطوارئ. تحقق من مساحة التخزين في المتصفح.');
    console.error('Unable to persist emergency event:', error);
    return false;
  }
  activeEmergencyLogKey = key;
  emergencyEvents = events;
  renderEmergencyEvents();
  return true;
}

function setConnectionStatus(state, record = true) {
  const label = CONNECTION_LABELS.get(state);
  if (!label) return;
  const status = $('#connectionStatus');
  const changed = status.dataset.state !== state;
  status.dataset.state = state;
  $('#connectionLabel').textContent = translateText(label);
  $('#gpsConnectionLabel').textContent = translateText(label);
  $$('[data-connection]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.connection === state));
  });
  if (record && changed) {
    try {
      localStorage.setItem('expedassist-emergency-connection', state);
    } catch (error) {
      console.error('Unable to persist emergency connection state:', error);
      toast('تعذر حفظ حالة الاتصال.');
    }
    recordEmergencyEvent(CONNECTION_EVENTS.get(state));
  }
}

function setAssistMode(enabled, record = false) {
  $('#emergency').classList.toggle('assist-mode', enabled);
  const button = $('#assistModeToggle');
  button.setAttribute('aria-pressed', String(enabled));
  $('#assistModeLabel').textContent = translateText(enabled
    ? 'وضع القفازات والتباين العالي: يعمل'
    : 'وضع القفازات والتباين العالي: متوقف');
  if (record) {
    recordEmergencyEvent(enabled
      ? 'تم تفعيل وضع القفازات والتباين العالي.'
      : 'تم إيقاف وضع القفازات والتباين العالي.');
  }
}

function initializeEmergencyPage() {
  const key = emergencyLogKey();
  if (key !== activeEmergencyLogKey) {
    activeEmergencyLogKey = key;
    emergencyEvents = loadEmergencyEvents(key);
  }
  renderEmergencyEvents();
  if (!emergencyEvents.some(event => event.message === 'تم رصد كارثة محتملة')) {
    recordEmergencyEvent('تم رصد كارثة محتملة');
  }
  const savedConnection = localStorage.getItem('expedassist-emergency-connection');
  setConnectionStatus(CONNECTION_LABELS.has(savedConnection) ? savedConnection : 'online', false);
  setAssistMode(localStorage.getItem(ASSIST_MODE_KEY) === 'true');
}

async function copyEmergencyCoordinates() {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(COORDINATES);
    } else {
      const input = document.createElement('textarea');
      input.value = COORDINATES;
      input.setAttribute('readonly', '');
      input.style.position = 'fixed';
      input.style.opacity = '0';
      let copied = false;
      try {
        document.body.append(input);
        input.select();
        copied = document.execCommand('copy');
      } finally {
        input.remove();
      }
      if (!copied) throw new Error('Clipboard copy was rejected');
    }
    toast('تم نسخ الإحداثيات.');
  } catch (error) {
    console.error('Unable to copy emergency coordinates:', error);
    toast('تعذر نسخ الإحداثيات.');
  }
}

function downloadIncidentReport() {
  const formatter = new Intl.DateTimeFormat(currentLanguage === 'fr' ? 'fr-FR' : 'ar', {
    dateStyle: 'medium',
    timeStyle: 'medium'
  });
  const lines = [
    translateText('تقرير ما بعد الحادث'),
    `${translateText('وقت التصدير')}: ${formatter.format(new Date())}`,
    `${translateText('الإحداثيات')}: ${COORDINATES}`,
    translateText('الإحداثيات المعروضة ثابتة للعرض التجريبي، وليست موقعاً حياً.'),
    '',
    `${translateText('الأحداث المسجلة')}:`
  ];
  if (emergencyEvents.length) {
    emergencyEvents.forEach(event => {
      lines.push(`[${formatter.format(new Date(event.time))}] ${translateText(event.message)}`);
    });
  } else {
    lines.push(translateText('لا توجد أحداث مسجلة.'));
  }
  const report = new Blob([lines.join('\r\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(report);
  const link = document.createElement('a');
  link.href = url;
  link.download = `expedassist-incident-${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('تم تنزيل تقرير ما بعد الحادث.');
}

class AuthError extends Error {}

function authMessage(arabic, french) {
  return currentLanguage === 'fr' ? french : arabic;
}

function isStoredAccount(value) {
  return value !== null && typeof value === 'object'
    && typeof value.name === 'string'
    && typeof value.email === 'string'
    && typeof value.salt === 'string'
    && typeof value.passwordHash === 'string'
    && typeof value.profileComplete === 'boolean';
}

function loadAccounts() {
  const raw = localStorage.getItem(ACCOUNT_STORAGE_KEY);
  if (raw === null) return [];

  let accounts;
  try {
    accounts = JSON.parse(raw);
  } catch {
    throw new AuthError(authMessage(
      'تعذر قراءة بيانات الحساب. امسح بيانات الموقع ثم أعد المحاولة.',
      'Impossible de lire les données du compte. Effacez les données du site puis réessayez.'
    ));
  }
  if (!Array.isArray(accounts) || !accounts.every(isStoredAccount)) {
    throw new AuthError(authMessage(
      'تعذر التحقق من الحسابات المحفوظة. امسح بيانات الموقع ثم حاول مجددًا.',
      'Impossible de vérifier les comptes enregistrés. Effacez les données du site puis réessayez.'
    ));
  }
  return accounts;
}

function saveAccounts(accounts) {
  localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(accounts));
}

function getAuthenticatedAccount() {
  const email = sessionStorage.getItem(SESSION_STORAGE_KEY)
    || localStorage.getItem(PERSISTENT_SESSION_KEY);
  if (!email) return null;

  const account = loadAccounts().find(candidate => candidate.email === email);
  if (account) return account;

  sessionStorage.removeItem(SESSION_STORAGE_KEY);
  localStorage.removeItem(PERSISTENT_SESSION_KEY);
  return null;
}

function setAuthenticatedSession(email, remember) {
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
  localStorage.removeItem(PERSISTENT_SESSION_KEY);
  if (remember) localStorage.setItem(PERSISTENT_SESSION_KEY, email);
  else sessionStorage.setItem(SESSION_STORAGE_KEY, email);
}

function toHex(bytes) {
  return [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function fromHex(value) {
  if (!/^(?:[0-9a-f]{2})+$/i.test(value)) throw new Error('Invalid account salt');
  return Uint8Array.from(value.match(/.{2}/g), byte => parseInt(byte, 16));
}

async function hashPassword(password, salt) {
  if (!crypto.subtle) throw new Error('Secure Web Crypto is unavailable');
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2',
    salt: typeof salt === 'string' ? fromHex(salt) : salt,
    iterations: PASSWORD_HASH_ITERATIONS,
    hash: 'SHA-256'
  }, key, 256);
  return toHex(new Uint8Array(bits));
}

function setPendingRoute(target) {
  if (APP_PAGES.includes(target)) sessionStorage.setItem(PENDING_ROUTE_KEY, target);
}

function takePendingRoute() {
  const target = sessionStorage.getItem(PENDING_ROUTE_KEY);
  sessionStorage.removeItem(PENDING_ROUTE_KEY);
  return APP_PAGES.includes(target) ? target : 'dashboard';
}

function translateText(value) {
  const phrase = value.trim();
  if (currentLanguage !== 'fr' || !translations.has(phrase)) return value;
  return value.replace(phrase, translations.get(phrase));
}

function applyLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';

  $$('body *').forEach(element => {
    if (!element.closest('[data-no-translate]')) {
      element.childNodes.forEach(node => {
        if (node.nodeType !== Node.TEXT_NODE) return;
        if (!originalTextNodes.has(node)) originalTextNodes.set(node, node.nodeValue);
        node.nodeValue = translateText(originalTextNodes.get(node));
      });
    }

    let originals = originalAttributes.get(element);
    if (!originals) {
      originals = new Map();
      originalAttributes.set(element, originals);
    }
    translatableAttributes.forEach(attribute => {
      if (!element.hasAttribute(attribute)) return;
      if (!originals.has(attribute)) originals.set(attribute, element.getAttribute(attribute));
      element.setAttribute(attribute, translateText(originals.get(attribute)));
    });
  });

  document.title = language === 'fr'
    ? 'ExpedAssist – Mission Namib'
    : 'ExpedAssist – Mission Namib';
  $$('.lang-toggle').forEach(toggle => {
    toggle.textContent = language === 'ar' ? 'FR' : 'عربي';
    toggle.setAttribute('aria-label', language === 'ar' ? 'Passer au français' : 'التبديل إلى العربية');
    toggle.title = toggle.getAttribute('aria-label');
  });
  $$('.jarrow').forEach(arrow => { arrow.textContent = language === 'ar' ? '←' : '→'; });
  if (window.Maluma) Maluma.lang(language);
  updateTasks();
  renderEmergencyEvents();
  if ($('#emergency').classList.contains('show')) {
    setConnectionStatus($('#connectionStatus').dataset.state || 'online', false);
    setAssistMode($('#assistModeToggle').getAttribute('aria-pressed') === 'true');
  }
}

$$('.lang-toggle').forEach(toggle => toggle.addEventListener('click', () => {
  const nextLanguage = currentLanguage === 'ar' ? 'fr' : 'ar';
  localStorage.setItem('expedassist-language', nextLanguage);
  applyLanguage(nextLanguage);
}));

/* ---------- Router (hash based) ---------- */
function route() {
  const id = location.hash.slice(1) || 'home';
  let target = document.getElementById(id) ? id : 'home';
  let account = null;
  if (APP_PAGES.includes(target) || target === 'profile') {
    try {
      account = getAuthenticatedAccount();
    } catch (error) {
      reportAuthFailure(error);
      location.hash = 'login';
      return;
    }
  }

  if ((APP_PAGES.includes(target) || target === 'profile') && !account) {
    setPendingRoute(target);
    if (location.hash !== '#login') location.hash = 'login';
    toast('يرجى تسجيل الدخول أولًا.');
    return;
  }
  if (account && target === 'profile' && account.profileComplete) {
    location.hash = 'dashboard';
    return;
  }
  if (account && APP_PAGES.includes(target) && !account.profileComplete) {
    location.hash = 'profile';
    return;
  }

  $$('.screen').forEach(s => s.classList.remove('show'));
  const isApp = APP_PAGES.includes(target);
  app.classList.toggle('show', isApp);
  if (window.Maluma) Maluma.show(isApp);
  document.getElementById(target).classList.add('show');
  $$('.side-nav a').forEach(a => {
    const active = a.getAttribute('href') === '#' + target;
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $$('.topnav nav a[href="#home"], .topnav nav a[href="#journey"]').forEach(a => {
    const active = a.getAttribute('href') === '#' + target;
    a.classList.toggle('active', active);
  });
  if (account) {
    const explorerName = $('#explorerName');
    if (explorerName) explorerName.textContent = account.name;
    const missionLabel = $('#missionLabel');
    if (missionLabel) missionLabel.textContent = DB.settings().mission;
    renderAccountTasks(account);
  }
  if (target === 'emergency') {
    try {
      initializeEmergencyPage();
    } catch (error) {
      reportAuthFailure(error);
    }
  }
  if (target === 'data') drawChart();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

/* ---------- Toast ---------- */
function toast(msg) {
  const t = $('#toast'); t.textContent = translateText(msg); t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2400);
}

/* ---------- Demo account registration and login ---------- */
function reportAuthFailure(error) {
  if (error instanceof AuthError) {
    toast(error.message);
    return;
  }
  console.error('Authentication demo failed:', error);
  toast('تعذر إكمال العملية. تحقق من إعدادات المتصفح وحاول مرة أخرى.');
}

function setFormBusy(form, busy) {
  const submitButton = $('button[type="submit"]', form);
  submitButton.disabled = busy;
  submitButton.setAttribute('aria-busy', String(busy));
}

$('#signupForm').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const name = $('#signupName').value.trim();
  const email = $('#signupEmail').value.trim().toLowerCase();
  const password = $('#signupPassword').value;
  const confirmPassword = $('#signupConfirmPassword').value;
  if (!name) {
    toast('يرجى إدخال الاسم الكامل.');
    $('#signupName').focus();
    return;
  }
  if (password !== confirmPassword) {
    toast('كلمتا المرور غير متطابقتين.');
    $('#signupConfirmPassword').focus();
    return;
  }

  setFormBusy(form, true);
  try {
    const accounts = loadAccounts();
    if (email === DB.settings().adminEmail) {
      throw new AuthError('هذا البريد مخصص لحساب المدير.');
    }
    if (accounts.some(account => account.email === email)) {
      throw new AuthError(authMessage(
        'هذا الحساب مسجل مسبقًا. سجل الدخول بدلًا من إنشاء حساب جديد.',
        'Ce compte existe déjà. Connectez-vous au lieu d’en créer un nouveau.'
      ));
    }

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const account = {
      name,
      email,
      salt: toHex(salt),
      passwordHash: await hashPassword(password, salt),
      profileComplete: false,
      createdAt: Date.now(),
      lastSeen: Date.now()
    };
    saveAccounts([...accounts, account]);
    DB.log('signup', `تسجيل مستخدم جديد: ${name}`, email);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(PERSISTENT_SESSION_KEY);
    sessionStorage.removeItem(PENDING_ROUTE_KEY);
    form.reset();
    $('#loginEmail').value = email;
    toast('تم إنشاء الحساب. سجّل الدخول للمتابعة.');
    location.hash = 'login';
  } catch (error) {
    reportAuthFailure(error);
  } finally {
    setFormBusy(form, false);
  }
});

$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const email = $('#loginEmail').value.trim().toLowerCase();
  const password = $('#loginPassword').value;

  setFormBusy(form, true);
  try {
    const settings = DB.settings();
    const admin = DB.admins().find(candidate => candidate.email === email);
    if (email === settings.adminEmail || admin) {
      const expected = admin?.passwordHash || settings.adminPass || await DB.hash('Admin@2026');
      if (await DB.hash(password) !== expected) {
        throw new AuthError(authMessage(
          'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
          'Adresse e-mail ou mot de passe incorrect.'
        ));
      }
      sessionStorage.setItem('ea_admin', '1');
      location.href = 'admin.html';
      return;
    }

    const account = loadAccounts().find(candidate => candidate.email === email);
    const passwordHash = account ? await hashPassword(password, account.salt) : '';
    if (!account || passwordHash !== account.passwordHash) {
      throw new AuthError(authMessage(
        'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
        'Adresse e-mail ou mot de passe incorrect.'
      ));
    }

    sessionStorage.removeItem('ea_admin');
    setAuthenticatedSession(email, $('#rememberMe').checked);
    account.lastSeen = Date.now();
    saveAccounts(loadAccounts().map(candidate => candidate.email === email ? account : candidate));
    DB.log('login', `تسجيل دخول: ${account.name}`, email);
    form.reset();
    toast('مرحبًا بعودتك.');
    location.hash = account.profileComplete ? takePendingRoute() : 'profile';
  } catch (error) {
    reportAuthFailure(error);
  } finally {
    setFormBusy(form, false);
  }
});

$('#profileForm').addEventListener('submit', e => {
  e.preventDefault();
  try {
    const account = getAuthenticatedAccount();
    if (!account) {
      location.hash = 'login';
      toast('يرجى تسجيل الدخول أولًا.');
      return;
    }
    account.profileComplete = true;
    account.role = e.currentTarget.elements.role.value;
    account.goal = e.currentTarget.elements.goal.value;
    account.duration = e.currentTarget.elements.duration.value;
    account.lastSeen = Date.now();
    saveAccounts(loadAccounts().map(candidate => candidate.email === account.email ? account : candidate));
    DB.log('profile', `إكمال الملف الشخصي: ${account.name}`, account.email);
    e.currentTarget.reset();
    toast('اكتمل إعداد الملف.');
    location.hash = 'dashboard';
  } catch (error) {
    reportAuthFailure(error);
  }
});

$('#logoutButton').addEventListener('click', () => {
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
  sessionStorage.removeItem(PENDING_ROUTE_KEY);
  localStorage.removeItem(PERSISTENT_SESSION_KEY);
  location.hash = 'home';
  toast('تم تسجيل الخروج.');
});

$('#forgotPassword').addEventListener('click', () => {
  toast('ميزة استعادة كلمة المرور غير مفعّلة في هذا النموذج.');
});
$$('[data-demo-provider]').forEach(button => button.addEventListener('click', () => {
  toast('تسجيل الدخول الاجتماعي غير مفعّل في هذا النموذج.');
}));

/* Show / hide password */
$$('.eye').forEach(b => b.addEventListener('click', () => {
  const i = b.parentElement.querySelector('input');
  i.type = i.type === 'password' ? 'text' : 'password';
}));

/* ---------- Tabs ---------- */
$$('[data-tabs]').forEach(group => group.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('button', group).forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  if (b.dataset.robot) $('#robotName').textContent = b.dataset.robot;
}));

$('#robotCtrl').addEventListener('click', () => {
  const account = getAuthenticatedAccount();
  if (account) {
    const robot = $('#robotName').textContent;
    DB.connectRobot(account.email, robot);
    DB.log('robot', `اتصال روبوت – ${robot} (${account.name})`, account.email);
  }
  toast(currentLanguage === 'fr'
    ? `Connexion au robot ${$('#robotName').textContent}...`
    : 'جارٍ الاتصال بالروبوت ' + $('#robotName').textContent + '...');
});

/* ---------- Checklist ---------- */
const list = $('#checklist');
const taskForm = $('#taskForm');
const taskNameInput = $('#taskName');
function updateTasks() {
  const all = $$('li', list), done = $$('li.done', list).length;
  const pct = all.length ? Math.round(done / all.length * 100) : 0;
  all.forEach(li => li.setAttribute('aria-checked', String(li.classList.contains('done'))));
  $('#taskCount').textContent = `${done} / ${all.length}`;
  $('#taskPct').textContent = pct + '%';
  $('#taskBar').style.width = pct + '%';
  $('#missionTaskSummary').textContent = currentLanguage === 'fr'
    ? `${done} tâche${done === 1 ? '' : 's'} sur ${all.length} aujourd’hui`
    : `${done} من ${all.length} مهام اليوم`;
  $('#missionProgress').style.setProperty('--p', pct);
  $('#missionProgressValue').textContent = pct + '%';
  $('#missionTaskBar').style.width = pct + '%';
}
function renderAccountTasks(account) {
  let tasks = DB.tasks().filter(task => task.userId === account.email);
  if (!tasks.length) {
    DB.settings().tasks.forEach(title => DB.addTask(account.email, title));
    tasks = DB.tasks().filter(task => task.userId === account.email);
  }
  list.replaceChildren(...tasks.map(task => {
    const item = document.createElement('li');
    item.dataset.taskId = task.id;
    item.classList.toggle('done', task.done);
    item.setAttribute('role', 'checkbox');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-checked', String(task.done));
    const box = document.createElement('span');
    box.className = 'box';
    item.append(box, document.createTextNode(task.title));
    return item;
  }));
  updateTasks();
}
function toggleAccountTask(item) {
  const account = getAuthenticatedAccount();
  const task = DB.tasks().find(candidate => candidate.id === item.dataset.taskId);
  if (!account || !task || task.userId !== account.email) return;
  DB.toggleTask(task.id);
  if (!task.done) DB.log('task', `إكمال مهمة: ${task.title} (${account.name})`, account.email);
  renderAccountTasks(account);
}
list.addEventListener('click', e => {
  const li = e.target.closest('li');
  if (li && li.dataset.taskId) toggleAccountTask(li);
});
list.addEventListener('keydown', e => {
  const li = e.target.closest('li');
  if (!li || !li.dataset.taskId || (e.key !== 'Enter' && e.key !== ' ')) return;
  e.preventDefault();
  toggleAccountTask(li);
});
taskNameInput.addEventListener('input', () => taskNameInput.setCustomValidity(''));
taskForm.addEventListener('submit', e => {
  e.preventDefault();
  const name = taskNameInput.value.trim();
  if (!name) {
    taskNameInput.setCustomValidity(currentLanguage === 'fr'
      ? 'Veuillez saisir le nom de la tâche.'
      : 'يرجى إدخال اسم المهمة.');
    taskNameInput.reportValidity();
    return;
  }
  const account = getAuthenticatedAccount();
  if (!account) {
    location.hash = 'login';
    return;
  }
  DB.addTask(account.email, name);
  DB.log('task-add', `إضافة مهمة جديدة: ${name} (${account.name})`, account.email);
  renderAccountTasks(account);
  taskForm.reset();
  taskNameInput.focus();
});
updateTasks();

/* ---------- Chart (Data page) ---------- */
function drawChart() {
  const svg = $('#chart'); if (svg.dataset.done) return; svg.dataset.done = 1;
  const W = 320, H = 180, L = 30, B = 150, T = 10;
  const hours = ['08h','10h','12h','14h','16h','18h'];
  const hyd = [55, 62, 68, 66, 60, 54];   // orange
  const tmp = [35, 32, 30, 31, 32, 34];   // blue
  const x = i => L + i * ((W - L - 10) / (hours.length - 1));
  const y = v => B - (v / 80) * (B - T);
  let g = '';
  [0,20,40,60,80].forEach(v => g += `<line x1="${L}" x2="${W-10}" y1="${y(v)}" y2="${y(v)}" stroke="#263044"/><text x="${L-6}" y="${y(v)+4}" fill="#9aa3b5" font-size="10" text-anchor="end">${v}</text>`);
  hours.forEach((h,i) => g += `<text x="${x(i)}" y="${B+18}" fill="#9aa3b5" font-size="10" text-anchor="middle">${h}</text>`);
  const path = arr => arr.map((v,i) => {
    if (!i) return `M${x(i)} ${y(v)}`;
    const cx = (x(i-1) + x(i)) / 2;
    return `C${cx} ${y(arr[i-1])} ${cx} ${y(v)} ${x(i)} ${y(v)}`;
  }).join(' ');
  const line = (arr, c) => `<path d="${path(arr)}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round" class="ln"/>` +
    arr.map((v,i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="${c}"/>`).join('');
  svg.innerHTML = g + line(hyd, '#ff8a1f') + line(tmp, '#3fb4ff');
  $$('.ln', svg).forEach(p => {
    const len = p.getTotalLength();
    p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
    p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 1200, fill: 'forwards' });
  });
}
$('#genReport').addEventListener('click', () => {
  const account = getAuthenticatedAccount();
  if (account) {
    DB.addReport(account.email);
    DB.log('report', `تقرير مهمة جديد (${account.name})`, account.email);
  }
  toast(currentLanguage === 'fr' ? 'Rapport de mission généré ✓' : 'تم توليد تقرير المهمة ✓');
});

/* ---------- Notifications ---------- */
$('#notifFilter').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('#notifFilter button').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  $$('#notifList li').forEach(li => li.style.display = (b.dataset.f === 'all' || li.dataset.t === b.dataset.f) ? '' : 'none');
});
$('#clearAll').addEventListener('click', () => {
  const empty = document.createElement('p');
  empty.className = 'empty';
  empty.textContent = 'لا توجد إشعارات';
  $('#notifList').replaceChildren(empty);
  applyLanguage(currentLanguage);
  $('#notifBadge').remove();
});

/* ---------- Emergency ---------- */
$$('[data-connection]').forEach(button => button.addEventListener('click', () => {
  setConnectionStatus(button.dataset.connection);
}));

$('#satelliteButton').addEventListener('click', () => {
  setConnectionStatus('satellite');
  toast('تم اختيار وضع القمر الصناعي؛ يعتمد الاتصال الفعلي على توفر جهاز وخدمة داعمين.');
});

$('#assistModeToggle').addEventListener('click', () => {
  const enabled = $('#assistModeToggle').getAttribute('aria-pressed') !== 'true';
  try {
    localStorage.setItem(ASSIST_MODE_KEY, String(enabled));
    setAssistMode(enabled, true);
  } catch (error) {
    console.error('Unable to persist emergency accessibility setting:', error);
    toast('تعذر حفظ سجل الطوارئ. تحقق من مساحة التخزين في المتصفح.');
  }
});

$('#emergencyActions').addEventListener('click', event => {
  const button = event.target.closest('.action-check');
  if (!button) return;
  const messages = EMERGENCY_ACTIONS.get(button.dataset.action);
  if (!messages) {
    toast('الإجراء غير معروف.');
    return;
  }
  const completed = button.getAttribute('aria-checked') !== 'true';
  recordEmergencyEvent(completed ? messages.done : messages.undone, {
    actionId: button.dataset.action,
    completed
  });
});

$('#copyCoordinates').addEventListener('click', copyEmergencyCoordinates);
$('#shareCoordinates').addEventListener('click', async () => {
  const shareData = {
    title: currentLanguage === 'fr' ? 'Position ExpedAssist' : 'موقع ExpedAssist',
    text: `${currentLanguage === 'fr' ? 'Coordonnées' : 'الإحداثيات'}: ${COORDINATES}`
  };
  if (typeof navigator.share !== 'function') {
    await copyEmergencyCoordinates();
    return;
  }
  try {
    await navigator.share(shareData);
    toast('تمت مشاركة الموقع.');
  } catch (error) {
    if (error.name !== 'AbortError') {
      console.error('Unable to share emergency coordinates:', error);
      toast('تعذر مشاركة الموقع.');
    }
  }
});
$('#downloadIncidentReport').addEventListener('click', () => {
  try {
    downloadIncidentReport();
  } catch (error) {
    console.error('Unable to create the incident report:', error);
    toast('تعذر تنزيل تقرير ما بعد الحادث.');
  }
});

$('#sosBtn').addEventListener('click', async event => {
  const question = currentLanguage === 'fr'
    ? 'Enregistrer une demande d’appel de détresse ?'
    : 'هل تريد تسجيل طلب نداء الاستغاثة؟';
  if (!confirm(question) || !recordEmergencyEvent('تم تسجيل طلب نداء SOS.')) return;

  const button = event.currentTarget;
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  try {
    if (typeof window.sendSOS !== 'function') {
      throw new Error('Firebase Firestore is not available.');
    }
    await window.sendSOS();
  } catch (error) {
    console.error('Unable to save SOS request to Firestore:', error);
    toast('تعذر إرسال نداء الاستغاثة إلى Firestore.');
  } finally {
    button.disabled = false;
    button.removeAttribute('aria-busy');
  }
});

/* ---------- User journey ---------- */
const journey = [
  ['home','i-home','الصفحة الرئيسية'], ['login','i-user','تسجيل الدخول'], ['signup','i-useradd','إنشاء حساب'],
  ['profile','i-id','إعداد الملف'], ['dashboard','i-gauge','لوحة القيادة'], ['health','i-heart','الصحة'],
  ['environment','i-cloud','البيئة والطقس'], ['map','i-pin','الخريطة'], ['robots','i-robot','الروبوتات'],
  ['tasks','i-tasks','المهام'], ['data','i-data','البيانات'], ['notifications','i-bell','الإشعارات'],
  ['emergency','i-alert','الطوارئ']
];
$('#journeySteps').innerHTML = journey.map(([id, ic, t], i) =>
  `<a href="#${id}" class="jstep ${id==='emergency'?'danger':''}"><svg class="ic"><use href="#${ic}"/></svg>${t}</a>` +
  (i < journey.length - 1 ? '<span class="jarrow">←</span>' : '')
).join('');

applyLanguage(currentLanguage);
route();

/* ================= 3D MOTION ================= */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;
  if (reduce) return;

  // Tilt cards toward the pointer
  const sel = '.stat,.metric,.mini,.card,.robot-card,.auth-card,.notif-list li,.data-tiles div,.dash-hero,.env-hero,.map-box,.storm';
  const MAX = 10;
  $$(sel).forEach(el => {
    el.classList.add('tilt');
    if (!canHover) return;
    const big = el.offsetWidth > 500 || el.matches('.dash-hero,.env-hero,.map-box');
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      const m = big ? 4 : MAX;
      el.style.transform = `rotateX(${(0.5 - y) * m}deg) rotateY(${(x - 0.5) * m}deg) translateZ(10px)`;
      el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%');
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  // Landing parallax (mouse)
  const land = $('.landing');
  if (canHover) land.addEventListener('pointermove', e => {
    const dx = (e.clientX / innerWidth - 0.5) * -24, dy = (e.clientY / innerHeight - 0.5) * -14;
    land.style.setProperty('--px', dx + 'px'); land.style.setProperty('--py', dy + 'px');
  });

  // Phone: tilt the landing with device movement (where allowed)
  window.addEventListener('deviceorientation', e => {
    if (e.gamma == null) return;
    land.style.setProperty('--px', Math.max(-20, Math.min(20, e.gamma)) * -0.8 + 'px');
    land.style.setProperty('--py', Math.max(-20, Math.min(20, e.beta - 45)) * -0.5 + 'px');
  });
})();


/* ---------- Maluma : assistant frugal hors ligne ---------- */
document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-maluma-alert]');
  if (trigger && window.Maluma) Maluma.alert(trigger.dataset.malumaAlert);
});
$('#openMaluma').addEventListener('click', event => {
  event.preventDefault();
  if (window.Maluma) Maluma.open();
});
/* Mode hors ligne du cockpit lui-même (fichiers en cache) */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(error => console.warn('Service worker indisponible :', error));
}
