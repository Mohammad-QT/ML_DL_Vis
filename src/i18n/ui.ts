// UI strings. English is a draft for the owner's review; Arabic is a first-pass translation.
export const LANGS = ['en', 'ar'] as const;
export type Lang = (typeof LANGS)[number];

type Dict = Record<string, string>;
export const pick = <D extends Dict>(d: { en: D; ar: D }, lang: Lang) => d[lang];

/** Site URL for a path written without base or language prefix, e.g. `learn/3-classification/knn/`. */
export function href(lang: Lang, path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return base + (lang === 'ar' ? 'ar/' : '') + path.replace(/^\//, '');
}

/** Split a pathname into its language and the path after base + language prefix. */
export function parsePath(pathname: string): { lang: Lang; path: string } {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  let rest = pathname.startsWith(base) ? pathname.slice(base.length) : pathname.replace(/^\//, '');
  if (rest === 'ar' || rest.startsWith('ar/')) return { lang: 'ar', path: rest.slice(3) };
  return { lang: 'en', path: rest };
}

export const learn = {
  en: {
    mode: 'Learn view', simple: 'Simple', detailed: 'Detailed',
    animation: 'Step animation', pause: 'Pause', play: 'Play animation', step: 'Step {n} of {total}',
    prevStep: 'Previous step', nextStep: 'Next step', goToStep: 'Go to step {n}', stepControls: 'Step controls',
    neighbours: 'K = 5', query: 'New point', classA: 'Class A', classB: 'Class B', votes: 'Votes',
    input: 'Input', output: 'Output', label: 'Label', loss: 'Loss', error: 'Error',
    weightedSum: 'Weighted sum + bias', activation: 'Activation', weights: 'Update weights', boundary: 'Boundary',
    pixels: 'Pixels', featureMap: 'Feature map', filter: '3 × 3 filter', pool: '2 × 2 max', pooled: 'Pooled map',
    maps: 'Second layer', flatten: 'Flatten', prediction: 'Digit scores',
  },
  ar: {
    mode: 'طريقة العرض', simple: 'مبسّط', detailed: 'مفصّل',
    animation: 'رسم متحرّك للخطوات', pause: 'إيقاف مؤقت', play: 'تشغيل الرسم', step: 'الخطوة {n} من {total}',
    prevStep: 'الخطوة السابقة', nextStep: 'الخطوة التالية', goToStep: 'انتقل إلى الخطوة {n}', stepControls: 'التحكّم بالخطوات',
    neighbours: 'K = 5', query: 'نقطة جديدة', classA: 'الفئة أ', classB: 'الفئة ب', votes: 'الأصوات',
    input: 'المدخل', output: 'المخرج', label: 'الفئة الفعلية', loss: 'الخسارة', error: 'الخطأ',
    weightedSum: 'مجموع موزون + انحياز', activation: 'تفعيل', weights: 'تحديث الأوزان', boundary: 'الحدّ الفاصل',
    pixels: 'البكسلات', featureMap: 'خريطة السمات', filter: 'مرشّح 3 × 3', pool: 'أقصى قيمة 2 × 2', pooled: 'خريطة مصغّرة',
    maps: 'الطبقة الثانية', flatten: 'فرد الخرائط', prediction: 'درجات الأرقام',
  },
};

export const common = {
  en: {
    brand: 'AI Visual', nav_course: 'Course', nav_pick: 'Pick an algorithm', nav_compare: 'Compare',
    m_knn: 'K-Nearest Neighbors', m_logistic: 'Logistic Regression', m_svm: 'Support Vector Machine', m_ksvm: 'Kernel SVM',
    m_nb: 'Naive Bayes', m_tree: 'Decision Tree', m_forest: 'Random Forest',
    s_knn: 'blobs that hug the data', s_logistic: 'one straight line', s_svm: 'the widest straight gap', s_ksvm: 'smooth curves and islands',
    s_nb: 'soft ovals around each class', s_tree: 'a staircase of boxes', s_forest: 'many staircases, averaged',
    p_C: 'C · how strict the margin is', p_gamma: 'Gamma · how wiggly', p_depth: 'Max depth', p_trees: 'Trees',
    p_none: 'No settings to tune. What you see is what it learns.',
    m_linear: 'Linear Regression', m_multiple: 'Multiple Linear Regression', m_polynomial: 'Polynomial Regression', m_svr: 'SVR',
    rs_linear: 'one straight line', rs_polynomial: 'a smooth bend', rs_svr: 'a smooth curve inside a tube', rs_tree: 'a staircase of flat steps', rs_forest: 'many staircases, averaged smooth',
    p_degree: 'Degree · how bendy', p_epsilon: 'Epsilon · tube width', p_none_reg: 'No settings to tune. The best straight line is found in one step.',
    d_line: 'Straight line', d_curve: 'Curve', d_steps: 'Steps', d_sine: 'Noisy sine', d_outliers: 'Outliers',
    train_r2: 'Train R²', test_r2: 'Test R²', goal_r2: 'Test R² of at least {t}', residuals: 'Show residuals',
    legend_resid: 'Short lines show how far each test point is from the curve.',
    board_label: 'Interactive board. Tab to focus it, arrow keys move the cursor, Enter adds a point. The scores are read out beside it.', hint_add_reg: 'Click to add a point. Hover to see what the curve predicts. With the keyboard: Tab to the board, move with the arrow keys, add with Enter.',
    hint_tap_reg: 'Tap to add a point. Touch and hold to see what the curve predicts.',
    soon: 'Coming soon',
    theme_toggle: 'Switch between dark and light',
    lang_switch: 'Language',
    p_k: 'Neighbours (K)',
    d_blobs: 'Two groups', d_moons: 'Moons', d_circles: 'Circles', d_xor: 'XOR', clear: 'Clear', resplit: 'New test split',
    cls_a: "Didn't buy", cls_b: 'Bought', adding: 'Adding', data: 'Data',
    train: 'Train', test: 'Test', legend_test: 'Ringed points are test data. The model never trains on them.',
    hint_add: 'Click to add a point. Shift-click adds the other class. With the keyboard: Tab to the board, move with the arrow keys, add with Enter (Shift+Enter adds the other class).',
    hint_tap: 'Tap to add a point. Pick the class with the buttons. Touch and hold to see what the model predicts.',
    goal: 'Goal', goal_test: 'Test score of at least {t}%', win: 'Goal reached. Nice work.', win_before: 'You reached this goal before.',
    copyright: '© 2026 Mohammad Ismael Al-Qatameen. All rights reserved.',
    site_desc: 'Learn machine learning and deep learning with AI Visual. Watch models fit your data live in English and Arabic lessons with Google Colab notebooks.',
    nf_h: 'This page is not here', nf_p: 'The link may be old or mistyped. Try the home page or the course route.', nf_home: 'Go to the home page', skip: 'Skip to content',
    undo: 'Undo', full: 'Full screen', full_exit: 'Exit full screen', close: 'Close', data_more: 'Data',
    flip: 'Adding {c}. Tap to switch class.', tip_dock: 'Tap the board to add a point. The bar at the bottom holds the setting, the class and the data.',
    reset: 'Reset', copy_link: 'Copy link', copied: 'Copied to clipboard',
    show_mistakes: 'Show mistakes', show_ovals: 'Show class ovals',
    legend_sv: 'Outer ink ring = support vector.', legend_sv_reg: 'Outer ink ring = point outside the tube (support vector).',
    diag_over: 'Overfitting: high train, lower test',
    diag_under: 'Underfitting: too simple for this shape',
    diag_good: 'Good balance on unseen points',
    cm_title: 'Test results', cm_correct: 'Correct', cm_missed: 'Missed',
    cm_tp: 'TP', cm_fp: 'FP', cm_fn: 'FN', cm_tn: 'TN',
    missions_h: 'Try these',
    tree_h: 'How this tree decides', tree_note: 'Showing top 4 levels. Hover the board to light up the path.',
    ro_votes: '{b}/{k} neighbours → {cls}', ro_pred: 'x = {x} → ŷ = {y}', ro_res: 'error = {e}',
    hint_drag: 'Drag a point to move it · Alt-click or right-click to remove.',
    glossary_btn: 'Glossary', drawer_close: 'Close', drawer_search: 'Filter terms…',
    pwa_update: 'A new version of AI Visual is ready.', pwa_reload: 'Reload',
    deeper_switch: 'Want a worked example & the maths? Switch to Detailed →',
    deeper_example: 'Worked example', deeper_maths: 'The maths', deeper_when: 'When to use it',
    copy_code: 'Copy code', explain_code: 'Explain lines', explain_hide: 'Hide explanation',
    synced_badge: 'Synced with your Play setting', sync_reset: 'Reset',
    colab_try_h: 'Try this in Colab',
    retry_predict: 'Try another dataset',
    ar_colab_h: 'Quick guide to the Colab notebook',
    recap_h: 'At a glance: compare every model in this part',
    recap_col_model: 'Model', recap_col_shape: 'Line shape', recap_col_scale: 'Needs scaling?',
    recap_col_curve: 'Curves?', recap_col_knob: 'Main setting', recap_col_exp: 'Explainable?',
    recap_yes: 'Yes', recap_no: 'No', recap_some: 'Somewhat', recap_compare: 'Compare',
    exp_import: 'Loads the tool you need from scikit-learn.',
    exp_scaler: 'StandardScaler shifts features to mean 0 and spread 1. Fit on train only so test data never leaks in.',
    exp_fit_trans: 'fit_transform learns the mean/spread on training data and scales it. transform reuses those exact numbers on test data.',
    exp_fit: 'Trains the model on the training points only.',
    exp_predict: 'Runs the trained model on unseen test points to measure how well it generalises.',
    exp_poly: 'Builds extra columns (x², x³, …) so a linear model can fit a curved line.',
    exp_seed: 'random_state fixes the random shuffle so you get the same result every run.',
    exp_boost: 'early_stopping_rounds stops adding trees once the test score stops improving.',
    run_code: 'Run', stop_code: 'Stop', clear_out: 'Clear',
    show_setup: 'Show setup', hide_setup: 'Hide setup',
    download_py: 'Download .py',
    py_boot: 'Starting Python in your browser (first run only)…',
    py_pkgs: 'Loading {p}…',
    py_running: 'Running…',
    py_done: 'Done in {s}s',
    py_stopped: 'Stopped.',
    py_empty: 'Finished with no printed output.',
    py_out_h: 'Output',
    py_tf_note: 'This lesson uses TensorFlow, which needs a full Python runtime — run it in Colab or locally below.',
    more_run_h: 'More ways to run (Colab / local)',
    local_uvx: 'Or one command with uv (no manual install):',
    code_edit_label: 'Editable Python code',
    code_hint_keys: 'Ctrl+Enter to run',
  },
  ar: {
    brand: 'AI Visual', nav_course: 'الدورة', nav_pick: 'اختر خوارزمية', nav_compare: 'قارن',
    m_knn: 'أقرب الجيران (K-NN)', m_logistic: 'الانحدار اللوجستي', m_svm: 'آلة المتجهات الداعمة', m_ksvm: 'SVM بالنواة',
    m_nb: 'بايز الساذج', m_tree: 'شجرة القرار', m_forest: 'الغابة العشوائية',
    s_knn: 'مناطق تلتف حول البيانات', s_logistic: 'خط مستقيم واحد', s_svm: 'أعرض فجوة مستقيمة', s_ksvm: 'منحنيات ناعمة وجزر',
    s_nb: 'أشكال بيضاوية حول كل صنف', s_tree: 'درج من المستطيلات', s_forest: 'عدة سلالم بمتوسطها',
    p_C: 'C · مدى صرامة الهامش', p_gamma: 'Gamma · مدى التعرّج', p_depth: 'أقصى عمق', p_trees: 'عدد الأشجار',
    p_none: 'لا إعدادات لضبطها. ما تراه هو ما يتعلّمه.',
    m_linear: 'الانحدار الخطي', m_multiple: 'الانحدار الخطي المتعدد', m_polynomial: 'الانحدار متعدد الحدود', m_svr: 'SVR',
    rs_linear: 'خط مستقيم واحد', rs_polynomial: 'انحناءة ناعمة', rs_svr: 'منحنى ناعم داخل أنبوب', rs_tree: 'درج من خطوات مسطّحة', rs_forest: 'عدة سلالم بمتوسطها الناعم',
    p_degree: 'الدرجة · مدى الانحناء', p_epsilon: 'Epsilon · عرض الأنبوب', p_none_reg: 'لا إعدادات لضبطها. يُعثر على أفضل خط مستقيم في خطوة واحدة.',
    d_line: 'خط مستقيم', d_curve: 'منحنى', d_steps: 'درجات', d_sine: 'موجة جيبية مشوّشة', d_outliers: 'قيم شاذة',
    train_r2: 'R² التدريب', test_r2: 'R² الاختبار', goal_r2: 'R² اختبار لا يقل عن {t}', residuals: 'أظهر البواقي',
    legend_resid: 'الخطوط القصيرة تُظهر بُعد كل نقطة اختبار عن المنحنى.',
    board_label: 'لوحة تفاعلية. اضغط Tab للوصول إليها، وتحرّك بمفاتيح الأسهم، وأضف نقطة بالمفتاح Enter. تُقرأ النتائج بجانبها.', hint_add_reg: 'انقر لإضافة نقطة. مرّر المؤشر لترى ما يتوقّعه المنحنى. بلوحة المفاتيح: اضغط Tab للوصول إلى اللوحة، وتحرّك بالأسهم، وأضف بالمفتاح Enter.',
    hint_tap_reg: 'المس لإضافة نقطة. المس مطوّلًا لترى ما يتوقّعه المنحنى.',
    soon: 'قريبًا',
    theme_toggle: 'التبديل بين الوضع الداكن والفاتح',
    lang_switch: 'اللغة',
    p_k: 'عدد الجيران (K)',
    d_blobs: 'مجموعتان', d_moons: 'هلالان', d_circles: 'دوائر', d_xor: 'XOR', clear: 'مسح', resplit: 'تقسيم اختبار جديد',
    cls_a: 'لم يشترِ', cls_b: 'اشترى', adding: 'إضافة', data: 'البيانات',
    train: 'تدريب', test: 'اختبار', legend_test: 'النقاط المحاطة بحلقة هي بيانات اختبار. النموذج لا يتدرّب عليها أبدًا.',
    hint_add: 'انقر لإضافة نقطة. Shift مع النقر يضيف الصنف الآخر. بلوحة المفاتيح: اضغط Tab للوصول إلى اللوحة، وتحرّك بالأسهم، وأضف بالمفتاح Enter (Shift+Enter يضيف الصنف الآخر).',
    hint_tap: 'المس لإضافة نقطة. اختر الصنف من الأزرار. المس مطوّلًا لترى ما يتوقّعه النموذج.',
    goal: 'الهدف', goal_test: 'درجة اختبار لا تقل عن {t}%', win: 'تحقّق الهدف. أحسنت.', win_before: 'سبق أن حققت هذا الهدف.',
    copyright: '© 2026 محمد إسماعيل القطامين. جميع الحقوق محفوظة.',
    site_desc: 'تعلّم تعلّم الآلة والتعلّم العميق مع AI Visual. شاهد النماذج تتدرّب على بياناتك مباشرة في دروس بالإنجليزية والعربية، مع دفاتر Google Colab.',
    nf_h: 'هذه الصفحة غير موجودة', nf_p: 'قد يكون الرابط قديمًا أو مكتوبًا بخطأ. جرّب الصفحة الرئيسية أو مسار الدورة.', nf_home: 'اذهب إلى الصفحة الرئيسية', skip: 'تخطَّ إلى المحتوى',
    undo: 'تراجع', full: 'ملء الشاشة', full_exit: 'الخروج من ملء الشاشة', close: 'إغلاق', data_more: 'البيانات',
    flip: 'تضيف الآن: {c}. المس للتبديل بين الصنفين.', tip_dock: 'المس اللوحة لإضافة نقطة. الشريط في الأسفل فيه الإعداد والصنف والبيانات.',
    reset: 'إعادة ضبط', copy_link: 'نسخ الرابط', copied: 'تم النسخ',
    show_mistakes: 'أظهر الأخطاء', show_ovals: 'أظهر توزيع الأصناف',
    legend_sv: 'الحلقة الخارجية = متجه داعم (support vector).', legend_sv_reg: 'الحلقة الخارجية = نقطة خارج الأنبوب (متجه داعم).',
    diag_over: 'فرط تخصيص: تدريب عالٍ واختبار أقل',
    diag_under: 'تبسيط زائد: النموذج أبسط من شكل البيانات',
    diag_good: 'توازن جيد على النقاط الجديدة',
    cm_title: 'نتائج الاختبار', cm_correct: 'صحيح', cm_missed: 'خطأ',
    cm_tp: 'TP', cm_fp: 'FP', cm_fn: 'FN', cm_tn: 'TN',
    missions_h: 'جرّب هذه الخطوات',
    tree_h: 'كيف تتخذ هذه الشجرة قرارها', tree_note: 'تُعرض أول 4 مستويات. مرّر المؤشر فوق اللوحة لإضاءة المسار.',
    ro_votes: '{b}/{k} جيران ← {cls}', ro_pred: 'x = {x} ← ŷ = {y}', ro_res: 'الخطأ = {e}',
    hint_drag: 'اسحب أي نقطة لتحريكها · Alt+نقر أو نقر بالزر الأيمن للحذف.',
    glossary_btn: 'المصطلحات', drawer_close: 'إغلاق', drawer_search: 'ابحث عن مصطلح…',
    pwa_update: 'يتوفّر تحديث جديد من AI Visual.', pwa_reload: 'تحديث',
    deeper_switch: 'تريد مثالًا بالأرقام والفكرة الرياضية؟ انتقل إلى «مفصّل» ←',
    deeper_example: 'مثال بالأرقام', deeper_maths: 'الفكرة الرياضية', deeper_when: 'متى تستخدمه',
    copy_code: 'نسخ الكود', explain_code: 'اشرح السطور', explain_hide: 'إخفاء الشرح',
    synced_badge: 'متزامن مع إعدادك في «جرّب»', sync_reset: 'إعادة',
    colab_try_h: 'جرّب تعديل هذا في Colab',
    retry_predict: 'جرّب بيانات جديدة',
    ar_colab_h: 'دليل سريع لدفتر <bdi>Colab</bdi> (الدفتر بالإنجليزية)',
    recap_h: 'نظرة سريعة: قارن كل نماذج هذا الجزء',
    recap_col_model: 'النموذج', recap_col_shape: 'شكل الخط', recap_col_scale: 'يحتاج توحيد مقياس؟',
    recap_col_curve: 'منحنيات؟', recap_col_knob: 'الإعداد الرئيسي', recap_col_exp: 'سهل الشرح؟',
    recap_yes: 'نعم', recap_no: 'لا', recap_some: 'جزئيًا', recap_compare: 'قارن',
    exp_import: 'يستورد الأداة المطلوبة من مكتبة scikit-learn.',
    exp_scaler: 'يُوحّد المقياس لمتوسط 0 وتشتّت 1. يُدرَّب على بيانات التدريب فقط لمنع تسرّب بيانات الاختبار.',
    exp_fit_trans: 'fit_transform يتعلّم المتوسط والانحراف من التدريب ويُطبّقه. transform يعيد استخدام نفس الأرقام على الاختبار.',
    exp_fit: 'يدرّب النموذج على بيانات التدريب فقط.',
    exp_predict: 'يختبر النموذج على نقاط جديدة لم يرها لقياس قدرته على التعميم.',
    exp_poly: 'يضيف أعمدة جديدة (x², x³, …) حتى يتمكّن النموذج الخطي من رسم منحنى.',
    exp_seed: 'random_state يثبّت الترتيب العشوائي لتظهر نفس النتيجة في كل تشغيل.',
    exp_boost: 'early_stopping_rounds يوقف إضافة الأشجار عندما تتوقف درجة الاختبار عن التحسّن.',
    run_code: 'شغّل الكود', stop_code: 'إيقاف', clear_out: 'مسح',
    show_setup: 'إظهار التجهيز', hide_setup: 'إخفاء التجهيز',
    download_py: 'تنزيل .py',
    py_boot: 'جاري تشغيل Python في المتصفح (أول مرة فقط)…',
    py_pkgs: 'جاري تحميل {p}…',
    py_running: 'جاري التنفيذ…',
    py_done: 'اكتمل في {s} ث',
    py_stopped: 'تم الإيقاف.',
    py_empty: 'انتهى التنفيذ بدون ناتج مطبوع.',
    py_out_h: 'الناتج',
    py_tf_note: 'هذا الدرس يستخدم TensorFlow ويحتاج بيئة Python كاملة — شغّله عبر Colab أو محليًا في الأسفل.',
    more_run_h: 'طرق أخرى للتشغيل (Colab / محليًا)',
    local_uvx: 'أو بأمر واحد عبر uv (بدون تثبيت يدوي):',
    code_edit_label: 'كود Python قابل للتعديل',
    code_hint_keys: 'Ctrl+Enter للتشغيل',
  },
};

/** Text shared by every lesson page. Per-lesson copy lives in `src/content/lessons/`. */
export const lesson = {
  en: {
    crumb_part: 'Classification', kicker: 'Part 3 · Classification · lesson {n} of 7',
    fp_cap: 'Its line:',
    s1: 'Learn', s2: 'Play', s3: 'Check', s4: 'Code',
    idea_h: 'The idea', steps_h: 'How it decides', play_h: 'Try it', play_help: 'How to use', quiz_h: 'Quick check', code_h: 'The code',
    predict_h: 'Predict the line',
    predict_p: 'Here is the data. Which picture shows the line this model draws? Pick one to find out.',
    predict_right: 'Right.', predict_wrong: 'Not this one.',
    beat_h: 'Beat the score',
    beat_p: 'The data and the split are fixed. Move the slider until the test score reaches the goal.',
    code_p: 'Edit the code and press Run to execute it right here — or open the full notebook below.',
    colab: 'Open in Colab', compare_cta: 'See {m} next to another algorithm',
    next: 'Next: {m}', prev: 'Previous: {m}', route: 'Back to the route',
    progress: 'Classification · {n} of 7 done',
    r_crumb_part: 'Regression', r_kicker: 'Part 2 · Regression · lesson {n} of {total}', r_progress: 'Regression · {n} of 8 done',
    beat_r2_p: 'The data and the split are fixed. Move the sliders until the test R² reaches the goal.',
    compare_reg: 'See {m} next to another regressor',
  },
  ar: {
    crumb_part: 'التصنيف', kicker: 'الجزء 3 · التصنيف · الدرس {n} من 7',
    fp_cap: 'خطّه:',
    s1: 'تعلّم', s2: 'جرّب', s3: 'اختبر', s4: 'الكود',
    idea_h: 'الفكرة', steps_h: 'كيف يقرّر', play_h: 'جرّبها بنفسك', play_help: 'طريقة الاستخدام', quiz_h: 'اختبار سريع', code_h: 'الكود',
    predict_h: 'توقّع الخط',
    predict_p: 'هذه هي البيانات. أي صورة تُظهر الخط الذي يرسمه هذا النموذج؟ اختر واحدة لتعرف.',
    predict_right: 'صحيح.', predict_wrong: 'ليست هذه.',
    beat_h: 'تجاوز الدرجة',
    beat_p: 'البيانات والتقسيم ثابتان. حرّك المنزلق حتى تصل درجة الاختبار إلى الهدف.',
    code_p: 'عدّل الكود واضغط «شغّل الكود» لتنفيذه هنا مباشرة — أو افتح الدفتر كاملًا بالأسفل.',
    colab: 'افتح في Colab', compare_cta: 'شاهد {m} بجانب خوارزمية أخرى',
    next: 'التالي: {m}', prev: 'السابق: {m}', route: 'العودة إلى المسار',
    progress: 'التصنيف · أنهيت {n} من 7',
    r_crumb_part: 'الانحدار', r_kicker: 'الجزء 2 · الانحدار · الدرس {n} من {total}', r_progress: 'الانحدار · أنهيت {n} من 8',
    beat_r2_p: 'البيانات والتقسيم ثابتان. حرّك المنزلقات حتى يصل R² الاختبار إلى الهدف.',
    compare_reg: 'شاهد {m} بجانب نموذج انحدار آخر',
  },
};

/** Extra text for the Part 0 and Part 1 lesson template (it reuses `lesson` for the tabs and buttons). */
export const prep = {
  en: {
    part0: 'Start here', part1: 'Prepare the data',
    kicker0: 'Part 0 · Start here', kicker1: 'Part 1 · Prepare the data · lesson {n} of 4',
    progress0: 'Start here', progress1: 'Prepare the data · {n} of 4',
    n_start: 'Start here', n_missing: 'Missing values', n_categories: 'Text categories', n_split: 'Train/test split', n_scaling: 'Feature scaling',
    code_p: 'Edit the code and press Run to execute it right here — or open the full notebook below.',
  },
  ar: {
    part0: 'ابدأ من هنا', part1: 'جهّز البيانات',
    kicker0: 'الجزء 0 · ابدأ من هنا', kicker1: 'الجزء 1 · جهّز البيانات · الدرس {n} من 4',
    progress0: 'ابدأ من هنا', progress1: 'جهّز البيانات · أنهيت {n} من 4',
    n_start: 'ابدأ من هنا', n_missing: 'القيم المفقودة', n_categories: 'الفئات النصية', n_split: 'تقسيم التدريب والاختبار', n_scaling: 'توحيد المقياس',
    code_p: 'عدّل الكود واضغط «شغّل الكود» لتنفيذه هنا مباشرة — أو افتح الدفتر كاملًا بالأسفل.',
  },
};

/** Extra text for the Part 10 lesson template (it reuses `lesson` for the tabs and buttons). */
export const sel = {
  en: {
    part: 'Model selection', kicker: 'Part 10 · Model selection · lesson {n} of {total}', progress: 'Model selection · {n} of 4',
    n_cv: 'k-fold cross-validation', n_grid: 'Grid search', n_boost: 'XGBoost',
    code_p: 'Edit the code and press Run to execute it right here — or open the full notebook below.',
  },
  ar: {
    part: 'اختيار النموذج', kicker: 'الجزء 10 · اختيار النموذج · الدرس {n} من {total}', progress: 'اختيار النموذج · أنهيت {n} من 4',
    n_cv: 'التحقق المتقاطع k-fold', n_grid: 'البحث الشبكي', n_boost: 'XGBoost',
    code_p: 'عدّل الكود واضغط «شغّل الكود» لتنفيذه هنا مباشرة — أو افتح الدفتر كاملًا بالأسفل.',
  },
};

export const cluster = {
  en: {
    part: 'Clustering', kicker: 'Part 4 · Clustering · lesson {n} of {total}',
    n_kmeans: 'K-Means', n_hierarchical: 'Hierarchical clustering',
    code_p: 'Edit the code and press Run to execute it right here, or open the full notebook below for more plots.',
  },
  ar: {
    part: 'التجميع', kicker: 'الجزء 4 · التجميع · الدرس {n} من {total}',
    n_kmeans: 'كي-مينز', n_hierarchical: 'التجميع الهرمي',
    code_p: 'عدّل الكود واضغط «شغّل الكود» لتنفيذه هنا مباشرة، أو افتح الدفتر كاملًا لمزيد من الرسوم.',
  },
} as const;

export const rules = {
  en: {
    part: 'Association rules', kicker: 'Part 5 · Association rules · lesson {n} of 2',
    n_apriori: 'Apriori', n_eclat: 'Eclat', code_p: 'Edit the code and press Run to execute it right here, or open the full notebook below to explore 500 baskets.',
    presets: 'Basket presets', breakfast: 'Breakfast shop', pasta_night: 'Pasta night', random: 'Random',
    min_support: 'Minimum support', min_confidence: 'Minimum confidence', baskets: 'Baskets', items: 'Basket items',
    edit_basket: 'Edit basket {id}', empty_basket: 'Empty',
    bread: 'Bread', milk: 'Milk', eggs: 'Eggs', coffee: 'Coffee', tea: 'Tea', cereal: 'Cereal', pasta: 'Pasta', sauce: 'Sauce', cheese: 'Cheese',
    levels: 'Apriori levels', levels_help: 'Counts cover candidates Apriori generates. A missing subset lets it skip counting a candidate’s baskets.',
    level_size: 'Size {n}', level_frequent: 'Frequent: {n}', level_subset: 'Missing subset: {n}', level_support: 'Below support: {n}',
    tid_lists: 'Basket IDs by item', first_item: 'First item', second_item: 'Second item',
    intersection: 'Shared basket IDs: {ids} · support {support}', none: 'None',
    rule_table: 'Rules by lift', pair_table: 'Pairs by support', rule: 'Rule', pair: 'Pair', support: 'Support', confidence: 'Confidence', lift: 'Lift',
    rule_help: 'Hover over a rule or select it to highlight baskets containing both sides. Select it again to clear.',
    pair_help: 'Select a pair to compare its two ID lists.',
    no_rules: 'No rules meet both thresholds.', no_pairs: 'No pairs meet the support threshold.', separator: ', ', arrow: '→',
  },
  ar: {
    part: 'قواعد الارتباط', kicker: 'الجزء 5 · قواعد الارتباط · الدرس {n} من 2',
    n_apriori: 'أبريوري', n_eclat: 'إكلات', code_p: 'عدّل الكود واضغط «شغّل الكود» لتنفيذه هنا مباشرة، أو افتح الدفتر كاملًا لاستكشاف 500 سلّة.',
    presets: 'مجموعات السلال الجاهزة', breakfast: 'متجر الإفطار', pasta_night: 'ليلة المعكرونة', random: 'عشوائي',
    min_support: 'الحد الأدنى للدعم', min_confidence: 'الحد الأدنى للثقة', baskets: 'السلال', items: 'عناصر السلّة',
    edit_basket: 'تعديل السلّة {id}', empty_basket: 'فارغة',
    bread: 'خبز', milk: 'حليب', eggs: 'بيض', coffee: 'قهوة', tea: 'شاي', cereal: 'حبوب الإفطار', pasta: 'معكرونة', sauce: 'صلصة', cheese: 'جبن',
    levels: 'مستويات أبريوري', levels_help: 'تحسب الأعداد المجموعات التي ترشّحها الخوارزمية فقط. إذا غابت مجموعة فرعية، تتجاوز الخوارزمية عدّ سلال المجموعة المرشّحة.',
    level_size: 'الحجم {n}', level_frequent: 'متكرّرة: {n}', level_subset: 'مجموعة فرعية غائبة: {n}', level_support: 'دون حد الدعم: {n}',
    tid_lists: 'أرقام السلال لكل عنصر', first_item: 'العنصر الأول', second_item: 'العنصر الثاني',
    intersection: 'أرقام السلال المشتركة: {ids} · الدعم {support}', none: 'لا يوجد',
    rule_table: 'القواعد حسب الرفع', pair_table: 'الأزواج حسب الدعم', rule: 'القاعدة', pair: 'الزوج', support: 'الدعم', confidence: 'الثقة', lift: 'الرفع',
    rule_help: 'مرّر المؤشر فوق قاعدة أو اخترها لإبراز السلال التي تضمّ طرفيها. اخترها مجددًا لإلغاء التحديد.',
    pair_help: 'اختر زوجًا لمقارنة قائمتي أرقام سلاله.',
    no_rules: 'لا توجد قواعد تستوفي الحدّين.', no_pairs: 'لا توجد أزواج تستوفي حد الدعم.', separator: '، ', arrow: '←',
  },
} as const;

export const nlp = {
  en: {
    part: 'Natural language processing', kicker: 'Part 7 · Natural language processing · lesson {n} of 2',
    'n_bag-of-words': 'Bag of words', n_sentiment: 'Sentiment classifier',
    code_p: 'Edit the code and press Run to execute it right here on the café reviews, or open the full notebook below.',
  },
  ar: {
    part: 'معالجة اللغة الطبيعية', kicker: 'الجزء 7 · معالجة اللغة الطبيعية · الدرس {n} من 2',
    'n_bag-of-words': 'حقيبة الكلمات', n_sentiment: 'مصنّف المشاعر',
    code_p: 'عدّل الكود واضغط «شغّل الكود» لتنفيذه هنا مباشرة على مراجعات المقهى، أو افتح الدفتر كاملًا بالأسفل.',
  },
} as const;

export const dimred = {
  en: {
    part: 'Dimensionality reduction', kicker: 'Part 9 · Dimensionality reduction · lesson {n} of 3',
    n_pca: 'PCA', n_lda: 'LDA', 'n_kernel-pca': 'Kernel PCA',
    code_p: 'Run this on the example data. Open the notebook for the test score and plots.',
  },
  ar: {
    part: 'تقليل الأبعاد', kicker: 'الجزء 9 · تقليل الأبعاد · الدرس {n} من 3',
    n_pca: 'تحليل المكوّنات الرئيسية', n_lda: 'التحليل التمييزي الخطي', 'n_kernel-pca': 'تحليل المكوّنات الرئيسية بالنواة',
    code_p: 'شغّل الكود على بيانات المثال. افتح الدفتر لترى نتيجة الاختبار والرسوم.',
  },
} as const;

export const deep = {
  en: {
    part: 'Deep learning', kicker: 'Part 8 · Deep learning · lesson {n} of 2',
    n_ann: 'Neural networks (MLP)', n_cnn: 'Convolutional networks (CNN)',
    code_p: 'This is the core of the notebook. Open it in Colab to train the network, plot what it learned and change the layers.',
  },
  ar: {
    part: 'التعلّم العميق', kicker: 'الجزء 8 · التعلّم العميق · الدرس {n} من 2',
    n_ann: 'الشبكات العصبية (MLP)', n_cnn: 'الشبكات الالتفافية (CNN)',
    code_p: 'هذا هو جوهر الدفتر. افتحه في Colab لتدريب الشبكة ورسم ما تعلّمته وتغيير الطبقات.',
  },
} as const;

export const extras = {
  en: {
    'gradient-descent': 'Gradient descent', regularization: 'Ridge and Lasso', dbscan: 'DBSCAN',
    'q-learning': 'Q-learning', metrics: 'Precision, recall and the ROC curve',
    qCode: 'Train the grid-world agent from scratch. Open the notebook to plot what it learns.',
  },
  ar: {
    'gradient-descent': 'الانحدار التدرّجي', regularization: 'تنظيم ريدج ولاسو', dbscan: 'التجميع الكثافي DBSCAN',
    'q-learning': 'تعلّم Q', metrics: 'الإحكام والاستدعاء ومنحنى ROC',
    qCode: 'درّب وكيل الشبكة من البداية. افتح الدفتر لرسم ما يتعلّمه.',
  },
} as const;

export const rl = {
  en: {
    part: 'Reinforcement learning', kicker: 'Part 6 · Reinforcement learning · lesson {n} of {total}',
    n_ucb: 'Upper confidence bound', n_thompson: 'Thompson sampling',
    code_p: 'Replay 10,000 rounds from the example CSV. Open the notebook to compare policies and plot the results.',
  },
  ar: {
    part: 'التعلّم المعزّز', kicker: 'الجزء 6 · التعلّم المعزّز · الدرس {n} من {total}',
    n_ucb: 'الحد الأعلى للثقة', n_thompson: 'أخذ العينات بطريقة تومبسون',
    code_p: 'أعِد تشغيل 10,000 جولة من ملف البيانات. افتح الدفتر لمقارنة السياسات ورسم النتائج.',
  },
} as const;

/** Course navigation, progress, code options and the offline app. */
export const nav = {
  en: {
    course: 'Course', toc: 'Course contents', close: 'Close the course menu',
    part: 'Part {n}', count: '{d} of {n}', overall: '{d} of {n} lessons done', bar: '{p} · {d} of {n} done',
    here: 'You are here', st_none: 'Not started', st_started: 'In progress', st_done: 'Done',
    saved: 'Progress is saved in this browser only.',
    reset: 'Reset progress', reset_q: 'Erase all your progress on this device?', reset_yes: 'Yes, erase it', cancel: 'Cancel',
    reset_done: 'Progress erased.',
    install: 'Install the app', install_d: 'Works offline once installed.',
    step: 'Step {n} of 4',
    next_h: 'Next lesson', next_part: 'Part {n} · {p}',
    end_h: 'You reached the end of the course for now',
    end_p: 'You finished the last lesson. Go back to the route to revisit any lesson.', end_cta: 'Back to the route',
    cont: 'Continue where you left off', cont_part: 'Part {n} · {p}',
    collapse: 'Collapse the course menu', expand: 'Expand the course menu',
    show_all: 'Show all parts', focus: 'Show only my part', cont_tag: 'Continue here',
    cmp_t: 'Compare two algorithms', cmp_d: 'Same data, side by side',
    cmpf_k: 'Key feature', cmpf_h: 'Put two algorithms <mark>side by side</mark>',
    cmpf_p: 'Same points, same train/test split, two models. Add a point and both boards redraw, so you see at once which line fits better and which one overfits.',
    cmpf_cta: 'Open Compare', cmpf_try: 'Or start from a pair:', vs: 'vs',
    download: 'Download notebook (.ipynb)',
    local_h: 'Run it on your computer (VS Code or Jupyter)',
    local_1: 'Install Python 3 from python.org. On Windows, tick “Add python.exe to PATH”.',
    local_2: 'Open a terminal and install the libraries:',
    local_3: 'Open the downloaded <code>.ipynb</code> file in VS Code (with the Jupyter extension) or in Jupyter, then run the cells from top to bottom.',
    local_builtin: 'The notebook gets its data from scikit-learn, so you can run it offline after installing the libraries.',
    local_generated: 'The notebook creates its own example, so you can run it offline after installing the libraries.',
    local_mnist: 'The notebook downloads the MNIST digits (about 11 MB) the first time it runs, so keep the internet on for that run.',
    local_net: 'The notebook reads its data from GitHub, so keep the internet on when you run it. To work fully offline, also download the <a href="{u}" target="_blank" rel="noopener">datasets folder</a> and change the URL in the notebook to the local file name.',
  },
  ar: {
    course: 'الدورة', toc: 'محتويات الدورة', close: 'أغلق قائمة الدورة',
    part: 'الجزء {n}', count: '{d} من {n}', overall: 'أنهيت {d} من {n} درسًا', bar: '{p} · أنهيت {d} من {n}',
    here: 'أنت هنا', st_none: 'لم تبدأ', st_started: 'قيد التعلّم', st_done: 'مكتمل',
    saved: 'يُحفظ تقدّمك في هذا المتصفح فقط.',
    reset: 'إعادة ضبط التقدّم', reset_q: 'هل تريد مسح كل تقدّمك على هذا الجهاز؟', reset_yes: 'نعم، امسحه', cancel: 'إلغاء',
    reset_done: 'مُسح التقدّم.',
    install: 'ثبّت التطبيق', install_d: 'يعمل دون إنترنت بعد تثبيته.',
    step: 'الخطوة {n} من 4',
    next_h: 'الدرس التالي', next_part: 'الجزء {n} · {p}',
    end_h: 'وصلت إلى نهاية الدورة حاليًا',
    end_p: 'أنهيت آخر درس. عد إلى المسار لتراجع أي درس.', end_cta: 'العودة إلى المسار',
    cont: 'تابع من حيث توقفت', cont_part: 'الجزء {n} · {p}',
    collapse: 'صغّر قائمة الدورة', expand: 'وسّع قائمة الدورة',
    show_all: 'أظهر كل الأجزاء', focus: 'أظهر جزئي فقط', cont_tag: 'تابع من هنا',
    cmp_t: 'قارن بين خوارزميتين', cmp_d: 'البيانات نفسها، جنبًا إلى جنب',
    cmpf_k: 'ميزة أساسية', cmpf_h: 'ضع خوارزميتين <mark>جنبًا إلى جنب</mark>',
    cmpf_p: 'النقاط نفسها، وتقسيم التدريب والاختبار نفسه، ونموذجان. أضف نقطة فتُعاد رسم اللوحتين معًا، فترى فورًا أي خط يناسب البيانات أكثر وأيهما يفرط في التكيّف.',
    cmpf_cta: 'افتح المقارنة', cmpf_try: 'أو ابدأ بزوج جاهز:', vs: 'ضد',
    download: 'نزّل الدفتر (<bdi>.ipynb</bdi>)',
    local_h: 'شغّله على حاسوبك (<bdi>VS Code</bdi> أو <bdi>Jupyter</bdi>)',
    local_1: 'ثبّت Python 3 من موقع python.org. على Windows فعّل خيار “Add python.exe to PATH”.',
    local_2: 'افتح الطرفية (Terminal) وثبّت المكتبات:',
    local_3: 'افتح ملف <code>.ipynb</code> الذي نزّلته في VS Code (مع إضافة Jupyter) أو في Jupyter، ثم شغّل الخلايا من الأعلى إلى الأسفل.',
    local_builtin: 'يحصل الدفتر على بياناته من <bdi>scikit-learn</bdi>، لذا يمكنك تشغيله دون إنترنت بعد تثبيت المكتبات.',
    local_generated: 'ينشئ الدفتر مثاله بنفسه، لذا يمكنك تشغيله دون إنترنت بعد تثبيت المكتبات.',
    local_mnist: 'ينزّل الدفتر أرقام <bdi>MNIST</bdi> (نحو 11 ميغابايت) في أول تشغيل، لذا أبقِ الإنترنت متصلًا في تلك المرة.',
    local_net: 'يقرأ الدفتر بياناته من GitHub، لذا أبقِ الإنترنت متصلًا عند تشغيله. لتعمل دون إنترنت تمامًا، نزّل أيضًا <a href="{u}" target="_blank" rel="noopener">مجلد البيانات</a> وغيّر الرابط في الدفتر إلى اسم الملف المحلي.',
  },
};

/** Fill `{name}` placeholders. */
export const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
