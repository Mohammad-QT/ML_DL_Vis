import type { Lang } from '../i18n/ui';

export const ANALOGIES: Record<string, { en: string; ar: string }> = {
  '0/start': {
    en: 'Like teaching a child to recognize cats by showing lots of cat photos instead of writing a rulebook of ear angles.',
    ar: 'زي لما تعلّم طفل يميّز القطط من صور كثيرة بدل ما تعطيه دفتر قوانين لطول الأذن والشوارب.',
  },
  '1/missing': {
    en: 'Like filling a blank cell in a class attendance sheet with the typical value so the whole grade calculation does not break.',
    ar: 'زي لما تعوّض خانة فاضية في جدول علامات بالقيمة المتوسطة عشان ما يخرب حساب المعدل.',
  },
  '1/categories': {
    en: 'Like turning color labels ("Red", "Blue") into simple yes/no light switches because a calculator can only do math on numbers.',
    ar: 'زي تحويل الكلمات («أحمر»، «أزرق») لمفاتيح 0 و1 لأن الآلة الحاسبة ما بتفهم غير الأرقام.',
  },
  '1/split': {
    en: 'Like keeping the final exam questions locked in a drawer while you study practice problems, so your grade tests real understanding.',
    ar: 'زي إنك تخبّي أسئلة الامتحان النهائي بدرج وما تشوفها وقت الدراسة عشان تعرف إذا فهمت عن جد ولا حفظت.',
  },
  '1/scaling': {
    en: 'Like converting height in meters and salary in thousands onto the same 0-to-10 ruler so the bigger number does not drown out the smaller one.',
    ar: 'زي توحيد وحدة القياس على نفس المسطرة عشان رقم الراتب الكبير ما يغطّي على رقم العمر الصغير.',
  },
  '2/linear': {
    en: 'Like laying a single straight ruler down the middle of scattered dots to guess tomorrow’s price from today’s trend.',
    ar: 'زي إنك تحط مسطرة مستقيمة واحدة بنص النقاط عشان تتوقّع السعر الجاي حسب الاتجاه العام.',
  },
  '2/multiple': {
    en: 'Like pricing a house by combining its size, bedrooms, and neighborhood instead of looking at size alone.',
    ar: 'زي تسعير بيت من مساحته وعدد غرفه ومنطقته مع بعض بدل ما تطلع على المساحة لحالها.',
  },
  '2/polynomial': {
    en: 'Like bending a flexible wire through the dots instead of using a stiff ruler — gentle bends fit well, too many bends chase noise.',
    ar: 'زي استخدام سلك مرن ينحني مع النقاط بدل مسطرة جامدة — انحناءة لطيفة بتزبط، بس انحناءات كثيرة بتحفظ الضوضاء.',
  },
  '2/svr': {
    en: 'Like drawing a rubber tube around your line: tiny wobbles inside the tube are ignored, and only big misses outside pull on it.',
    ar: 'زي رسم أنبوب حوالين الخط: الأخطاء الصغيرة جوا الأنبوب ما بتهمّ، وبس النقاط اللي برّاه بتشد الخط.',
  },
  '2/tree': {
    en: 'Like a game of 20 Questions — each yes/no split narrows the possibilities until you land on an estimated number.',
    ar: 'زي لعبة «20 سؤال» — كل سؤال نعم/لا بيضيق الاحتمالات لحد ما توصل لقيمة متوقّعة.',
  },
  '2/forest': {
    en: 'Like asking 50 different weather forecasters for a temperature estimate and taking their average so one bad guess cancels out.',
    ar: 'زي إنك تسأل 50 شخص عن توقّع الحرارة وتاخد المتوسط، فلو واحد غلط الباقيين بيعدّلوا النتيجة.',
  },
  '2/gradient-descent': {
    en: 'Like walking downhill in thick fog by feeling the slope under your feet and taking small steps until you hit the valley floor.',
    ar: 'زي المشي لتحت بتلة وسط ضباب كثيف: بتحس ميل الأرض تحت رجليك وبتاخد خطوات صغيرة لحد ما توصل للقاع.',
  },
  '2/regularization': {
    en: 'Like telling an overly enthusiastic student: keep your answer simple unless extra complexity really improves the score.',
    ar: 'زي تنبيه لطالب متحمّس زيادة: خلّي إجابتك بسيطة وما تعقّدها إلا إذا فعلاً بتحسّن النتيجة.',
  },
  '3/logistic': {
    en: 'Like drawing a straight fence between two groups and reporting a confidence percentage ("80% sure it is a buy").',
    ar: 'زي رسم سياج مستقيم بين مجموعتين مع نسبة ثقة («متأكد بنسبة 80% إنه اشترى»).',
  },
  '3/knn': {
    en: 'Like moving to a new neighborhood and guessing which restaurant is best by asking the K closest neighbors.',
    ar: 'زي إنك تسكن بحي جديد وتسأل أقرب K جيران عن أحسن مطعم وتمشي مع رأي الأغلبية.',
  },
  '3/svm': {
    en: 'Like painting the widest possible crosswalk between two lanes of traffic so neither side accidentally drifts across.',
    ar: 'زي تخطيط أعرض شارع فاضي بين حارتين عشان السيارات من الطرفين ما تدخل على بعضها بالغلط.',
  },
  '3/ksvm': {
    en: 'Like lifting flat tangled dots into 3D space so a single flat sheet of paper can suddenly slice neatly between them.',
    ar: 'زي إنك ترفع نقاط متشابكة من ورقة لمساحة ثلاثية الأبعاد عشان ورقة مسطحة تفصلهم بسهولة.',
  },
  '3/nb': {
    en: 'Like a detective adding up independent clues ("urgent", "free money", "click now") to judge how likely an email is spam.',
    ar: 'زي محقق بيجمع دلائل منفصلة («عاجل»، «ربح»، «اضغط الآن») عشان يقدّر إذا الإيميل مزعج.',
  },
  '3/tree': {
    en: 'Like a doctor’s symptom flowchart: "Fever?" → "Cough?" → keep asking simple questions until you reach a diagnosis.',
    ar: 'زي مخطط أسئلة عند الطبيب: «في حرارة؟» ← «في سعال؟» ← لحد ما توصل للتشخيص.',
  },
  '3/forest': {
    en: 'Like a panel of judges voting on a talent show — each tree sees slightly different clues, and the majority vote wins.',
    ar: 'زي لجنة تحكيم بتصوّت: كل شجرة بتشوف جزء مختلف من المعطيات والقرار للأغلبية.',
  },
  '4/kmeans': {
    en: 'Like placing K coffee-shop pins on a city map and sliding each pin to the center of the people who walk to it.',
    ar: 'زي وضع K دبابيس لمقاهي على خريطة وتحريك كل دبوس لمركز الزبائن الأقرب إله.',
  },
  '4/hierarchical': {
    en: 'Like building a family tree of items — start by pairing the two closest ones and keep merging groups up the ladder.',
    ar: 'زي بناء شجرة عائلة: بتبلّش تجمع أقرب نقطتين مع بعض وبتكمّل تدمج المجموعات لفوق.',
  },
  '4/dbscan': {
    en: 'Like spotting crowded party groups from above — tight circles become clusters, while lone guests standing far away are marked as outliers.',
    ar: 'زي مراقبة حفلة من فوق: التجمّعات القريبة بتصير مجموعات، واللي واقف لحاله بعيد يعتبر نقطة شاذة.',
  },
  '4/grid': {
    en: 'Like laying a transparent chessboard over a city map, counting houses inside each square, and colouring touching busy squares as one neighbourhood.',
    ar: 'زي وضع شبكة مربّعات شفافة فوق خريطة مدينة، تعدّ البيوت جوا كل مربّع وتلوّن المربّعات المزدحمة المتجاورة كحي واحد.',
  },
  '4/gmm': {
    en: 'Like shining soft overlapping spotlights on a stage — dancers standing between two beams belong 60% to the left light and 40% to the right.',
    ar: 'زي كشّافات ضوء ناعمة ومتداخلة على مسرح — اللي واقف بالنص بينهم بكون 60% بالضوء اليسار و40% بالضوء اليمين.',
  },
  '5/apriori': {
    en: 'Like a supermarket noticing people who grab pasta almost always grab tomato sauce too, then pruning rare combos early.',
    ar: 'زي سوبرماركت بيلاحظ إن اللي بيشتري معكرونة غالباً بيشتري صلصة، وبيشطب التوليفات النادرة بدري.',
  },
  '5/eclat': {
    en: 'Like flipping receipts upside down: for each item, list every basket number that holds it and just intersect those lists.',
    ar: 'زي إنك تقلب الفواتير: لكل سلعة بتكتب أرقام السلات اللي فيها، وبتلاقي التقاطع بسرعة.',
  },
  '6/ucb': {
    en: 'Like trying restaurants on vacation: favor your favorite spot, but still test quiet ones you have barely visited yet.',
    ar: 'زي تجربة مطاعم بسفرة: بتروح للأحسن لحد هسا، بس بتجرّب كمان المطاعم اللي ما زرتها غير مرة.',
  },
  '6/thompson': {
    en: 'Like pulling slot-machine levers using educated hunches — arms with higher uncertainty occasionally draw a lucky guess and get tested.',
    ar: 'زي تجربة عدة أزرار بفرصة عشوائية ذكية: الزر غير المجرب كثير أحيانًا بياخد فرصة جديدة وينفحص.',
  },
  '6/q-learning': {
    en: 'Like playing a maze video game and jotting a tiny tip on every tile ("go right here") after discovering where the treasure and traps are.',
    ar: 'زي لعبة متاهة بتكتب فيها ملاحظة صغيرة على كل مربع («لف يمين») بعد ما تكتشف وين الكنز ووين الفخ.',
  },
  '7/bag-of-words': {
    en: 'Like dumping a book page into a bag and just counting how many times each word appears, ignoring word order.',
    ar: 'زي إنك ترمي كلمات صفحة جوا كيس وتعدّ كل كلمة كم مرة تكررت بدون ما تهتم بالترتيب.',
  },
  '7/sentiment': {
    en: 'Like scanning a movie review for smile words ("amazing", "loved") vs frown words ("boring", "waste") to tally the overall mood.',
    ar: 'زي قراءة مراجعة فيلم وعدّ الكلمات الإيجابية («رائع») مقابل السلبية («ممل») عشان تحكم على الانطباع العام.',
  },
  '8/ann': {
    en: 'Like a team passing notes through layers: beginners spot tiny clues, managers combine them, and the boss makes the final call.',
    ar: 'زي فريق بيمرّر ملاحظات عبر طبقات: أول طبقة بتلقط إشارات صغيرة، الوسطى بتجمعها، والأخيرة بتطلع القرار.',
  },
  '8/cnn': {
    en: 'Like sliding a small magnifying glass over a photo to spot edges first, then shapes, then whole objects like eyes or wheels.',
    ar: 'زي تحريك عدسة مكبرة صغيرة فوق صورة: أول شي بتلقط الحواف، بعدين الأشكال، وبعدين الأشياء الكاملة.',
  },
  '9/pca': {
    en: 'Like photographing a 3D statue from the best single angle so its flat shadow preserves as much detail as possible.',
    ar: 'زي تصوير تمثال ثلاثي الأبعاد من أحسن زاوية عشان ظلّه المسطّح يحفظ أكبر قدر ممكن من التفاصيل.',
  },
  '9/lda': {
    en: 'Like angling a flashlight between two stacked boxes so their shadows separate cleanly on the wall with zero overlap.',
    ar: 'زي توجيه ضوء بين مجموعتين عشان ظلّهم على الحيط ينفصل عن بعضه بأوضح شكل ممكن.',
  },
  '9/kernel-pca': {
    en: 'Like unrolling a spiral Swiss-roll cake flat on a table so points that curve around each other finally sit neatly side by side.',
    ar: 'زي فرد كيكة ملفوفة (سويسرول) بشكل مسطح على الطاولة عشان النقاط الملفوفة تنفرد وتترتب جنب بعض.',
  },
  '10/metrics': {
    en: 'Like judging a smoke alarm: catching real fires (recall) vs avoiding annoying false alarms on burnt toast (precision).',
    ar: 'زي تقييم جهاز إنذار الحريق: يهمّك يلقط الحريق الحقيقي وما يرنّ بالغلط كل ما احترق توست.',
  },
  '10/cv': {
    en: 'Like judging a baker on 5 different taste tests instead of just 1 lucky slice so you know they are consistently good.',
    ar: 'زي تقييم طبّاخ بـ 5 تجارب مختلفة بدل لقمة وحدة عشان تتأكد إنه مستواه ثابت ومش بس حظ.',
  },
  '10/grid': {
    en: 'Like systematically testing every coffee temperature and brew time on a neat checklist to find the best cup.',
    ar: 'زي تجربة كل درجات الحرارة وأوقات التحضير بجدول مرتّب لحد ما تلاقي أطيب كاسة.',
  },
  '10/boost': {
    en: 'Like a study group where each new tutor focuses specifically on the exact mistakes the previous tutor got wrong.',
    ar: 'زي مجموعة دراسة كل أستاذ جديد فيها بيركّز بالذات على الأخطاء اللي غلط فيها الأستاذ اللي قبله.',
  },
};

export function getAnalogy(lessonKey: string | undefined, lang: Lang): string | undefined {
  if (!lessonKey) return undefined;
  return ANALOGIES[lessonKey]?.[lang];
}
