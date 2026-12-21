// Interface language: Arabic (default), English or French.
// T("Arabic text with {x}", {x: 1}) returns the text in the chosen language.
// The Quran text, surah names and the Mushaf page always stay in Arabic.
(function(){
  "use strict";
  const KEY = "asrar-lang";
  const NAMES = {ar: "اللغة: العربية", en: "Language: English", fr: "Langue : Français"};
  let L = "ar";
  try { const s = localStorage.getItem(KEY); if (NAMES[s]) L = s; } catch (e) {}

  const D = {

    // ---------- how episodes show ----------
    "اعرض الحلقات": ["Show episodes", "Afficher les épisodes"],
    "اعرض الحلقات بـ": ["Show episodes by", "Afficher par"],
    "صفحة {p}": ["Page {p}", "Page {p}"],
    "صفحة واحدة": ["1 page", "1 page"],
    "صفحتان": ["2 pages", "2 pages"],
    "{n} صفحات": ["{n} pages", "{n} pages"],
    "{n} صفحة": ["{n} pages", "{n} pages"],
    "ظاهر {n}": ["{n} shown", "{n} affichées"],
    "مرتبطة بـ": ["Related", "Liée à"],
    "سورة {s}، صفحة {p}": ["Surah {s}, page {p}", "Sourate {s}, page {p}"],
    "إخفاء": ["Hide", "Masquer"],
    "عرض": ["Show", "Afficher"],
    "رقم الصفحة": ["Page number", "Numéro de page"],
    "العنوان": ["Title", "Titre"],
    "الفكرة الرئيسية": ["Main idea", "Idée principale"],

    // ---------- labels ----------
    "ابحث بـ": ["Search by", "Rechercher par"],
    "ألوان المشاهدة:": ["Watch colours:", "Couleurs de visionnage :"],
    "سور القرآن وحلقاتها": ["Surahs and their episodes", "Les sourates et leurs épisodes"],
    "فيديو الحلقة": ["Episode video", "Vidéo de l'épisode"],
    "فيديو": ["Video", "Vidéo"],
    "فيديو حلقة الصفحة {n}": ["Episode video, page {n}", "Vidéo de l'épisode, page {n}"],
    "الترجمة": ["Captions", "Sous-titres"],
    "غيّر نسبة المشاهدة": ["Change how much you watched", "Modifier le pourcentage vu"],
    "المزيد عن هذه الحلقة": ["More about this episode", "Plus sur cet épisode"],

    // ---------- learn from the episode ----------
    "تعلّم من الحلقة": ["Learn from the episode", "Apprendre de l'épisode"],
    "اذهب إلى شرح الآية": ["Go to the verse's explanation", "Aller à l'explication du verset"],
    "آية {n}": ["Verse {n}", "Verset {n}"],
    "كلمات الصفحة": ["Words of the page", "Les mots de la page"],
    "الجذر": ["Root", "Racine"],
    "تدبّر": ["Reflect", "Méditer"],
    "عمل اليوم": ["Today's action", "L'action du jour"],
    "تطبيق في الحياة": ["In your life", "Dans votre vie"],
    "اختبار سريع": ["Quick check", "Petit quiz"],
    "أجبت {s} من {n} إجابة صحيحة": ["You got {s} of {n} right", "{s} bonnes réponses sur {n}"],
    "أفضل نتيجة لك: {s} من {n}": ["Your best: {s} of {n}", "Votre meilleur score : {s} sur {n}"],
    "{q} اختبار مُنجز": ["{q} quizzes done", "{q} quiz faits"],
    "هذا الجزء يُضاف قريبًا لهذه الحلقة.": ["Coming soon for this episode.", "Bientôt disponible pour cet épisode."],

    // ---------- whole Quran and episode brief ----------
    "المصحف كاملًا": ["The whole Quran", "Le Coran entier"],
    "اقرأ صفحة صفحة، وافتح حلقة كل صفحة منه": ["Read page by page, and open each page's episode", "Lisez page par page et ouvrez l'épisode de chaque page"],
    "تابع القراءة من صفحة {n}": ["Continue reading from page {n}", "Reprendre la lecture à la page {n}"],
    "افتح": ["Open", "Ouvrir"],
    "المصحف": ["The Quran", "Le Coran"],
    "السور": ["Surahs", "Sourates"],
    "السابقة": ["Previous", "Précédente"],
    "التالية": ["Next", "Suivante"],
    "انتقل إلى صفحة": ["Go to page", "Aller à la page"],
    "الجزء {j} · صفحة {n}": ["Juz {j} · Page {n}", "Juz {j} · Page {n}"],
    "شاهد حلقة هذه الصفحة": ["Watch this page's episode", "Regarder l'épisode de cette page"],
    "لا توجد حلقة لهذه الصفحة بعد": ["No episode for this page yet", "Pas encore d'épisode pour cette page"],
    "شاهدت {n}%": ["Watched {n}%", "Vu à {n} %"],
    "نبذة عن الحلقة": ["About this episode", "À propos de l'épisode"],
    "الجزء {n}": ["Juz {n}", "Juz {n}"],
    "{n} آية": ["{n} verses", "{n} versets"],
    "ملخص الحلقة": ["Episode summary", "Résumé de l'épisode"],
    "ملخص الحلقة (بالعربية)": ["Episode summary (in Arabic)", "Résumé de l'épisode (en arabe)"],
    "ملخص هذه الحلقة يُضاف قريبًا.": ["This episode's summary is coming soon.", "Le résumé de cet épisode arrive bientôt."],
    "عن سورة {s}": ["About Surah {s}", "À propos de la sourate {s}"],
    "عن سورة {s} (بالعربية)": ["About Surah {s} (in Arabic)", "À propos de la sourate {s} (en arabe)"],
    "سبب التسمية": ["Why it is named so", "Origine du nom"],
    "أسماء أخرى": ["Other names", "Autres noms"],
    "موضوعها": ["What it is about", "Son thème"],
    "لطائف عن السورة": ["Notable points about the surah", "Points remarquables sur la sourate"],
    "ترتيبها في المصحف": ["Order in the Mushaf", "Rang dans le Mushaf"],
    "عدد آياتها": ["Verses", "Versets"],
    "نزولها": ["Revealed in", "Révélée à"],
    "ترتيب النزول": ["Order of revelation", "Ordre de révélation"],
    "مكية": ["Makkah", "La Mecque"],
    "مدنية": ["Madinah", "Médine"],
    "الآيات التي تشرحها الحلقة": ["Verses this episode explains", "Versets expliqués dans l'épisode"],
    "تقديم محمد خاطر والشيخ السيد شلبي": ["Presented by Mohamed Khater and Sheikh El-Sayed Shalaby", "Présenté par Mohamed Khater et Cheikh El-Sayed Shalaby"],
    // ---------- page ----------
    "أسرار القرآن · حلقات المصحف": ["Asrar Al-Quran · Mushaf episodes", "Asrar Al-Quran · Épisodes du Mushaf"],
    "ثبّت التطبيق": ["Install app", "Installer l'app"],
    "☁ تسجيل الدخول": ["☁ Sign in", "☁ Connexion"],
    "☁ حسابي": ["☁ My account", "☁ Mon compte"],
    "ليلي": ["Night", "Nuit"],
    "نهاري": ["Day", "Jour"],
    "حلقات البودكاست على صفحات المصحف": ["Podcast episodes on the pages of the Mushaf", "Les épisodes du podcast sur les pages du Mushaf"],
    "ختمتك من القرآن كله": ["Your progress through the whole Quran", "Votre progression dans tout le Coran"],
    "البحث حسب": ["Search by", "Rechercher par"],
    "بحث ذكي": ["Smart search", "Recherche intelligente"],
    "الصفحة": ["Page", "Page"],
    "السورة": ["Surah", "Sourate"],
    "الآية": ["Verse", "Verset"],
    "ابحث": ["Search", "Rechercher"],
    "بحث": ["Search", "Recherche"],
    "غير المكتمل": ["Unfinished", "Non terminés"],
    "★ المحفوظة": ["★ Saved", "★ Enregistrées"],
    "بدون حلقة": ["No episode", "Sans épisode"],
    "لم تُشاهَد": ["Not watched", "Non vus"],
    "مكتملة ✓": ["Complete ✓", "Terminés ✓"],
    "الحلقات من قناة أسرار القرآن · نص القرآن:": ["Episodes from the Asrar Al-Quran channel · Quran text:", "Épisodes de la chaîne Asrar Al-Quran · Texte du Coran :"],
    "غير متصل بالإنترنت": ["You're offline", "Hors ligne"],
    "شاهد الحلقة": ["Watch the episode", "Regarder l'épisode"],
    "افتح على يوتيوب ↗": ["Open on YouTube ↗", "Ouvrir sur YouTube ↗"],
    "إيقاف": ["Off", "Désactivés"],
    "السرعة": ["Speed", "Vitesse"],
    "عادية": ["Normal", "Normale"],
    "شاهدت": ["Watched", "Vu"],
    "اقرأ الصفحة": ["Read the page", "Lire la page"],
    "أخفِ الصفحة": ["Hide the page", "Masquer la page"],
    "احفظ الصفحة": ["Save page", "Enregistrer la page"],
    "محفوظة": ["Saved", "Enregistrée"],
    "شارك": ["Share", "Partager"],
    "ملاحظاتي": ["My notes", "Mes notes"],
    "اكتب ملاحظة…": ["Write a note…", "Écrire une note…"],
    "صفحة المصحف": ["Mushaf page", "Page du Mushaf"],
    "▭ صغّر": ["▭ Minimize", "▭ Réduire"],
    "إغلاق": ["Close", "Fermer"],
    "ثبّت التطبيق على الآيفون": ["Install the app on iPhone", "Installer l'app sur iPhone"],
    "ios1": ["Open this page in Safari.", "Ouvrez cette page dans Safari."],
    "ios2": ["Tap the Share button <b>⬆︎</b> at the bottom of the screen.", "Touchez le bouton Partager <b>⬆︎</b> en bas de l'écran."],
    "ios3": ["Choose <b>Add to Home Screen</b>.", "Choisissez <b>Sur l'écran d'accueil</b>."],
    "ios4": ["Tap <b>Add</b>, and the Asrar Al-Quran icon will be with your apps.", "Touchez <b>Ajouter</b> : l'icône Asrar Al-Quran sera avec vos apps."],
    "تسجيل الدخول": ["Sign in", "Connexion"],
    "اختياري: سجّل الدخول ببريدك لتجد مشاهداتك ومحفوظاتك وملاحظاتك على أي جهاز.": ["Optional: sign in with your email to find your progress, saved pages and notes on any device.", "Facultatif : connectez-vous avec votre e-mail pour retrouver votre progression, vos pages et vos notes sur tous vos appareils."],
    "بريدك الإلكتروني": ["Your email", "Votre e-mail"],
    "أرسل الرمز": ["Send code", "Envoyer le code"],
    "الرمز المرسَل إلى": ["Code sent to", "Code envoyé à"],
    "الرمز": ["Code", "Code"],
    "تأكيد": ["Confirm", "Confirmer"],
    "بريد آخر": ["Use another email", "Autre e-mail"],
    "زامن": ["Sync", "Synchroniser"],
    "خروج": ["Sign out", "Déconnexion"],
    "الحلقة الجارية": ["Now playing", "En cours"],
    "كبّر الحلقة": ["Expand the episode", "Agrandir l'épisode"],
    "أوقف الحلقة": ["Stop the episode", "Arrêter l'épisode"],
    "اللغة": ["Language", "Langue"],

    // ---------- results and messages ----------
    "آية {f}": ["Verse {f}", "Verset {f}"],
    "آيات {f} – {t}": ["Verses {f} – {t}", "Versets {f} – {t}"],
    "كل السور": ["All surahs", "Toutes les sourates"],
    "سورة {s}": ["Surah {s}", "Sourate {s}"],
    "{full} من {n} حلقة مكتملة": ["{full} of {n} episodes complete", "{full} épisodes terminés sur {n}"],
    "لا توجد آية {a} في السورة رقم {s}": ["There is no verse {a} in surah {s}", "Il n'y a pas de verset {a} dans la sourate {s}"],
    "سورة {s} {n} آية": ["Surah {s} has {n} verses", "La sourate {s} compte {n} versets"],
    "المصحف {n} صفحة": ["The Mushaf has {n} pages", "Le Mushaf compte {n} pages"],
    "صفحة {n}": ["Page {n}", "Page {n}"],
    "لا توجد لها حلقة بعد": ["No episode yet", "Pas encore d'épisode"],
    "لا حلقة بعد": ["No episode yet", "Pas encore d'épisode"],
    "▶ حلقة": ["▶ Episode", "▶ Épisode"],
    "الآيات غير واضحة في العنوان": ["Verses not given in the title", "Versets non précisés dans le titre"],
    "تعذّر تحميل نص المصحف": ["Couldn't load the Mushaf text", "Impossible de charger le texte du Mushaf"],
    "تأكد من الاتصال بالإنترنت ثم اكتب مرة أخرى": ["Check your internet connection, then type again", "Vérifiez votre connexion, puis réessayez"],
    "جارٍ تحميل نص المصحف…": ["Loading the Mushaf text…", "Chargement du texte du Mushaf…"],
    "أي سورة؟": ["Which surah?", "Quelle sourate ?"],
    "اكتب اسم السورة مع رقم الآية، مثل: البقرة {n} أو 2:{n}، أو اختر السورة من القائمة": ["Type the surah name with the verse number, like البقرة {n} or 2:{n}, or choose the surah from the list", "Tapez le nom de la sourate avec le numéro du verset, par ex. البقرة {n} ou 2:{n}, ou choisissez la sourate dans la liste"],
    "تبدأ من صفحة {p} · {n} آية · {e}": ["Starts on page {p} · {n} verses · {e}", "Commence page {p} · {n} versets · {e}"],
    "{n} حلقة": ["{n} episodes", "{n} épisodes"],
    "لا حلقات بعد": ["No episodes yet", "Pas encore d'épisodes"],
    "{n} آية فيها “{w}”": ["{n} verses contain “{w}”", "{n} versets contiennent « {w} »"],
    "آية واحدة فيها “{w}”": ["1 verse contains “{w}”", "1 verset contient « {w} »"],
    "عرض المزيد ({n})": ["Show more ({n})", "Afficher plus ({n})"],
    "النتائج كثيرة: أضف كلمة أخرى لتضييق البحث": ["Many results: add another word to narrow the search", "Beaucoup de résultats : ajoutez un mot pour affiner la recherche"],
    "لا توجد نتائج لـ “{q}”": ["No results for “{q}”", "Aucun résultat pour « {q} »"],
    "جرّب كلمة أخرى، أو رقم الآية مع اسم السورة مثل: الكهف 10": ["Try another word, or the verse number with the surah name, like الكهف 10", "Essayez un autre mot, ou le numéro du verset avec le nom de la sourate, par ex. الكهف 10"],
    "جرّب البحث الذكي، أو طريقة أخرى من الأزرار فوق": ["Try smart search, or another option from the buttons above", "Essayez la recherche intelligente, ou un autre bouton ci-dessus"],
    "صفحة {p}، بدون حلقة{sv}": ["Page {p}, no episode{sv}", "Page {p}, sans épisode{sv}"],
    "، محفوظة": [", saved", ", enregistrée"],
    "صفحة {p}، سورة {s}، شاهدت {pc}%{sv}": ["Page {p}, Surah {s}, watched {pc}%{sv}", "Page {p}, sourate {s}, vu à {pc} %{sv}"],
    "اكتب كلمة، أو جزءًا من آية، أو البقرة 255، أو 2:255": ["Type a word, part of a verse, البقرة 255, or 2:255", "Tapez un mot, une partie de verset, البقرة 255 ou 2:255"],
    "رقم الصفحة (1 – 604)": ["Page number (1 – 604)", "Numéro de page (1 – 604)"],
    "اسم السورة (مثل: يوسف)": ["Surah name (like يوسف)", "Nom de la sourate (par ex. يوسف)"],
    "السورة ورقم الآية، أو كلمات من الآية": ["Surah and verse number, or words from the verse", "Sourate et numéro du verset, ou mots du verset"],
    "تابع من حيث توقفت": ["Continue where you stopped", "Reprendre où vous vous êtes arrêté"],
    "الحلقة التالية": ["Next episode", "Épisode suivant"],
    "سورة {s} · صفحة {p}": ["Surah {s} · Page {p}", "Sourate {s} · Page {p}"],
    " · من الدقيقة {t}": [" · from {t}", " · à partir de {t}"],
    "لا توجد حلقة لهذه الصفحة بعد.": ["There's no episode for this page yet.", "Pas encore d'épisode pour cette page."],
    "جارٍ تحميل نص الصفحة…": ["Loading the page text…", "Chargement du texte de la page…"],
    "تعذّر تحميل نص الصفحة الآن. تأكد من الاتصال وحاول مرة أخرى.": ["Couldn't load the page text. Check your connection and try again.", "Impossible de charger le texte de la page. Vérifiez votre connexion et réessayez."],
    "✓ حُفظت": ["✓ Saved", "✓ Enregistrée"],
    "✓ نُسخ الرابط": ["✓ Link copied", "✓ Lien copié"],

    // ---------- sign-in ----------
    "انتهت الجلسة، سجّل الدخول مرة أخرى.": ["Your session ended. Please sign in again.", "Session expirée. Reconnectez-vous."],
    "لا يوجد اتصال الآن؛ سيُحفظ عند عودة الاتصال.": ["No connection now. It will save when you're back online.", "Pas de connexion. L'enregistrement se fera au retour du réseau."],
    "تعذّر الحفظ الآن، سنحاول مرة أخرى.": ["Couldn't save just now. Trying again soon.", "Enregistrement impossible pour l'instant. Nouvel essai bientôt."],
    "الآن": ["just now", "à l'instant"],
    "قبل {n} دقيقة": ["{n} min ago", "il y a {n} min"],
    "جارٍ الحفظ…": ["Saving…", "Enregistrement…"],
    "آخر حفظ: {w}": ["Last saved: {w}", "Dernier enregistrement : {w}"],
    "اكتب بريدًا إلكترونيًا صحيحًا.": ["Enter a valid email.", "Saisissez un e-mail valide."],
    "جارٍ الإرسال…": ["Sending…", "Envoi…"],
    "طلبات كثيرة؛ حاول بعد دقائق.": ["Too many requests. Try again in a few minutes.", "Trop de demandes. Réessayez dans quelques minutes."],
    "لا يوجد اتصال بالإنترنت.": ["No internet connection.", "Pas de connexion Internet."],
    "تعذّر الإرسال. تأكد من البريد وحاول بعد قليل.": ["Couldn't send. Check the email and try again shortly.", "Envoi impossible. Vérifiez l'e-mail et réessayez."],
    "اكتب الرمز كما وصلك.": ["Enter the code as you received it.", "Saisissez le code reçu."],
    "جارٍ التأكيد…": ["Checking…", "Vérification…"],
    "الرمز غير صحيح أو انتهت صلاحيته.": ["The code is wrong or has expired.", "Code incorrect ou expiré."],
    // ---------- self-test game ----------
    "اختبر نفسك": ["Test yourself", "Testez-vous"],
    "حاسب نفسك": ["Self-review", "Examen de soi"],
    "حاسب نفسك: صفحة {n}": ["Self-review: page {n}", "Examen de soi : page {n}"],
    "أسئلة صادقة بينك وبين نفسك من دروس هذه الصفحة. لا نقاط ولا حكم، وإجاباتك تبقى معك.": ["Honest questions between you and yourself, from this page's lessons. No score, no judging, and your answers stay with you.", "Des questions sincères entre vous et vous-même, tirées de cette page. Ni note ni jugement, vos réponses restent avec vous."],
    "غالبًا": ["Often", "Souvent"],
    "أحيانًا": ["Sometimes", "Parfois"],
    "نادرًا": ["Rarely", "Rarement"],
    "اعرض اقتراحاتي": ["Show my suggestions", "Voir mes suggestions"],
    "خطوتك القادمة": ["Your next step", "Votre prochaine étape"],
    "اخترنا لك من إجاباتك ما يستحق أن تبدأ به:": ["From your answers, here is where to start:", "D'après vos réponses, voici par où commencer :"],
    "ما شاء الله، ثبّتك الله": ["Wonderful, may God keep you steady", "Magnifique, que Dieu vous affermisse"],
    "فكرة تزيدك قربًا": ["An idea to grow closer", "Une idée pour vous rapprocher"],
    "ارجع إلى هذه الأسئلة بعد أسبوع وانظر كيف تغيّرت.": ["Come back to these questions in a week and see how you've changed.", "Revenez à ces questions dans une semaine et voyez ce qui a changé."],
    "عدّل إجاباتي": ["Change my answers", "Modifier mes réponses"],
    "اختبر نفسك: صفحة {n}": ["Test yourself: page {n}", "Testez-vous : page {n}"],
    "تحدي سورة {s}": ["Surah {s} challenge", "Défi de la sourate {s}"],
    "تحدي الصفحات {a} إلى {b}": ["Pages {a} to {b} challenge", "Défi des pages {a} à {b}"],
    "{n} سؤالًا من هذه الحلقات": ["{n} questions from these episodes", "{n} questions de ces épisodes"],
    "{n} سؤالًا من كل حلقات السورة": ["{n} questions from every episode of the surah", "{n} questions de tous les épisodes de la sourate"],
    "أسئلة من كل حلقات السورة": ["Questions from every episode of the surah", "Questions de tous les épisodes de la sourate"],
    "سؤال {i} من {n}": ["Question {i} of {n}", "Question {i} sur {n}"],
    "النقاط {n}": ["Points {n}", "Points {n}"],
    "صِل كل كلمة بمعناها": ["Match each word to its meaning", "Reliez chaque mot à son sens"],
    "أكمل الكلمة الناقصة في الآية": ["Fill in the missing word in the verse", "Complétez le mot manquant du verset"],
    "رتّب الآيات كما في المصحف": ["Put the verses in Mushaf order", "Remettez les versets dans l'ordre du Mushaf"],
    "اضغط على الآية الأولى ثم التي بعدها": ["Tap the first verse, then the next", "Touchez le premier verset, puis le suivant"],
    "صح أم خطأ؟": ["True or false?", "Vrai ou faux ?"],
    "صح": ["True", "Vrai"],
    "خطأ": ["False", "Faux"],
    "ما معنى هذه الكلمة؟": ["What does this word mean?", "Que signifie ce mot ?"],
    "من أي حلقة هذه الآية؟": ["Which episode is this verse from?", "De quel épisode vient ce verset ?"],
    "أحسنت!": ["Well done!", "Bravo !"],
    "ليست هذه": ["Not quite.", "Pas tout à fait."],
    "الصواب: {a}": ["The answer: {a}", "La réponse : {a}"],
    "أخطأت {n} مرة": ["{n} wrong tries", "{n} erreurs"],
    "التالي": ["Next", "Suivant"],
    "النتيجة": ["See result", "Résultat"],
    "{n} من 3 نجوم": ["{n} of 3 stars", "{n} étoiles sur 3"],
    "ممتاز! أتقنت هذه الحلقة": ["Excellent! You've mastered this episode", "Excellent ! Vous maîtrisez cet épisode"],
    "جيد جدًا، بقي القليل": ["Very good, almost there", "Très bien, presque parfait"],
    "بداية طيبة، راجع الحلقة وحاول مرة أخرى": ["Good start. Review the episode and try again", "Bon début. Revoyez l'épisode et réessayez"],
    "شاهد الحلقة مرة أخرى ثم حاول": ["Watch the episode again, then try", "Revoyez l'épisode, puis réessayez"],
    "أصبت {r} من {n}": ["{r} of {n} right", "{r} sur {n} justes"],
    "أيام متتالية: {n}": ["Days in a row: {n}", "Jours d'affilée : {n}"],
    "أعد ما أخطأت فيه ({n})": ["Retry the ones I missed ({n})", "Refaire mes erreurs ({n})"],
    "العب من جديد": ["Play again", "Rejouer"],
    "أكملت الربط، وأخطأت {n} مرة": ["Matched them all, with {n} wrong tries", "Tout est relié, avec {n} erreur(s)"],
  // ---------- sync code ----------
    "☁ المزامنة": ["☁ Sync", "☁ Synchro"],
    "تسجيل الدخول": ["Sign in", "Connexion"],
    "حسابي": ["My account", "Mon compte"],
    "☁ متزامن": ["☁ Synced", "☁ Synchronisé"],
    "المزامنة بين الأجهزة": ["Sync across devices", "Synchroniser vos appareils"],
    "احفظ مشاهداتك ومحفوظاتك وملاحظاتك على الإنترنت، وافتحها على أي جهاز برمزك الخاص.": ["Save your progress, saved pages and notes online, and open them on any device with your own code.", "Enregistrez votre progression, vos pages et vos notes en ligne, et retrouvez-les sur tout appareil avec votre code."],
    "أنشئ رمزًا لي": ["Create my code", "Créer mon code"],
    "عندك رمز من جهاز آخر؟": ["Have a code from another device?", "Vous avez un code d'un autre appareil ?"],
    "رمز المزامنة": ["Sync code", "Code de synchro"],
    "افتح": ["Open", "Ouvrir"],
    "رمزك الخاص": ["Your code", "Votre code"],
    "اكتب هذا الرمز على جهاز آخر لتجد كل شيء هناك. احتفظ به ولا تشاركه.": ["Type this code on another device to find everything there. Keep it safe and don't share it.", "Saisissez ce code sur un autre appareil pour tout y retrouver. Gardez-le et ne le partagez pas."],
    "انسخ الرمز": ["Copy code", "Copier le code"],
    "إيقاف على هذا الجهاز": ["Stop on this device", "Arrêter sur cet appareil"],
    "اكتب الرمز كاملًا كما يظهر على جهازك الآخر.": ["Type the whole code as it shows on your other device.", "Saisissez le code complet tel qu'il apparaît sur l'autre appareil."],
    "لم نجد هذا الرمز. تأكد منه وحاول مرة أخرى.": ["We couldn't find this code. Check it and try again.", "Code introuvable. Vérifiez-le et réessayez."],
    "نُسخ الرمز.": ["Code copied.", "Code copié."],
    "الرمز محدد؛ انسخه من القائمة.": ["The code is selected; copy it from the menu.", "Le code est sélectionné ; copiez-le depuis le menu."]
  };

  // surah names: Arabic as in the Mushaf, and in Latin letters for English and French
  const SN_AR = ["الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس", "هود", "يوسف", "الرعد", "إبراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه", "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم", "لقمان", "السجدة", "الأحزاب", "سبأ", "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر", "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف", "محمد", "الفتح", "الحجرات", "ق", "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة", "الحشر", "الممتحنة", "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة", "المعارج", "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الإنسان", "المرسلات", "النبأ", "النازعات", "عبس", "التكوير", "الانفطار", "المطففين", "الانشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد", "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات", "القارعة", "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر", "المسد", "الإخلاص", "الفلق", "الناس"];
  const SN_LAT = ["Al-Fatihah","Al-Baqarah","Al-Imran","An-Nisa","Al-Ma'idah","Al-An'am","Al-A'raf","Al-Anfal","At-Tawbah","Yunus","Hud","Yusuf","Ar-Ra'd","Ibrahim","Al-Hijr","An-Nahl","Al-Isra","Al-Kahf","Maryam","Ta-Ha","Al-Anbiya","Al-Hajj","Al-Mu'minun","An-Nur","Al-Furqan","Ash-Shu'ara","An-Naml","Al-Qasas","Al-Ankabut","Ar-Rum","Luqman","As-Sajdah","Al-Ahzab","Saba","Fatir","Ya-Sin","As-Saffat","Sad","Az-Zumar","Ghafir","Fussilat","Ash-Shura","Az-Zukhruf","Ad-Dukhan","Al-Jathiyah","Al-Ahqaf","Muhammad","Al-Fath","Al-Hujurat","Qaf","Adh-Dhariyat","At-Tur","An-Najm","Al-Qamar","Ar-Rahman","Al-Waqi'ah","Al-Hadid","Al-Mujadilah","Al-Hashr","Al-Mumtahanah","As-Saff","Al-Jumu'ah","Al-Munafiqun","At-Taghabun","At-Talaq","At-Tahrim","Al-Mulk","Al-Qalam","Al-Haqqah","Al-Ma'arij","Nuh","Al-Jinn","Al-Muzzammil","Al-Muddaththir","Al-Qiyamah","Al-Insan","Al-Mursalat","An-Naba","An-Nazi'at","Abasa","At-Takwir","Al-Infitar","Al-Mutaffifin","Al-Inshiqaq","Al-Buruj","At-Tariq","Al-A'la","Al-Ghashiyah","Al-Fajr","Al-Balad","Ash-Shams","Al-Layl","Ad-Duha","Ash-Sharh","At-Tin","Al-Alaq","Al-Qadr","Al-Bayyinah","Az-Zalzalah","Al-Adiyat","Al-Qari'ah","At-Takathur","Al-Asr","Al-Humazah","Al-Fil","Quraysh","Al-Ma'un","Al-Kawthar","Al-Kafirun","An-Nasr","Al-Masad","Al-Ikhlas","Al-Falaq","An-Nas"];
  const latinOf = ar => { const i = SN_AR.indexOf(String(ar).trim()); return i < 0 ? "" : SN_LAT[i]; };
  function T(s, v){
    let o = s;
    if (L !== "ar" && v && typeof v.s === "string" && latinOf(v.s)) v = Object.assign({}, v, {s: latinOf(v.s) + " (" + v.s.trim() + ")"});
    if (L !== "ar") { const e = D[s]; if (e) o = e[L === "en" ? 0 : 1]; }
    if (v) o = o.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));
    return o;
  }

  // translate the fixed text of the page once, before the app starts
  function translatePage(){
    if (L === "ar") return;
    const root = document.documentElement;
    root.lang = L; root.dir = "ltr";
    document.title = T(document.title);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => {
      const t = n.nodeValue.trim();
      if (t && D[t]) n.nodeValue = n.nodeValue.replace(t, T(t));
    });
    document.querySelectorAll("[placeholder],[aria-label],[title]").forEach(el => {
      ["placeholder", "aria-label", "title"].forEach(a => {
        const t = el.getAttribute(a);
        if (t && D[t.trim()]) el.setAttribute(a, T(t.trim()));
      });
    });
    document.querySelectorAll("[data-t]").forEach(el => {
      const e = D[el.dataset.t];
      if (e) el.innerHTML = e[L === "en" ? 0 : 1];   // fixed text from this file only
    });
  }

  // the language picker in the header
  function addPicker(){
    const hb = document.querySelector(".hb");
    if (!hb) return;
    const s = document.createElement("select");
    s.id = "lang"; s.className = "theme lang"; s.setAttribute("aria-label", T("اللغة"));
    Object.keys(NAMES).forEach(k => {
      const o = document.createElement("option");
      o.value = k; o.textContent = NAMES[k]; o.lang = k;
      if (k === L) o.selected = true;
      s.appendChild(o);
    });
    s.addEventListener("change", () => {
      try { localStorage.setItem(KEY, s.value); } catch (e) {}
      location.reload();
    });
    hb.appendChild(s);
  }

  window.LANG = L;
  window.T = T;
  window.SURAH_LATIN = SN_LAT;
  window.surahLatin = latinOf;
  window.LOCALE = L === "en" ? "en-GB" : L === "fr" ? "fr-FR" : "ar-EG";
  translatePage();
  addPicker();
})();
