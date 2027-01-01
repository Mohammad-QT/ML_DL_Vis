// Cumulative Part Review content for Parts 1-10 (bilingual EN & AR, zero emojis).
// Covers within-part comparisons, cumulative comparisons vs earlier parts, similar-name traps, and diagnostic quizzes.
import type { Lang } from '../i18n/ui';

export const PART_REVIEW_IDS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] as const;
export type ReviewPartId = (typeof PART_REVIEW_IDS)[number];

type Bi = { en: string; ar: string };

export interface ReviewAlgoRow {
  lessonKey: string;
  idea: Bi;
  bestWhen: Bi;
  watchOut: Bi;
}

export interface ReviewVsPrev {
  title: Bi;
  diff: Bi;
}

export interface ReviewLookalike {
  a: string;
  b: string;
  contrast: Bi;
}

export interface ReviewQuizItem {
  id: string;
  lessonKey: string;
  q: Bi;
  options: { en: [string, string, string]; ar: [string, string, string] };
  correct: 0 | 1 | 2;
  why: Bi;
}

export interface PartReviewData {
  part: ReviewPartId;
  summary: Bi;
  algorithms: ReviewAlgoRow[];
  vsPrevious: ReviewVsPrev[];
  lookalikes: ReviewLookalike[];
  quiz: ReviewQuizItem[];
}

export const bi = (v: Bi, lang: Lang) => v[lang];

export const PART_REVIEWS: Record<ReviewPartId, PartReviewData> = {
  '1': {
    part: '1',
    summary: {
      en: 'Before fitting any model, raw tables need clean blanks, numeric categories, an honest train/test split, and matching scales.',
      ar: 'قبل ما تدرّب أي نموذج، البيانات الخام بتحتاج تنظيف الفراغات، تحويل النصوص لأرقام، تقسيم عادل للتدريب والاختبار، وتوحيد المقياس.',
    },
    algorithms: [
      {
        lessonKey: '1/missing',
        idea: { en: 'Fill blanks with mean, median, or mode (or drop broken rows).', ar: 'تعويض الفراغات بالمتوسط أو الوسيط أو المنوال (أو حذف الصفوف الناقصة).' },
        bestWhen: { en: 'A few cells are empty in numeric or text columns.', ar: 'يكون عندك خلايا فاضية قليلة بأعمدة الأرقام أو النصوص.' },
        watchOut: { en: 'Compute the mean/median on training rows only.', ar: 'احسب المتوسط أو الوسيط من بيانات التدريب فقط.' },
      },
      {
        lessonKey: '1/categories',
        idea: { en: 'Turn text categories into separate 0/1 columns (One-Hot).', ar: 'تحويل الفئات النصية لأعمدة مستقلة بقيم 0 و1 (One-Hot).' },
        bestWhen: { en: 'Categories have no natural order (e.g. Jordan, Egypt, Oman).', ar: 'الفئات ما إلها ترتيب طبيعي (مثل أسماء مدن أو بلدان).' },
        watchOut: { en: 'Giving them 0, 1, 2 tricks models into inventing a fake order.', ar: 'إعطاؤها أرقام 0، 1، 2 بخدع النموذج بترتيب غير موجود.' },
      },
      {
        lessonKey: '1/split',
        idea: { en: 'Hold out unseen rows before training starts.', ar: 'حجز صفوف مخفية للاختبار قبل ما يبلّش أي تدريب.' },
        bestWhen: { en: 'Every single supervised project — always step zero.', ar: 'كل مشروع تعلّم موجّه بدون استثناء — خطوة أساسية دايمًا.' },
        watchOut: { en: 'Never tune or inspect test rows while building the model.', ar: 'لا تدرّب أو تضبط إعداداتك على بيانات الاختبار أبدًا.' },
      },
      {
        lessonKey: '1/scaling',
        idea: { en: 'Put every numeric column on the same ruler.', ar: 'وضع كل الأعمدة الرقمية على نفس المسطرة والمقياس.' },
        bestWhen: { en: 'Using distance or margin models (K-NN, SVM, K-Means, PCA).', ar: 'استخدام نماذج المسافة أو الهامش (K-NN، SVM، K-Means، PCA).' },
        watchOut: { en: 'Call fit_transform on train only, then transform on test.', ar: 'استعمل fit_transform على التدريب فقط، ثم transform على الاختبار.' },
      },
    ],
    vsPrevious: [
      {
        title: { en: 'Part 1 vs Part 0 (Start here)', ar: 'الجزء 1 مقارنةً بالجزء 0 (ابدأ من هنا)' },
        diff: {
          en: 'Part 0 teaches how to read the boards and notebooks; Part 1 transforms messy real-world CSV files into clean matrices every later model expects.',
          ar: 'الجزء 0 بعلمك تقرأ اللوحات والدفاتر؛ الجزء 1 بحوّل الجداول الفوضوية لبيانات نظيفة بتحتاجها كل النماذج القادمة.',
        },
      },
    ],
    lookalikes: [
      {
        a: 'fit_transform()',
        b: 'transform()',
        contrast: {
          en: 'fit_transform learns mean & spread from train AND scales it. transform reuses those exact numbers on test so nothing leaks.',
          ar: 'fit_transform بتعلّم المتوسط والانحراف من التدريب وبوحّد المقياس. transform بتعيد نفس الأرقام على الاختبار بدون تسريب.',
        },
      },
      {
        a: 'Label Encoding',
        b: 'One-Hot Encoding',
        contrast: {
          en: 'Label assigns 0, 1, 2 (implies order). One-Hot adds 0/1 flags with no fake ranking between categories.',
          ar: 'Label بعطي أرقام 0، 1، 2 (يوحي بترتيب). One-Hot بضيف أعمدة 0/1 بدون أي ترتيب وهمي بين الفئات.',
        },
      },
    ],
    quiz: [
      {
        id: 'p1-q1',
        lessonKey: '1/missing',
        q: { en: 'A salary column has 3 missing cells and one huge billionaire outlier. Which fill value stays fairest?', ar: 'عمود رواتب فيه 3 خانات فاضية وراتب واحد ضخم جدًا (قيمة شاذة). أي تعويض أعدل؟' },
        options: {
          en: ['Use the column median', 'Replace blanks with zero', 'Use the column mean'],
          ar: ['استخدام الوسيط (Median)', 'استبدال الفراغات بصفر', 'استخدام المتوسط (Mean)'],
        },
        correct: 0,
        why: {
          en: 'The median ignores extreme outliers, while the mean gets dragged upward by the billionaire.',
          ar: 'الوسيط ما بتأثر بالقيم الشاذة الضخمة، بينما المتوسط بنسحب لفوق بسبب الراتب الضخم.',
        },
      },
      {
        id: 'p1-q2',
        lessonKey: '1/categories',
        q: { en: 'A "City" column lists Amman, Cairo, and Dubai. How should you encode it for a linear model?', ar: 'عمود «المدينة» فيه عمّان والقاهرة ودبي. كيف تحوّله لنموذج خطي؟' },
        options: {
          en: ['One-Hot 0/1 columns', 'Numbers 1, 2, and 3', 'Keep them as raw text'],
          ar: ['أعمدة One-Hot بقيم 0/1', 'أرقام 1 و2 و3', 'تركها نصوص كما هي'],
        },
        correct: 0,
        why: {
          en: 'Cities have no numeric order; One-Hot prevents the model from treating Dubai as "3x Amman".',
          ar: 'المدن ما إلها ترتيب رقمي؛ One-Hot بمنع النموذج يتخيّل إن دبي بتساوي «ثلاث أضعاف عمّان».',
        },
      },
      {
        id: 'p1-q3',
        lessonKey: '1/split',
        q: { en: 'You want to know if your model truly works on new customers. When do you separate the test set?', ar: 'بدك تعرف إذا نموذجك فعلًا شغّال على زبائن جدد. متى بتفصل بيانات الاختبار؟' },
        options: {
          en: ['Before scaling or fitting', 'After fitting the final model', 'Only if train score is low'],
          ar: ['قبل توحيد المقياس أو التدريب', 'بعد ما يخلص التدريب بالكامل', 'فقط إذا نتيجة التدريب ضعيفة'],
        },
        correct: 0,
        why: {
          en: 'Splitting first guarantees the test set never leaks into preprocessing or training choices.',
          ar: 'الفصل من البداية بضمن إن بيانات الاختبار ما بتتسرّب أبدًا للتجهيز أو التدريب.',
        },
      },
      {
        id: 'p1-q4',
        lessonKey: '1/scaling',
        q: { en: 'Age is 18-65 while Salary is 300-50,000. You call StandardScaler on test data. Which method do you run?', ar: 'العمر بين 18 و65 والراتب بين 300 و50,000. أي دالة بتستدعيها على بيانات الاختبار؟' },
        options: {
          en: ['scaler.transform(X_test)', 'scaler.fit_transform(X_test)', 'scaler.fit(X_test)'],
          ar: ['scaler.transform(X_test)', 'scaler.fit_transform(X_test)', 'scaler.fit(X_test)'],
        },
        correct: 0,
        why: {
          en: 'Always reuse the mean and std learned from training data via transform(), never refit on test.',
          ar: 'دايمًا أعد استخدام متوسط وانحراف بيانات التدريب عبر transform()، ولا تعيد fit على الاختبار.',
        },
      },
    ],
  },

  '2': {
    part: '2',
    summary: {
      en: 'Regression predicts a continuous number (price, salary, temperature) and judges accuracy with R² and error distance.',
      ar: 'الانحدار بتوقّع رقم مستمر (سعر، راتب، حرارة) وبقيس الجودة بـ R² وبعد النقاط عن الخط.',
    },
    algorithms: [
      {
        lessonKey: '2/linear',
        idea: { en: 'Fits one straight line using one input feature.', ar: 'برسم خط مستقيم واحد اعتمادًا على ميزة وحدة.' },
        bestWhen: { en: 'The trend is clean and roughly straight.', ar: 'العلاقة واضحة وقريبة من خط مستقيم.' },
        watchOut: { en: 'Underfits curved data badly.', ar: 'بفشل وبتبسط زيادة على البيانات المنحنية.' },
      },
      {
        lessonKey: '2/multiple',
        idea: { en: 'Combines several features into one weighted formula.', ar: 'بجمع عدة ميزات في معادلة خطية وحدة موزونة.' },
        bestWhen: { en: 'A number depends on many clues at once.', ar: 'الرقم المطلوب بتأثر بأكثر من عامل بنفس الوقت.' },
        watchOut: { en: 'Strong outliers or collinear columns distort slopes.', ar: 'القيم الشاذة أو الأعمدة المتكررة بتخربط الأوزان.' },
      },
      {
        lessonKey: '2/polynomial',
        idea: { en: 'Adds x², x³ terms so a linear fit bends smoothly.', ar: 'بضيف x² وx³ عشان النموذج الخطي ينحني بنعومة.' },
        bestWhen: { en: 'Data curves smoothly (like acceleration or growth).', ar: 'البيانات بتعمل انحناءة واضحة وناعمة.' },
        watchOut: { en: 'High degrees wiggle wildly and overfit noise.', ar: 'الدرجة العالية بتتعرّج بجنون وبتحفظ الضجيج.' },
      },
      {
        lessonKey: '2/svr',
        idea: { en: 'Draws a smooth curve inside a zero-penalty epsilon tube.', ar: 'برسم منحنى ناعم جوّا أنبوب Epsilon ما بحاسب على الأخطاء الصغيرة.' },
        bestWhen: { en: 'Small/medium curved data needing outlier robustness.', ar: 'بيانات منحنية صغيرة أو متوسطة بدها مقاومة للقيم الشاذة.' },
        watchOut: { en: 'Needs feature scaling before fitting.', ar: 'بحتاج توحيد مقياس ضروري قبل التدريب.' },
      },
      {
        lessonKey: '2/tree',
        idea: { en: 'Splits x into boxes and predicts each box average.', ar: 'بقسم x لصناديق وبتوقّع متوسط القيم داخل كل صندوق.' },
        bestWhen: { en: 'Data jumps in clear flat steps or thresholds.', ar: 'البيانات بتتغير على شكل درجات مسطّحة أو عتبات.' },
        watchOut: { en: 'Deep trees memorize training noise.', ar: 'العمق الكبير بحفظ نقاط التدريب بدل ما يعمّم.' },
      },
      {
        lessonKey: '2/forest',
        idea: { en: 'Averages many diverse regression trees.', ar: 'باخد متوسط توقّعات عدد كبير من أشجار الانحدار المتنوعة.' },
        bestWhen: { en: 'Strong out-of-the-box accuracy on messy tabular data.', ar: 'بدك دقة عالية وجاهزة على بيانات جدولية معقّدة.' },
        watchOut: { en: 'Harder to explain one prediction than a single tree.', ar: 'أصعب في الشرح لشخص عادي مقارنةً بشجرة وحدة.' },
      },
      {
        lessonKey: '2/gradient-descent',
        idea: { en: 'Walks downhill step by step to minimise prediction error.', ar: 'بنزل على منحنى الخطأ خطوة بخطوة لتصغير الأخطاء.' },
        bestWhen: { en: 'Optimising models with huge datasets or neural nets.', ar: 'تحسين النماذج الكبيرة أو الشبكات العصبية.' },
        watchOut: { en: 'Too large a learning rate overshoots and explodes.', ar: 'معدّل تعلّم كبير بخلي الخطوات تقفز وتخرب الحل.' },
      },
      {
        lessonKey: '2/regularization',
        idea: { en: 'Penalises huge weights (Ridge L2 / Lasso L1).', ar: 'بعاقب الأوزان الضخمة باستخدام Ridge (L2) أو Lasso (L1).' },
        bestWhen: { en: 'Overfitting occurs from too many bendy or noisy features.', ar: 'لما النموذج يبلّش يحفظ الضجيج بسبب ميزات كثيرة أو درجة عالية.' },
        watchOut: { en: 'Too much penalty flattens the line into underfitting.', ar: 'العقوبة الزائدة بتسطّح الخط وتعمل تبسيط زائد.' },
      },
    ],
    vsPrevious: [
      {
        title: { en: 'Part 2 (Regression) vs Part 1 (Data Prep)', ar: 'الجزء 2 (الانحدار) مقارنةً بالجزء 1 (تجهيز البيانات)' },
        diff: {
          en: 'Part 1 prepares clean numeric inputs; Part 2 learns a formula or curve on them to output a continuous number. Scaling from Part 1 is critical for SVR and regularization.',
          ar: 'الجزء 1 بجهّز المدخلات النظيفة؛ الجزء 2 بتعلّم عليها معادلة أو منحنى بتوقّع رقم مستمر. توحيد المقياس مهم جدًا لـ SVR والتنظيم.',
        },
      },
    ],
    lookalikes: [
      {
        a: 'Ridge (L2)',
        b: 'Lasso (L1)',
        contrast: {
          en: 'Ridge shrinks weights smoothly toward zero (keeps all features). Lasso can push weak weights to exact zero (feature selection).',
          ar: 'Ridge بصغّر الأوزان بنعومة قرب الصفر (ببقي كل الأعمدة). Lasso بصفر الأوزان الضعيفة تمامًا (بختار أهم الأعمدة).',
        },
      },
      {
        a: 'Polynomial Regression',
        b: 'Regression Tree',
        contrast: {
          en: 'Polynomial bends smoothly with a global curve; a Regression Tree jumps sharply in flat staircase steps.',
          ar: 'متعدد الحدود بنحني بنعومة مستمرة؛ شجرة الانحدار بتقفز على شكل درجات مسطّحة.',
        },
      },
    ],
    quiz: [
      {
        id: 'p2-q1',
        lessonKey: '2/linear',
        q: { en: 'You need the simplest explainable baseline to predict house price from area alone. Which model goes first?', ar: 'بدك أبسط نموذج سهل الشرح لتوقّع سعر بيت من المساحة لحالها. بمين بتبدأ؟' },
        options: {
          en: ['Simple Linear Regression', 'Deep Random Forest', 'High-degree SVR'],
          ar: ['الانحدار الخطي البسيط', 'غابة عشوائية عميقة', 'SVR بدرجة عالية'],
        },
        correct: 0,
        why: {
          en: 'Always test the simplest straight line first; only add complexity if test R² improves.',
          ar: 'دايمًا بلّش بأبسط خط مستقيم؛ وما تعقّد النموذج إلا إذا R² الاختبار تحسّن فعلًا.',
        },
      },
      {
        id: 'p2-q2',
        lessonKey: '2/svr',
        q: { en: 'In SVR, a training point sits cleanly inside the epsilon tube. How much penalty does it add?', ar: 'في SVR، نقطة تدريب واقعة جوّا أنبوب Epsilon تمامًا. كم بتضيف على الخطأ؟' },
        options: {
          en: ['Zero penalty inside the tube', 'Double penalty for being close', 'It drops the point forever'],
          ar: ['صفر عقوبة جوّا الأنبوب', 'ضعف العقوبة لقربها', 'بتنحذف النقطة للأبد'],
        },
        correct: 0,
        why: {
          en: 'Only points outside the epsilon tube become support vectors that pull on the curve.',
          ar: 'بس النقاط اللي برا أنبوب Epsilon بتصير متجهات داعمة وبتسحب المنحنى.',
        },
      },
      {
        id: 'p2-q3',
        lessonKey: '2/gradient-descent',
        q: { en: 'During gradient descent, your loss bounces wildly higher and higher every step. Why?', ar: 'أثناء الانحدار التدرّجي، الخطأ قاعد بنطّ ويزيد بكل خطوة. شو السبب؟' },
        options: {
          en: ['Learning rate is too large', 'Dataset has too few colors', 'Learning rate equals zero'],
          ar: ['معدّل التعلّم كبير زيادة', 'الألوان بالرسم قليلة', 'معدّل التعلّم يساوي صفر'],
        },
        correct: 0,
        why: {
          en: 'A step size that is too big jumps right past the valley bottom and climbs the opposite wall.',
          ar: 'الخطوة الكبيرة بتقفز فوق قاع الوادي وبتطلع على الجهة المقابلة أعلى من قبل.',
        },
      },
      {
        id: 'p2-q4',
        lessonKey: '2/regularization',
        q: { en: 'You have 40 features where 30 are useless noise, and want weak weights set to exact zero. Pick the penalty.', ar: 'عندك 40 ميزة منها 30 ضجيج، وبدك أوزان الضعيفة تصير صفر بالضبط. شو بتختار؟' },
        options: {
          en: ['Lasso (L1) regularization', 'Remove train/test split', 'Raise polynomial degree'],
          ar: ['تنظيم Lasso (L1)', 'إزالة تقسيم الاختبار', 'رفع درجة متعدد الحدود'],
        },
        correct: 0,
        why: {
          en: 'L1 (Lasso) drives irrelevant feature weights all the way to zero, acting like automatic feature selection.',
          ar: 'Lasso (L1) بصفر أوزان الأعمدة غير المهمة تمامًا فبشتغل كاختيار تلقائي للميزات.',
        },
      },
      {
        id: 'p2-q5',
        lessonKey: '2/tree',
        q: { en: 'A depth-2 regression tree fits your data. What does its plotted prediction line look like?', ar: 'شجرة انحدار بعمق 2 درّبتها على بياناتك. كيف بكون شكل خطها؟' },
        options: {
          en: ['Flat horizontal steps', 'One diagonal straight line', 'A smooth wavy sine curve'],
          ar: ['درجات أفقية مسطّحة', 'خط مائل مستقيم واحد', 'منحنى جيبي ناعم'],
        },
        correct: 0,
        why: {
          en: 'Each leaf outputs a constant average for its interval, producing a staircase shape.',
          ar: 'كل ورقة بالشجرة بتعطي متوسط ثابت لمنطقتها فبطلع الشكل زي الدرج.',
        },
      },
    ],
  },

  '3': {
    part: '3',
    summary: {
      en: 'Classification predicts a discrete class (yes/no, spam/ham, bought/not) by carving decision boundaries between labels.',
      ar: 'التصنيف بتوقّع فئة محددة (نعم/لا، سبام/عادي، اشترى/لأ) عبر رسم حدود فاصلة بين الأصناف.',
    },
    algorithms: [
      {
        lessonKey: '3/logistic',
        idea: { en: 'Squashes a linear score into a probability with one straight boundary.', ar: 'بحوّل حساب خطي لاحتمالية عبر حد فاصل مستقيم واحد.' },
        bestWhen: { en: 'Fast, interpretable baseline when classes separate linearly.', ar: 'بدك خط أساس سريع وسهل الشرح لما الأصناف تنفصل بخط مستقيم.' },
        watchOut: { en: 'Cannot separate circles or XOR shapes.', ar: 'ما بقدر يفصل الدوائر أو شكل XOR.' },
      },
      {
        lessonKey: '3/knn',
        idea: { en: 'Polls the K nearest training points and takes majority vote.', ar: 'بسأل أقرب K جيران بالتدريب وباخد تصويت الأغلبية.' },
        bestWhen: { en: 'Small datasets with irregular local clusters.', ar: 'بيانات صغيرة بأشكال محلية غير منتظمة.' },
        watchOut: { en: 'Mandatory scaling; slow on huge datasets.', ar: 'توحيد المقياس إجباري؛ وببطّأ على البيانات الكبيرة.' },
      },
      {
        lessonKey: '3/svm',
        idea: { en: 'Finds the straight line with the widest margin between classes.', ar: 'بدور على الخط المستقيم بأعرض فجوة ممكنة بين الصنفين.' },
        bestWhen: { en: 'Clean margin separation with high-dimensional inputs.', ar: 'فصل واضح مع عدد كبير من الأعمدة.' },
        watchOut: { en: 'Very high C overfits single noisy points.', ar: 'قيمة C العالية جدًا بتخليه يحفظ نقاط شاذة.' },
      },
      {
        lessonKey: '3/ksvm',
        idea: { en: 'Uses RBF/poly kernels to carve smooth curves and islands.', ar: 'بستعمل الكيرنيل عشان يرسم منحنيات وجزر ناعمة.' },
        bestWhen: { en: 'Tangled non-linear shapes (moons, circles, XOR).', ar: 'أشكال متداخلة وغير خطية (هلالين، دوائر، XOR).' },
        watchOut: { en: 'High gamma draws tight islands that overfit.', ar: 'gamma العالية بترسم جزر ضيقة وبتعمل Overfitting.' },
      },
      {
        lessonKey: '3/nb',
        idea: { en: 'Fast probability multiplication assuming features are independent.', ar: 'ضرب احتمالات سريع بفرض إن كل ميزة مستقلة عن الثانية.' },
        bestWhen: { en: 'Text/spam filtering and ultra-fast baselines.', ar: 'فلترة السبام وتصنيف النصوص وسرعة عالية جدًا.' },
        watchOut: { en: 'Soft ovals struggle if features strongly interact.', ar: 'أشكاله البيضاوية بتتعب إذا الميزات مرتبطة بقوة.' },
      },
      {
        lessonKey: '3/tree',
        idea: { en: 'Axis-aligned yes/no flowchart boxes.', ar: 'مخطط أسئلة نعم/لا بقسم اللوحة لمستطيلات.' },
        bestWhen: { en: 'Rules must be readable by non-technical teammates.', ar: 'لازم القواعد تكون واضحة ومقروءة لأي شخص.' },
        watchOut: { en: 'Unconstrained depth memorizes training noise.', ar: 'العمق بدون حد بحفظ ضجيج التدريب.' },
      },
      {
        lessonKey: '3/forest',
        idea: { en: 'Majority vote across many diverse decision trees.', ar: 'تصويت أغلبية من عدة أشجار قرار مختلفة.' },
        bestWhen: { en: 'Reliable, high-accuracy default on tabular data.', ar: 'خيار افتراضي قوي ودقيق جدًا للبيانات الجدولية.' },
        watchOut: { en: 'Less transparent than reading a single tree.', ar: 'أقل قابلية للشرح من شجرة قرار وحدة.' },
      },
    ],
    vsPrevious: [
      {
        title: { en: 'Classification (Part 3) vs Regression (Part 2)', ar: 'التصنيف (الجزء 3) مقارنةً بالانحدار (الجزء 2)' },
        diff: {
          en: 'Regression predicts a number on a ruler (scored by R² / MAE). Classification predicts a category label (scored by Accuracy, Confusion Matrix, Precision/Recall).',
          ar: 'الانحدار بتوقّع رقم مستمر (وبنقيسه بـ R² وMAE). التصنيف بتوقّع فئة محددة (وبنقيسه بالدقة ومصفوفة الالتباس).',
        },
      },
      {
        title: { en: 'Part 3 vs Part 1 (Scaling)', ar: 'الجزء 3 مقارنةً بالجزء 1 (توحيد المقياس)' },
        diff: {
          en: 'Distance/margin classifiers (K-NN, SVM, Kernel SVM) break without StandardScaler, while trees and Naive Bayes largely ignore scale.',
          ar: 'مصنّفات المسافة والهامش (K-NN، SVM، Kernel SVM) بتنهار بدون StandardScaler، بينما الأشجار وNaive Bayes ما بتتأثر كثير.',
        },
      },
    ],
    lookalikes: [
      {
        a: 'Linear Regression',
        b: 'Logistic Regression',
        contrast: {
          en: 'Despite sharing "Regression", Logistic Regression is a CLASSIFIER that outputs probabilities (0 to 1) for categories, not raw prices.',
          ar: 'رغم إن اسمها «Regression»، Logistic Regression هي خوارزمية تصنيف بتعطي احتمالات بين 0 و1 للفئات مش أسعار أو أرقام.',
        },
      },
      {
        a: 'SVM',
        b: 'SVR',
        contrast: {
          en: 'SVM pushes two classes as far outside a street as possible. SVR fits a curve trying to keep numbers inside a tube.',
          ar: 'SVM ببعد صنفين خارج أعرض شارع. SVR برسم منحنى بحاول يخلي الأرقام جوّا أنبوب.',
        },
      },
      {
        a: 'Decision Tree',
        b: 'Random Forest',
        contrast: {
          en: 'One tree is easy to read but fragile; a forest averages dozens of trees to stabilize predictions.',
          ar: 'الشجرة الوحدة سهلة القراءة بس حسّاسة للتغيّر؛ الغابة بتدمج عشرات الأشجار عشان تستقر النتيجة.',
        },
      },
    ],
    quiz: [
      {
        id: 'p3-q1',
        lessonKey: '3/logistic',
        q: { en: 'Your manager hears "Logistic Regression" and asks you to predict exact monthly revenue in dollars. What is the catch?', ar: 'مديرك سمع اسم Logistic Regression وطلب تتوقّع الدخل الشهري بالدولار. شو الفخ؟' },
        options: {
          en: ['It classifies categories, not dollar amounts', 'It only works on 10 rows', 'It requires clustering labels'],
          ar: ['هي للتصنيف مش لتوقّع أرقام مستمرة', 'ما بتشتغل غير على 10 صفوف', 'بتحتاج تجميع غير موجّه'],
        },
        correct: 0,
        why: {
          en: 'Logistic Regression outputs class probabilities via a sigmoid — use Linear/Polynomial/Forest regression for dollar amounts.',
          ar: 'Logistic Regression بتعطي احتمالية فئة — للأرقام المستمرة زي الدخل استعمل نماذج الانحدار بالجزء 2.',
        },
      },
      {
        id: 'p3-q2',
        lessonKey: '3/knn',
        q: { en: 'You set K = 1 in K-NN on noisy moons. Train accuracy is 100%, test drops to 74%. What happened?', ar: 'حطّيت K = 1 في K-NN على بيانات مشوّشة. التدريب صار 100% والاختبار نزل لـ 74%. شو صار؟' },
        options: {
          en: ['Overfitting — it memorised noise', 'Underfitting — line too flat', 'Data had zero labels'],
          ar: ['فرط تخصيص — حفظ الضجيج', 'تبسيط زائد — خط مسطّح', 'البيانات بدون تسميات'],
        },
        correct: 0,
        why: {
          en: 'Every point is its own nearest neighbor at K=1, so noisy dots carve tiny wrong pockets.',
          ar: 'عند K=1 كل نقطة هي أقرب جار لحالها، فالنقاط المشوّشة بتعمل جيوب صغيرة خاطئة.',
        },
      },
      {
        id: 'p3-q3',
        lessonKey: '3/ksvm',
        q: { en: 'Two classes form an inner red circle surrounded by a blue ring. Which SVM variant separates them cleanly?', ar: 'صنفين عاملين دائرة حمراء جوّا حلقة زرقاء. أي نسخة من SVM بتفصلهم صح؟' },
        options: {
          en: ['Kernel SVM (RBF kernel)', 'Plain linear SVM', 'Simple linear regression'],
          ar: ['Kernel SVM (بنواة RBF)', 'SVM الخطي العادي', 'الانحدار الخطي البسيط'],
        },
        correct: 0,
        why: {
          en: 'A straight line cannot trap a circle inside a ring; the RBF kernel bends smoothly around it.',
          ar: 'الخط المستقيم ما بقدر يحاصر دائرة جوّا حلقة؛ نواة RBF بتنحني وتلف حولها بسلاسة.',
        },
      },
      {
        id: 'p3-q4',
        lessonKey: '3/nb',
        q: { en: 'You need an instant spam filter over thousands of word columns with zero heavy tuning. Great first pick?', ar: 'بدك فلتر سبام سريع جدًا لآلاف أعمدة الكلمات بدون ضبط معقّد. شو أنسب بداية؟' },
        options: {
          en: ['Naive Bayes', 'Depth-50 decision tree', 'K-NN with K=1'],
          ar: ['بايز الساذج (Naive Bayes)', 'شجرة قرار بعمق 50', 'K-NN بقيمة K=1'],
        },
        correct: 0,
        why: {
          en: 'Naive Bayes multiplies word probabilities ultra-fast and shines on high-dimensional text.',
          ar: 'Naive Bayes بضرب احتمالات الكلمات بسرعة رهيبة وببدع ببيانات النصوص الكثيرة.',
        },
      },
      {
        id: 'p3-q5',
        lessonKey: '3/svm',
        q: { en: 'In a linear SVM, what do the ringed "support vectors" actually control?', ar: 'في SVM الخطي، النقاط المحاطة بحلقة (Support Vectors) شو بتتحكم بالضبط؟' },
        options: {
          en: ['The exact boundary & widest margin', 'The random train/test seed', 'The number of features'],
          ar: ['موقع الحد الفاصل وأعرض هامش', 'بذرة التقسيم العشوائي', 'عدد الأعمدة بالجدول'],
        },
        correct: 0,
        why: {
          en: 'Only the closest points sitting on the street edges anchor the margin; far points do not move the line.',
          ar: 'بس أقرب نقاط على طرف الشارع بتثبّت الخط؛ النقاط البعيدة ما بتغيّر مكانه أبدًا.',
        },
      },
    ],
  },

  '4': {
    part: '4',
    summary: {
      en: 'Clustering finds hidden groups inside unlabelled points — no right answer column exists during training.',
      ar: 'التجميع بكتشف مجموعات مخفية داخل بيانات بدون تسميات — ما في عمود إجابة صح أثناء التدريب.',
    },
    algorithms: [
      {
        lessonKey: '4/kmeans',
        idea: { en: 'Moves K centers until points settle into round blobs.', ar: 'بحرّك K مراكز لحد ما النقاط تستقر بمجموعات دائرية.' },
        bestWhen: { en: 'You know roughly how many round clusters to expect.', ar: 'بتعرف تقريبًا كم مجموعة دائرية بدك.' },
        watchOut: { en: 'Struggles with curved moons, varying density, and outliers.', ar: 'بتعب مع الأشكال المنحنية أو النقاط الشاذة.' },
      },
      {
        lessonKey: '4/hierarchical',
        idea: { en: 'Merges closest pairs bottom-up into a cuttable tree (dendrogram).', ar: 'بدمج أقرب زوجين من تحت لفوق في شجرة (Dendrogram) قابلة للقطع.' },
        bestWhen: { en: 'Small/medium data when you want to explore nested levels.', ar: 'بيانات صغيرة/متوسطة بدك تستكشف فيها التفرعات.' },
        watchOut: { en: 'Slow and memory-heavy on very large datasets.', ar: 'بطيئة وبتاخد ذاكرة كبيرة على البيانات الضخمة.' },
      },
      {
        lessonKey: '4/dbscan',
        idea: { en: 'Grows clusters from dense neighborhoods and isolates noise.', ar: 'بتوسّع المجموعات من المناطق الكثيفة وبتعزل الضجيج.' },
        bestWhen: { en: 'Weird curved shapes and messy outlier points.', ar: 'أشكال منحنية غريبة وفيها نقاط شاذة كثير.' },
        watchOut: { en: 'Sensitive to epsilon radius and uneven cluster density.', ar: 'حسّاس لقيمة نصف القطر وتفاوت الكثافة بين المجموعات.' },
      },
      {
        lessonKey: '4/grid',
        idea: { en: 'Slices space into cells, summarises each once, and merges dense squares.', ar: 'بتقسّم المساحة لمربّعات، بتلخّص كل خلية مرّة واحدة، وبتدمج الخلايا الكثيفة.' },
        bestWhen: { en: 'Huge spatial datasets needing ultra-fast O(cells) clustering.', ar: 'بيانات مكانية ضخمة بتحتاج سرعة عالية تعتمد على الخلايا لا النقاط.' },
        watchOut: { en: 'Coarse rectangular cells can blur diagonal or curved edges.', ar: 'الخلايا الكبيرة المستطيلة ممكن تضعف دقة الحواف المنحنية.' },
      },
      {
        lessonKey: '4/gmm',
        idea: { en: 'Fits flexible Gaussian ellipses and outputs soft probabilities per point.', ar: 'بتطابق أشكالًا بيضاوية غاوسية وبتعطي احتمالات انتماء ناعمة لكل نقطة.' },
        bestWhen: { en: 'Stretched, tilted, or overlapping clusters needing confidence scores.', ar: 'مجموعات ممدّدة أو متداخلة وبدك نسبة احتمال لكل نقطة.' },
        watchOut: { en: 'Needs K upfront and can stall in a local optimum from bad starts.', ar: 'بتحتاج تحديد K مسبقًا وممكن توقف عند حل محلي ببداية ضعيفة.' },
      },
    ],
    vsPrevious: [
      {
        title: { en: 'Clustering (Part 4) vs Classification (Part 3) vs Regression (Part 2)', ar: 'التجميع (الجزء 4) vs التصنيف (الجزء 3) vs الانحدار (الجزء 2)' },
        diff: {
          en: 'Regression predicts a number using labels. Classification predicts a class using labels. Clustering has NO labels at all — it discovers structure from similarity alone.',
          ar: 'الانحدار بتوقّع رقم بتسميات، التصنيف بتوقّع فئة بتسميات، أما التجميع فما فيه أي تسميات — بكتشف المجموعات من التشابه لحاله.',
        },
      },
    ],
    lookalikes: [
      {
        a: 'K-NN',
        b: 'K-Means',
        contrast: {
          en: 'K-NN is SUPERVISED classification (K = voting neighbors with labels). K-Means is UNSUPERVISED clustering (K = number of unlabelled groups).',
          ar: 'K-NN تصنيف موجّه (K = عدد الجيران اللي بصوتوا بتسميات). K-Means تجميع غير موجّه (K = عدد المجموعات بدون تسميات).',
        },
      },
      {
        a: 'Hierarchical Tree (Dendrogram)',
        b: 'Decision Tree',
        contrast: {
          en: 'A Dendrogram merges unlabelled clusters by distance. A Decision Tree asks yes/no questions to predict known labels.',
          ar: 'الـ Dendrogram بدمج مجموعات بدون تسميات حسب المسافة. شجرة القرار بتسأل نعم/لا لتوقّع تسمية معروفة.',
        },
      },
      {
        a: 'K-Means (Hard)',
        b: 'GMM (Soft)',
        contrast: {
          en: 'K-Means draws circular hard borders (100% in one group). GMM fits tilted Gaussian ellipses and gives soft probability splits (e.g. 64% / 36%).',
          ar: 'K-Means بترسم حدود دائرية قاطعة (100% لمجموعة واحدة). أما GMM فترسم أشكالًا بيضاوية مائلة وتعطي احتمالات ناعمة (مثل 64% / 36%).',
        },
      },
    ],
    quiz: [
      {
        id: 'p4-q1',
        lessonKey: '4/kmeans',
        q: { en: 'Your data has NO labels and you ask for K = 3 round customer segments. Which algorithm matches?', ar: 'بياناتك ما فيها أي تسميات وبدك تقسّم الزبائن لـ 3 مجموعات دائرية. مين بتختار؟' },
        options: {
          en: ['K-Means clustering', 'K-Nearest Neighbors (K-NN)', 'Logistic Regression'],
          ar: ['تجميع K-Means', 'أقرب الجيران (K-NN)', 'الانحدار اللوجستي'],
        },
        correct: 0,
        why: {
          en: 'Without labels you need unsupervised clustering: K-Means builds K centers, while K-NN requires known labels.',
          ar: 'بدون تسميات بتحتاج تجميع غير موجّه زي K-Means، أما K-NN فبحتاج تسميات جاهزة.',
        },
      },
      {
        id: 'p4-q2',
        lessonKey: '4/dbscan',
        q: { en: 'Your map contains two crescent-shaped neighborhoods plus scattered GPS glitches. Which clusterer cleans both?', ar: 'خريطتك فيها حيّين بشكل هلال زائد نقاط GPS شاذة متفرّقة. مين بضبطهم الاثنين؟' },
        options: {
          en: ['DBSCAN', 'K-Means with K=2', 'Linear Regression'],
          ar: ['DBSCAN', 'K-Means بقيمة K=2', 'الانحدار الخطي'],
        },
        correct: 0,
        why: {
          en: 'DBSCAN follows arbitrary dense curves and labels sparse glitches as noise (-1) automatically.',
          ar: 'DBSCAN بتبع الأشكال الكثيفة المنحنية وبعزل النقاط الشاذة كضجيج (-1) تلقائيًا.',
        },
      },
      {
        id: 'p4-q3',
        lessonKey: '4/hierarchical',
        q: { en: 'You want to inspect how 40 species merge step by step before picking the final cluster count. Pick one.', ar: 'بدك تشوف كيف 40 نوع بندمجوا خطوة بخطوة قبل ما تقرّر عدد المجموعات النهائي. شو تختار؟' },
        options: {
          en: ['Hierarchical clustering (dendrogram)', 'K-Means with random guess', 'Naive Bayes'],
          ar: ['التجميع الهرمي (Dendrogram)', 'K-Means بتخمين عشوائي', 'بايز الساذج'],
        },
        correct: 0,
        why: {
          en: 'A dendrogram visualizes every merge distance so you can cut the tree at whichever level makes sense.',
          ar: 'مخطط Dendrogram بفرجيك كل خطوات الدمج عشان تقطع الشجرة عند المستوى الأنسب.',
        },
      },
      {
        id: 'p4-q4',
        lessonKey: '4/kmeans',
        q: { en: 'A friend confuses K in K-Means with K in K-NN. What is the clean difference?', ar: 'صاحبك خربط بين K في K-Means وK في K-NN. شو الفرق الأوضح؟' },
        options: {
          en: ['Groups to discover vs labeled neighbors voting', 'Training rows vs test rows', 'Tree depth vs number of trees'],
          ar: ['عدد المجموعات vs عدد الجيران المصوّتين', 'صفوف التدريب vs الاختبار', 'عمق الشجرة vs عدد الأشجار'],
        },
        correct: 0,
        why: {
          en: 'K-Means picks K clusters in unlabelled data; K-NN polls K already-labelled neighbors.',
          ar: 'في K-Means بتحدد عدد المجموعات، وفي K-NN بتحدد عدد الجيران المصنّفين اللي بصوّتوا.',
        },
      },
      {
        id: 'p4-q5',
        lessonKey: '4/grid',
        q: { en: 'You must cluster 5 million GPS sensor points rapidly using pre-computed rectangular cell summaries. Which method fits?', ar: 'عندك 5 ملايين نقطة GPS وبدك تجمّعها بسرعة رهيبة باستخدام ملخصات مربعات الشبكة. أي طريقة تناسبك؟' },
        options: {
          en: ['Grid-Based clustering (STING)', 'Hierarchical dendrogram', 'K-NN classifier'],
          ar: ['التجميع الشبكي (STING)', 'التجميع الهرمي (Dendrogram)', 'مصنّف K-NN'],
        },
        correct: 0,
        why: {
          en: 'Grid-Based clustering summarises cells once so runtime scales with the grid size, not all 5 million pairwise distances.',
          ar: 'التجميع الشبكي بلخّص الخلايا مرّة واحدة فتعتمد سرعته على عدد الخلايا بدل ملايين المسافات.',
        },
      },
      {
        id: 'p4-q6',
        lessonKey: '4/gmm',
        q: { en: 'Two stretched diagonal clusters overlap, and you need soft probabilities (e.g. 60% A, 40% B) per point. Pick one.', ar: 'مجموعتان ممدّدتان بشكل مائل ومتداخلتان، وتحتاج احتمالات ناعمة (مثل 60% أ، 40% ب) لكل نقطة. مين بتختار؟' },
        options: {
          en: ['K-Means', 'Gaussian Mixture Models (GMM)', 'Apriori rules'],
          ar: ['K-Means', 'نماذج الخليط الغاوسي (GMM)', 'قواعد Apriori'],
        },
        correct: 1,
        why: {
          en: 'GMM is model-based and probabilistic: it fits tilted covariance ellipses and returns soft membership probabilities.',
          ar: 'GMM قائمة على النماذج الاحتمالية: تطابق أشكالًا بيضاوية مائلة وتعطي احتمالات انتماء ناعمة.',
        },
      },
    ],
  },

  '5': {
    part: '5',
    summary: {
      en: 'Association rules scan shopping baskets to uncover "people who buy A also buy B" using Support, Confidence, and Lift.',
      ar: 'قواعد الارتباط بتفحص سلال الشراء عشان تكتشف «اللي بشتري أ غالبا بشتري ب» باستخدام Support وConfidence وLift.',
    },
    algorithms: [
      {
        lessonKey: '5/apriori',
        idea: { en: 'Breadth-first scan pruning rare subsets level by level.', ar: 'فحص أفقي مستوى بمستوى بحذف المجموعات النادرة مبكرًا.' },
        bestWhen: { en: 'Teaching/exploring full rules with Support, Confidence, and Lift.', ar: 'فهم القواعد الكاملة مع مقاييس Support وConfidence وLift.' },
        watchOut: { en: 'Repeatedly scans every basket; slower on massive logs.', ar: 'بعيد قراءة كل السلال بكل مستوى فببطّأ على البيانات الضخمة.' },
      },
      {
        lessonKey: '5/eclat',
        idea: { en: 'Uses vertical basket-ID lists and intersects them directly.', ar: 'بستعمل قوائم عمودية بأرقام السلال وبعمل تقاطع مباشر بينها.' },
        bestWhen: { en: 'Faster frequent-pair mining on medium/large datasets.', ar: 'إيجاد المجموعات المتكررة بسرعة أعلى.' },
        watchOut: { en: 'Focuses on frequent sets/support rather than direction.', ar: 'بركّز على التكرار والدعم بدون اتجاه «إذا.. فإن» مباشر.' },
      },
    ],
    vsPrevious: [
      {
        title: { en: 'Association Rules (Part 5) vs Clustering (Part 4)', ar: 'قواعد الارتباط (الجزء 5) vs التجميع (الجزء 4)' },
        diff: {
          en: 'Clustering groups whole rows/customers together. Association rules link co-occurring items inside baskets ("Bread -> Milk").',
          ar: 'التجميع بحط صفوف كاملة بمجموعات. قواعد الارتباط بتربط المنتجات اللي بتظهر مع بعض داخل نفس السلة.',
        },
      },
    ],
    lookalikes: [
      {
        a: 'Confidence',
        b: 'Lift',
        contrast: {
          en: 'Confidence can look high just because item B is always popular. Lift divides out popularity (Lift > 1 = real bond).',
          ar: 'Confidence ممكن تكون عالية بس لأن المنتج مشهور أصلًا. Lift بشيل أثر الشهرة (Lift > 1 يعني ارتباط حقيقي).',
        },
      },
      {
        a: 'Apriori',
        b: 'Eclat',
        contrast: {
          en: 'Apriori scans rows horizontally; Eclat intersects vertical basket-ID lists to count faster.',
          ar: 'Apriori بفحص الصفوف أفقيًا؛ Eclat بقاطع قوائم أرقام السلال عموديًا فبكون أسرع.',
        },
      },
    ],
    quiz: [
      {
        id: 'p5-q1',
        lessonKey: '5/apriori',
        q: { en: 'If "Saffron" appears in only 1% of baskets and min_support is 5%, what does Apriori do with "Saffron + Milk"?', ar: 'إذا «الزعفران» ظهر بـ 1% بس والحد الأدنى 5%، شو بتعمل Apriori بزوج «زعفران + حليب»؟' },
        options: {
          en: ['Skips counting it immediately', 'Checks it twice to be sure', 'Forces it into top rules'],
          ar: ['بتتجاهله فورًا بدون عدّ', 'بتعدّه مرتين للتأكيد', 'بتفرضه بأعلى القواعد'],
        },
        correct: 0,
        why: {
          en: 'Downward closure guarantees a bigger set can never appear more often than any subset inside it.',
          ar: 'مبدأ الإغلاق للأسفل بضمن إن المجموعة الأكبر مستحيل تتكرر أكثر من عنصر جوّاتها.',
        },
      },
      {
        id: 'p5-q2',
        lessonKey: '5/eclat',
        q: { en: 'How does Eclat speed up counting how many baskets hold both Bread and Eggs?', ar: 'كيف بتسرّع Eclat حساب عدد السلال اللي فيها خبز وبيض معًا؟' },
        options: {
          en: ['Intersects their basket-ID lists', 'Trains a neural network first', 'Drops half the baskets randomly'],
          ar: ['بتقاطع قوائم أرقام سلالهم', 'بتدرب شبكة عصبية أولًا', 'بتحذف نص السلال عشوائيًا'],
        },
        correct: 0,
        why: {
          en: 'Vertical TID-list intersection avoids re-scanning baskets that lack either item.',
          ar: 'تقاطع قوائم أرقام السلال العمودية بوفر إعادة مسح السلال الفاضية.',
        },
      },
      {
        id: 'p5-q3',
        lessonKey: '5/apriori',
        q: { en: 'A rule shows Confidence = 80% but Lift = 0.9. Is the bond strong?', ar: 'قاعدة عندها Confidence = 80% بس Lift = 0.9. هل الارتباط قوي؟' },
        options: {
          en: ['No — Lift under 1 means no real boost', 'Yes — 80% always beats everything', 'Only if the basket is empty'],
          ar: ['لأ — Lift أقل من 1 يعني ما في ارتباط حقيقي', 'نعم — 80% دايمًا ممتازة', 'بس إذا السلة فاضية'],
        },
        correct: 0,
        why: {
          en: 'Lift < 1 means buying A actually lowers the odds of buying B compared to chance.',
          ar: 'Lift أقل من 1 يعني وجود أ بقلّل فعليًا احتمال شراء ب مقارنةً بالصدفة.',
        },
      },
      {
        id: 'p5-q4',
        lessonKey: '5/eclat',
        q: { en: 'Compared to Part 4 clustering, what is the main output of Part 5?', ar: 'مقارنةً بالتجميع بالجزء 4، شو الناتج الرئيسي للجزء 5؟' },
        options: {
          en: ['Co-occurring item pairs/rules', 'A straight price line', 'Cluster centroids'],
          ar: ['أزواج وقواعد منتجات بتنشرا معًا', 'خط سعر مستقيم', 'مراكز مجموعات'],
        },
        correct: 0,
        why: {
          en: 'Association rules reveal item combinations inside baskets rather than grouping customers in 2D space.',
          ar: 'قواعد الارتباط بتكشف روابط المنتجات داخل السلال مش تقسيم نقاط بمساحة ثنائية الأبعاد.',
        },
      },
    ],
  },

  '6': {
    part: '6',
    summary: {
      en: 'Reinforcement learning learns by acting, earning rewards, and balancing exploration (trying new options) with exploitation (picking winners).',
      ar: 'التعلّم المعزّز بتعلّم بالتجربة والمكافأة، وبوازن بين الاستكشاف (تجربة خيارات جديدة) والاستغلال (اختيار الفائز).',
    },
    algorithms: [
      {
        lessonKey: '6/ucb',
        idea: { en: 'Picks the arm with highest average reward + uncertainty bonus.', ar: 'بختار الخيار صاحب أعلى متوسط ربح + علاوة عدم يقين.' },
        bestWhen: { en: 'Deterministic exploration for ads or A/B bandit tests.', ar: 'موازنة مضمونة ومنظمة بين تجربة الإعلانات واستغلالها.' },
        watchOut: { en: 'Assumes rewards stay roughly stationary over time.', ar: 'بفترض إن نسبة نجاح الخيارات ما بتتغير كثير مع الوقت.' },
      },
      {
        lessonKey: '6/thompson',
        idea: { en: 'Samples a plausible win rate from each arm distribution.', ar: 'بسحب عينة احتمالية من توزيع كل خيار وبختار الأعلى.' },
        bestWhen: { en: 'Probabilistic bandit testing with delayed feedback.', ar: 'تجارب الإعلانات لما النتيجة تتأخر شوي.' },
        watchOut: { en: 'Random by design — runs vary slightly.', ar: 'يعتمد على عينات عشوائية فممكن تتغير النتيجة شوي بين التشغيلات.' },
      },
      {
        lessonKey: '6/q-learning',
        idea: { en: 'Updates a state-action Q-table to plan multi-step paths.', ar: 'بحدّث جدول Q للحالات والأفعال عشان يخطط مسارات متعددة الخطوات.' },
        bestWhen: { en: 'Grid worlds, games, and sequential decision problems.', ar: 'المتاهات والألعاب والمشاكل متعددة الخطوات.' },
        watchOut: { en: 'Large state spaces outgrow a plain Q-table.', ar: 'المساحات الضخمة بتكبر كثير على جدول Q عادي.' },
      },
    ],
    vsPrevious: [
      {
        title: { en: 'RL (Part 6) vs Supervised (Parts 2–3) vs Unsupervised (Parts 4–5)', ar: 'التعلّم المعزّز (6) vs الموجّه (2–3) vs غير الموجّه (4–5)' },
        diff: {
          en: 'Supervised learns from a fixed labelled table. Unsupervised finds hidden structure with no answers. RL generates its own data live via trial-and-error rewards.',
          ar: 'الموجّه بتعلّم من جدول بتسميات، غير الموجّه بكتشف نمط بدون تسميات، أما المعزّز فبولّد بياناته بنفسه عبر المحاولة والخطأ والمكافآت.',
        },
      },
    ],
    lookalikes: [
      {
        a: 'UCB',
        b: 'Thompson Sampling',
        contrast: {
          en: 'UCB adds a deterministic confidence bonus formula; Thompson Sampling rolls dice from each arm posterior curve.',
          ar: 'UCB بضيف علاوة ثقة محسوبة رياضيًا؛ Thompson بسحب عينة احتمالية من منحنى كل خيار.',
        },
      },
      {
        a: 'Bandits (UCB/Thompson)',
        b: 'Q-Learning',
        contrast: {
          en: 'Bandits pick one action with immediate reward and no map. Q-Learning navigates states where actions shape future rewards.',
          ar: 'الـ Bandits قرار واحد بمكافأة فورية بدون خريطة. Q-Learning بمشي بين حالات وخطوات بتأثر على المكافآت الجاية.',
        },
      },
    ],
    quiz: [
      {
        id: 'p6-q1',
        lessonKey: '6/ucb',
        q: { en: 'Ad A was tested 500 times (10% CTR). Ad B was tested only twice (0% CTR). Why might UCB try Ad B next?', ar: 'إعلان أ انجرّب 500 مرة (10% نقر) وإعلان ب انجرّب مرتين بس (0%). ليش UCB ممكن تجرّب ب؟' },
        options: {
          en: ['Its uncertainty bonus is still huge', 'UCB ignores all rewards', 'It deletes Ad A after 100 clicks'],
          ar: ['علاوة عدم اليقين تبعه لسه كبيرة', 'UCB بتجاهل كل المكافآت', 'بحذف إعلان أ بعد 100 نقرة'],
        },
        correct: 0,
        why: {
          en: 'Few trials mean wide uncertainty, so UCB adds a large bonus to explore promising unknowns.',
          ar: 'عدد المحاولات القليل يعني عدم يقين واسع، فبعطيه UCB علاوة استكشاف عالية.',
        },
      },
      {
        id: 'p6-q2',
        lessonKey: '6/thompson',
        q: { en: 'How does Thompson Sampling choose which ad to display next?', ar: 'كيف بختار Thompson Sampling الإعلان التالي؟' },
        options: {
          en: ['Samples a score from each arm curve', 'Always picks ad #1 in alphabetical order', 'Uses a decision tree on pixels'],
          ar: ['بسحب عينة من منحنى كل خيار وبختار الأعلى', 'بختار الإعلان الأول أبجديًا', 'بستعمل شجرة قرار على البكسلات'],
        },
        correct: 0,
        why: {
          en: 'Sampling from each Beta belief distribution naturally balances exploring wide curves and exploiting tall ones.',
          ar: 'السحب من توزيع كل خيار بوازن لحاله بين استكشاف المنحنيات العريضة واستغلال العالية.',
        },
      },
      {
        id: 'p6-q3',
        lessonKey: '6/q-learning',
        q: { en: 'Unlike a multi-armed bandit, what extra idea does Q-Learning keep track of?', ar: 'بخلاف الـ Bandits، شو المعلومة الإضافية اللي بتتبعها Q-Learning؟' },
        options: {
          en: ['Current state & future rewards', 'One-hot encoded city names', 'Train/test split ratio'],
          ar: ['الحالة الحالية والمكافآت المستقبلية', 'أسماء المدن المشفّرة', 'نسبة تقسيم البيانات'],
        },
        correct: 0,
        why: {
          en: 'Q-values score (state, action) pairs so an agent plans sequences across steps, not isolated clicks.',
          ar: 'قيم Q بتقيّم زوج (الحالة، الفعل) عشان الوكيل يخطط سلسلة خطوات للهدف.',
        },
      },
      {
        id: 'p6-q4',
        lessonKey: '6/q-learning',
        q: { en: 'What makes Reinforcement Learning different from Classification (Part 3)?', ar: 'شو اللي بميّز التعلّم المعزّز عن التصنيف بالجزء 3؟' },
        options: {
          en: ['Learns from delayed trial-and-error rewards', 'Always uses a straight line', 'Never updates anything'],
          ar: ['بتعلّم من مكافآت المحاولة والخطأ', 'دايمًا برسم خط مستقيم', 'ما بحدّث أي قيم'],
        },
        correct: 0,
        why: {
          en: 'Instead of being handed the right answer key upfront, the agent discovers better actions from reward feedback.',
          ar: 'بدل ما ياخد مفتاح الإجابات جاهز، الوكيل بكتشف التصرف الأفضل من المكافآت.',
        },
      },
    ],
  },

  '7': {
    part: '7',
    summary: {
      en: 'NLP turns raw text into numeric word-count vectors so classical classifiers can read reviews and messages.',
      ar: 'معالجة اللغة الطبيعية بتحوّل النصوص لمتجهات أرقام عشان المصنّفات تقدر تفهم المراجعات والرسائل.',
    },
    algorithms: [
      {
        lessonKey: '7/bag-of-words',
        idea: { en: 'Counts how often each vocabulary word appears in a document.', ar: 'بعدّ كم مرة تكررت كل كلمة من القاموس داخل النص.' },
        bestWhen: { en: 'Turning short reviews into clean numeric tables.', ar: 'تحويل المراجعات القصيرة لجدول أرقام نظيف.' },
        watchOut: { en: 'Ignores word order ("not good" vs "good").', ar: 'بتجاهل ترتيب الكلمات (زي «مش منيح» و«منيح»).' },
      },
      {
        lessonKey: '7/sentiment',
        idea: { en: 'Fits a classifier (e.g. Naive Bayes) on word counts to label mood.', ar: 'بدرّب مصنّف (زي Naive Bayes) على عدّ الكلمات لتحديد المشاعر.' },
        bestWhen: { en: 'Sorting reviews into positive vs negative quickly.', ar: 'فرز المراجعات لإيجابية وسلبية بسرعة.' },
        watchOut: { en: 'Sarcasm and rare slang fool simple word counts.', ar: 'السخرية أو الكلمات النادرة بتخدع العدّ البسيط.' },
      },
    ],
    vsPrevious: [
      {
        title: { en: 'NLP (Part 7) vs Categories (Part 1) & Naive Bayes (Part 3)', ar: 'اللغة الطبيعية (7) vs الفئات (1) وبايز الساذج (3)' },
        diff: {
          en: 'Part 1 turned one short category column into flags. Part 7 generalizes that idea to whole sentences with thousands of word columns, then feeds them straight into Part 3 classifiers.',
          ar: 'الجزء 1 حوّل عمود فئات صغير لأعلام 0/1. الجزء 7 وسّع الفكرة لجمل كاملة بآلاف أعمدة الكلمات، وبعدين دخلها مباشرة على مصنّف من الجزء 3.',
        },
      },
    ],
    lookalikes: [
      {
        a: 'Bag of Words',
        b: 'Sentiment Classifier',
        contrast: {
          en: 'Bag of Words is feature extraction (text -> numbers). Sentiment classifier is the Part 3 model trained on those numbers.',
          ar: 'حقيبة الكلمات هي خطوة تجهيز وتحويل النص لأرقام. مصنّف المشاعر هو النموذج اللي بتدرّب على هاي الأرقام.',
        },
      },
    ],
    quiz: [
      {
        id: 'p7-q1',
        lessonKey: '7/bag-of-words',
        q: { en: 'What critical piece of meaning does plain Bag of Words throw away?', ar: 'شو المعنى المهم اللي بتضيّعه حقيبة الكلمات البسيطة؟' },
        options: {
          en: ['Word order and context', 'Word counts completely', 'Number of rows'],
          ar: ['ترتيب الكلمات والسياق', 'عدّ الكلمات تمامًا', 'عدد الصفوف'],
        },
        correct: 0,
        why: {
          en: '"not bad, very good" and "bad, not very good" share identical counts in plain Bag of Words.',
          ar: 'جملتين عكس بعض ممكن ياخدوا نفس الأرقام بالضبط لأن الترتيب بينحذف.',
        },
      },
      {
        id: 'p7-q2',
        lessonKey: '7/sentiment',
        q: { en: 'In a café sentiment pipeline, which step comes RIGHT before fitting the classifier?', ar: 'بمشروع تصنيف مشاعر مراجعات مقهى، أي خطوة بتيجي قبل تدريب المصنّف مباشرة؟' },
        options: {
          en: ['Vectorize text into word counts', 'Run DBSCAN clustering', 'Remove test split'],
          ar: ['تحويل النص لأرقام عدّ كلمات', 'تشغيل تجميع DBSCAN', 'حذف بيانات الاختبار'],
        },
        correct: 0,
        why: {
          en: 'Classifiers only consume numbers; Bag of Words transforms sentences into numeric features first.',
          ar: 'المصنّفات ما بتفهم غير أرقام؛ فحقيبة الكلمات بتحوّل الجمل لجدول أرقام أولًا.',
        },
      },
      {
        id: 'p7-q3',
        lessonKey: '7/bag-of-words',
        q: { en: 'How is Bag of Words related to One-Hot Encoding (Part 1)?', ar: 'شو العلاقة بين حقيبة الكلمات وOne-Hot Encoding (الجزء 1)؟' },
        options: {
          en: ['One column per word, counting hits', 'They compute R² residuals', 'Both need reinforcement rewards'],
          ar: ['عمود لكل كلمة بعدّ مرات ظهورها', 'الاثنين بحساب R²', 'الاثنين بدهم مكافآت معزّزة'],
        },
        correct: 0,
        why: {
          en: 'Both map text tokens to columns; Bag of Words stores counts across a whole sentence instead of one label flag.',
          ar: 'الاثنين بحوّلوا النصوص لأعمدة؛ بس حقيبة الكلمات بتعدّ تكرار كل كلمة بكل جملة.',
        },
      },
      {
        id: 'p7-q4',
        lessonKey: '7/sentiment',
        q: { en: 'A sarcastic review says "Oh great, cold coffee again!" Why might a word-count classifier mark it positive?', ar: 'مراجعة ساخرة بتحكي «يا سلام، قهوة باردة كمان مرة!» ليش مصنّف الكلمات ممكن يعتبرها إيجابية؟' },
        options: {
          en: ['It scores "great" strongly positive', 'It deletes the test set', 'It scales pixels to 0–1'],
          ar: ['حسب كلمة «يا سلام/great» إيجابية قوية', 'حذف مجموعة الاختبار', 'وحّد مقياس البكسلات'],
        },
        correct: 0,
        why: {
          en: 'Independent word counts cannot easily read tone or irony unless richer context models are used.',
          ar: 'عدّ الكلمات المستقلة ما بلقط السخرية أو النبرة بدون سياق أعمق.',
        },
      },
    ],
  },

  '8': {
    part: '8',
    summary: {
      en: 'Deep learning stacks layers of neurons that learn their own features — from simple dots to complex images.',
      ar: 'التعلّم العميق بركّب طبقات من الخلايا العصبية اللي بتتعلّم ميزاتها بنفسها — من نقاط بسيطة لصور كاملة.',
    },
    algorithms: [
      {
        lessonKey: '8/ann',
        idea: { en: 'Layers of weighted sums + activations trained by gradient descent.', ar: 'طبقات مجموع موزون + دالة تفعيل بتتدرّب بالانحدار التدرّجي.' },
        bestWhen: { en: 'Complex non-linear patterns when you have lots of data.', ar: 'أنماط غير خطية معقّدة لما يكون عندك بيانات كبيرة.' },
        watchOut: { en: 'Easy to overfit small datasets; slower to train.', ar: 'سهل يعمل Overfitting على البيانات الصغيرة وتدريبه أبطأ.' },
      },
      {
        lessonKey: '8/cnn',
        idea: { en: 'Slides small filters across grids of pixels to spot edges & shapes.', ar: 'بمرّر مرشّحات صغيرة فوق البكسلات عشان يكشف الحواف والأشكال.' },
        bestWhen: { en: 'Images, digits, and spatial 2D patterns.', ar: 'الصور والأرقام المرسومة وأي بيانات مكانية ثنائية الأبعاد.' },
        watchOut: { en: 'Needs much more compute than classical models.', ar: 'بحتاج قدرة حوسبة أكبر بكثير من النماذج الكلاسيكية.' },
      },
    ],
    vsPrevious: [
      {
        title: { en: 'Deep Learning (Part 8) vs Classical ML (Parts 2–3)', ar: 'التعلّم العميق (8) vs الكلاسيكي (2–3)' },
        diff: {
          en: 'Classical ML shines on small/medium tables using hand-picked features. Deep Learning discovers features automatically on raw pixels, audio, and massive datasets using Part 2 gradient descent.',
          ar: 'التعلّم الكلاسيكي ممتاز على الجداول الصغيرة والمتوسطة. التعلّم العميق بستخرج الميزات تلقائيًا من الصور والبيانات الضخمة باستخدام الانحدار التدرّجي من الجزء 2.',
        },
      },
    ],
    lookalikes: [
      {
        a: 'ANN (MLP)',
        b: 'CNN',
        contrast: {
          en: 'MLP connects every input pixel separately (loses 2D layout). CNN reuses small sliding filters that preserve edges and shapes anywhere in the image.',
          ar: 'MLP بوصل كل بكسل لحاله وبضيّع الشكل المكاني. CNN بحرّك مرشّحات صغيرة بتحفظ الحواف وين ما كانت بالصورة.',
        },
      },
      {
        a: 'Single Neuron',
        b: 'Logistic Regression',
        contrast: {
          en: 'One neuron with a sigmoid activation IS mathematically just Logistic Regression — depth stacks hundreds of them together.',
          ar: 'خلية عصبية وحدة بدالة Sigmoid هي فعليًا نفس Logistic Regression — العمق بيجي من تركيب طبقات كثيرة فوق بعض.',
        },
      },
    ],
    quiz: [
      {
        id: 'p8-q1',
        lessonKey: '8/ann',
        q: { en: 'A neural network has zero hidden layers and one sigmoid output neuron. What Part 3 model does it match?', ar: 'شبكة عصبية بدون أي طبقة مخفية وخلية إخراج وحدة بـ Sigmoid. أي نموذج من الجزء 3 بتشبه؟' },
        options: {
          en: ['Logistic Regression', 'K-Means clustering', 'DBSCAN'],
          ar: ['الانحدار اللوجستي', 'تجميع K-Means', 'DBSCAN'],
        },
        correct: 0,
        why: {
          en: 'Stacking hidden layers with non-linear activations is what lets an MLP bend beyond one straight line.',
          ar: 'الطبقات المخفية مع دوال التفعيل غير الخطية هي اللي بتخلي الشبكة تنحني فوق الخط المستقيم.',
        },
      },
      {
        id: 'p8-q2',
        lessonKey: '8/cnn',
        q: { en: 'Why do CNNs beat plain MLPs when recognizing a handwritten digit shifted slightly to the right?', ar: 'ليش CNN بتتغلب على MLP لما الرقم المكتوب ينزاح شوي لليمين بالصورة؟' },
        options: {
          en: ['Sliding filters detect edges anywhere', 'CNNs ignore pixel values', 'CNNs use Apriori pruning'],
          ar: ['المرشّحات المنزلقة بتلقط الحواف بأي مكان', 'CNN بتتجاهل البكسلات', 'CNN بتستعمل Apriori'],
        },
        correct: 0,
        why: {
          en: 'Shared convolutional kernels scan across the whole grid, keeping spatial patterns intact.',
          ar: 'المرشّح نفسه بمسح كامل الصورة فبلقط النمط نفسه وين ما تحرّك.',
        },
      },
      {
        id: 'p8-q3',
        lessonKey: '8/ann',
        q: { en: 'Which Part 2 algorithm actually tunes the weights inside an ANN?', ar: 'أي خوارزمية من الجزء 2 بتضبط الأوزان داخل الشبكة العصبية؟' },
        options: {
          en: ['Gradient Descent', 'K-Means centroid shift', 'One-Hot Encoding'],
          ar: ['الانحدار التدرّجي (Gradient Descent)', 'تحريك مراكز K-Means', 'One-Hot Encoding'],
        },
        correct: 0,
        why: {
          en: 'Backpropagation computes gradients so gradient descent nudges every weight downhill toward lower loss.',
          ar: 'الانتشار العكسي بحسب الميل وبعدها الانحدار التدرّجي بعدّل كل وزن لتصغير الخطأ.',
        },
      },
      {
        id: 'p8-q4',
        lessonKey: '8/cnn',
        q: { en: 'What job does a 2×2 max-pooling layer do right after a convolution?', ar: 'شو وظيفة طبقة Max Pooling (2×2) بعد الالتفاف مباشرة؟' },
        options: {
          en: ['Shrinks map while keeping strong signals', 'Adds random text categories', 'Splits train and test rows'],
          ar: ['بتصغّر الخريطة وبتحفظ أقوى الإشارات', 'بتضيف فئات نصية', 'بتقسم التدريب والاختبار'],
        },
        correct: 0,
        why: {
          en: 'Pooling halves spatial size and makes detection tougher against tiny shifts.',
          ar: 'الـ Pooling بصغّر الحجم وبخلي الكشف ثابت أكثر ضد الإزاحات الصغيرة.',
        },
      },
    ],
  },

  '9': {
    part: '9',
    summary: {
      en: 'Dimensionality reduction squeezes dozens of columns into a few compact axes so plots and classifiers run cleaner and faster.',
      ar: 'تقليل الأبعاد بضغط عشرات الأعمدة لعدد قليل من المحاور عشان الرسم والتدريب يصيروا أوضح وأسرع.',
    },
    algorithms: [
      {
        lessonKey: '9/pca',
        idea: { en: 'Rotates axes to keep the widest spread (unsupervised).', ar: 'بدوّر المحاور عشان يحفظ أكبر تباين بالبيانات (بدون تسميات).' },
        bestWhen: { en: 'Compressing correlated numeric features or plotting in 2D.', ar: 'ضغط أعمدة مترابطة أو رسم بيانات عالية الأبعاد بثنائي الأبعاد.' },
        watchOut: { en: 'Ignores class labels; requires scaling first.', ar: 'بتجاهل فئات التصنيف؛ وبحتاج توحيد مقياس قبلها.' },
      },
      {
        lessonKey: '9/lda',
        idea: { en: 'Finds axes that separate known classes farthest apart (supervised).', ar: 'بختار محاور بتوسّع المسافة بين الفئات المعروفة (موجّه).' },
        bestWhen: { en: 'Supervised classification compression with labeled groups.', ar: 'تقليل أبعاد قبل مصنّف لما تكون التسميات موجودة.' },
        watchOut: { en: 'Max axes = (number of classes - 1).', ar: 'أقصى عدد محاور = (عدد الفئات − 1).' },
      },
      {
        lessonKey: '9/kernel-pca',
        idea: { en: 'Uses the kernel trick to unfold curved rings before projecting.', ar: 'بستعمل خدعة الكيرنيل عشان يفرد الدوائر والمنحنيات قبل الإسقاط.' },
        bestWhen: { en: 'Non-linear shapes where straight PCA tangles classes.', ar: 'أشكال غير خطية بفشل فيها PCA المستقيم.' },
        watchOut: { en: 'Slower on huge tables and needs kernel/gamma tuning.', ar: 'أبطأ على الجداول الكبيرة وبحتاج ضبط gamma.' },
      },
    ],
    vsPrevious: [
      {
        title: { en: 'Dim Reduction (Part 9) vs Feature Selection & Scaling (Part 1)', ar: 'تقليل الأبعاد (9) vs تجهيز البيانات (1)' },
        diff: {
          en: 'Part 1 keeps original columns cleanly scaled. Part 9 builds NEW combined axes from scaled columns before handing them to a Part 3 classifier.',
          ar: 'الجزء 1 ببقي الأعمدة الأصلية موحّدة المقياس. الجزء 9 ببني محاور جديدة مدموجة منها قبل ما تدخل على مصنّف.',
        },
      },
    ],
    lookalikes: [
      {
        a: 'PCA',
        b: 'LDA',
        contrast: {
          en: 'PCA is UNSUPERVISED (maximizes overall spread). LDA is SUPERVISED (uses labels to push classes apart).',
          ar: 'PCA غير موجّه (بكبر التشتت العام). LDA موجّه (بستعمل التسميات عشان يبعد الفئات عن بعض).',
        },
      },
      {
        a: 'PCA',
        b: 'Kernel PCA',
        contrast: {
          en: 'PCA only rotates flat straight axes; Kernel PCA bends space first so circles unravel cleanly.',
          ar: 'PCA بدوّر محاور مستقيمة فقط؛ Kernel PCA بثني الفضاء أولًا عشان تنفرد الدوائر.',
        },
      },
    ],
    quiz: [
      {
        id: 'p9-q1',
        lessonKey: '9/pca',
        q: { en: 'You have 20 unlabelled sensor columns and want a 2D plot preserving maximum spread. Pick one.', ar: 'عندك 20 عمود حساسات بدون تسميات وبدك رسم 2D يحفظ أكبر تباين. مين تختار؟' },
        options: {
          en: ['PCA (after scaling)', 'LDA', 'Random Forest'],
          ar: ['PCA (بعد توحيد المقياس)', 'LDA', 'الغابة العشوائية'],
        },
        correct: 0,
        why: {
          en: 'Without labels LDA cannot run; PCA finds the directions with widest variance automatically.',
          ar: 'بدون تسميات ما بشتغل LDA؛ PCA بلقى أكثر اتجاهات فيها تباين لحاله.',
        },
      },
      {
        id: 'p9-q2',
        lessonKey: '9/lda',
        q: { en: 'Your dataset has 3 labelled wine classes. At most how many new axes can LDA produce?', ar: 'بياناتك فيها 3 فئات مسمّاة. كم أقصى عدد محاور جديدة بطلّعها LDA؟' },
        options: {
          en: ['2 axes (classes - 1)', '30 axes', '100 axes'],
          ar: ['محورين (عدد الفئات − 1)', '30 محور', '100 محور'],
        },
        correct: 0,
        why: {
          en: 'Two axes define the plane separating 3 class centers; LDA is always capped at C - 1 components.',
          ar: 'محورين بكفّوا لتعريف المستوى بين 3 مراكز؛ دايمًا الحد الأقصى هو عدد الفئات ناقص 1.',
        },
      },
      {
        id: 'p9-q3',
        lessonKey: '9/kernel-pca',
        q: { en: 'Standard PCA mixes concentric inner/outer rings together. Which upgrade unfolds them?', ar: 'PCA العادي خلط حلقتين متداخلتين مع بعض. مين بفردهم؟' },
        options: {
          en: ['Kernel PCA', 'Label Encoding', 'Drop half the columns'],
          ar: ['Kernel PCA', 'Label Encoding', 'حذف نص الأعمدة'],
        },
        correct: 0,
        why: {
          en: 'Just like Kernel SVM (Part 3), Kernel PCA lifts curved patterns into a space where they become linearly separable.',
          ar: 'زي Kernel SVM بالجزء 3، Kernel PCA برفع البيانات لبعد أعلى فبتنفرد بسهولة.',
        },
      },
      {
        id: 'p9-q4',
        lessonKey: '9/pca',
        q: { en: 'What happens if you run PCA without StandardScaler when one column is in millions and another is 0–1?', ar: 'شو بصير إذا شغّلت PCA بدون توحيد مقياس وفي عمود بالملايين وعمود بين 0 و1؟' },
        options: {
          en: ['The huge column hijacks PC1', 'Both columns balance automatically', 'PCA turns into K-Means'],
          ar: ['العمود الضخم بسيطر على أول محور', 'الأعمدة بتتوازن لحالها', 'PCA بتتحوّل لـ K-Means'],
        },
        correct: 0,
        why: {
          en: 'PCA chases variance magnitude — unscaled millions drown out tiny meaningful features.',
          ar: 'PCA بلاحق حجم التباين — الأرقام بالملايين بتطغى تمامًا على الأعمدة الصغيرة.',
        },
      },
    ],
  },

  '10': {
    part: '10',
    summary: {
      en: 'Model selection ties the entire course together: measure fairly, cross-validate, tune systematically, and boost errors cleanly.',
      ar: 'اختيار النموذج بجمع كل الدورة مع بعض: قِس بعدل، تحقّق بالتقاطع، اضبط الإعدادات بانتظام، وحسّن الأخطاء بـ Boosting.',
    },
    algorithms: [
      {
        lessonKey: '10/metrics',
        idea: { en: 'Precision, Recall, F1, and ROC curves beyond plain accuracy.', ar: 'الإحكام والاستدعاء وF1 ومنحنى ROC لما الدقة لحالها بتخدع.' },
        bestWhen: { en: 'Imbalanced classes (fraud, rare disease detection).', ar: 'فئات غير متوازنة (كشف احتيال أو أمراض نادرة).' },
        watchOut: { en: '99% accuracy can still miss every single sick patient.', ar: 'دقة 99% ممكن تضيّع كل الحالات المهمة إذا الفئة نادرة.' },
      },
      {
        lessonKey: '10/cv',
        idea: { en: 'Rotates the test slice K times and averages the score.', ar: 'بدوّر جزء الاختبار K مرة وباخد متوسط النتائج.' },
        bestWhen: { en: 'You want a reliable score free from one lucky split.', ar: 'بدك تقييم صادق مش معتمد على حظ تقسيمة وحدة.' },
        watchOut: { en: 'Scaling must stay inside each fold to prevent leakage.', ar: 'توحيد المقياس لازم يصير جوّا كل fold لمنع التسريب.' },
      },
      {
        lessonKey: '10/grid',
        idea: { en: 'Tests combinations of hyperparameters systematically via CV.', ar: 'بجرّب توليفات الإعدادات تلقائيًا باستخدام التحقق المتقاطع.' },
        bestWhen: { en: 'Tuning C, gamma, max_depth, or K reliably.', ar: 'ضبط C وgamma وmax_depth أو K بطريقة منظّمة.' },
        watchOut: { en: 'Large grids get slow — keep ranges focused.', ar: 'الشبكات الكبيرة بطيئة — اختصر النطاق على القيم المهمة.' },
      },
      {
        lessonKey: '10/boost',
        idea: { en: 'Builds trees sequentially, each fixing the previous errors.', ar: 'ببني أشجار متتابعة، كل وحدة بتصلّح أخطاء اللي قبلها.' },
        bestWhen: { en: 'Top-tier accuracy on structured tabular competitions.', ar: 'أعلى دقة ممكنة على الجداول المنظّمة.' },
        watchOut: { en: 'Use early stopping so extra trees do not overfit.', ar: 'استعمل الإيقاف المبكر عشان الأشجار الزيادة ما تحفظ الضجيج.' },
      },
    ],
    vsPrevious: [
      {
        title: { en: 'Part 10 vs the Entire Course (Parts 1–9)', ar: 'الجزء 10 مقارنةً بكل الدورة (الأجزاء 1–9)' },
        diff: {
          en: 'Earlier parts gave you tools and models. Part 10 gives you the referee: honest metrics, k-fold CV, systematic grid tuning, and gradient boosting to pick the true winner.',
          ar: 'الأجزاء اللي قبل أعطتك الأدوات والنماذج. الجزء 10 بعطيك الحكم العادل: مقاييس دقيقة، تحقق متقاطع، ضبط تلقائي، وXGBoost لاختيار الفائز الحقيقي.',
        },
      },
    ],
    lookalikes: [
      {
        a: 'Precision',
        b: 'Recall',
        contrast: {
          en: 'Precision asks "of the alarms I raised, how many were real?" Recall asks "of all real cases, how many did I catch?"',
          ar: 'Precision بتسأل: من اللي حذّرت منهم كم فعليًا حقيقي؟ Recall بتسأل: من كل الحالات الحقيقية كم لقطت؟',
        },
      },
      {
        a: 'Random Forest (Bagging)',
        b: 'XGBoost (Boosting)',
        contrast: {
          en: 'Random Forest trains independent trees in parallel and averages them. XGBoost trains trees one after another, each targeting leftover mistakes.',
          ar: 'الغابة بتدرّب أشجار مستقلة بالتوازي وبتاخد المتوسط. XGBoost بتدرّبهم ورا بعض وكل شجرة بتعالج أخطاء اللي قبلها.',
        },
      },
    ],
    quiz: [
      {
        id: 'p10-q1',
        lessonKey: '10/metrics',
        q: { en: 'Only 1% of transactions are fraud. A lazy model predicts "legit" always and gets 99% accuracy. Which metric exposes it?', ar: 'بس 1% من العمليات احتيال. نموذج كسول بقول «سليمة» دايمًا وبجيب 99% دقة. أي مقياس بكشفه؟' },
        options: {
          en: ['Recall (and F1 / ROC)', 'Raw accuracy alone', 'Number of columns'],
          ar: ['Recall (مع F1 / ROC)', 'الدقة الخام لحالها', 'عدد الأعمدة'],
        },
        correct: 0,
        why: {
          en: 'Its recall on fraud is 0% — it missed every single fraudulent transaction despite 99% accuracy.',
          ar: 'الـ Recall للاحتيال عنده 0% — ما لقط ولا حالة احتيال وحدة رغم إن الدقة 99%.',
        },
      },
      {
        id: 'p10-q2',
        lessonKey: '10/cv',
        q: { en: 'Why is 5-fold cross-validation more trustworthy than a single 80/20 split?', ar: 'ليش التحقق المتقاطع 5-fold أوثق من تقسيمة 80/20 وحدة؟' },
        options: {
          en: ['Every row gets tested once cleanly', 'It skips model fitting', 'It always guarantees 100% score'],
          ar: ['كل صف بنختبر مرة وحدة بعدالة', 'بتخطى تدريب النموذج', 'بضمن دايمًا نتيجة 100%'],
        },
        correct: 0,
        why: {
          en: 'Averaging 5 rotated folds dramatically lowers the luck factor of one easy or hard test slice.',
          ar: 'أخذ متوسط 5 جولات بقلل أثر الحظ من تقسيمة سهلة أو صعبة وحدة.',
        },
      },
      {
        id: 'p10-q3',
        lessonKey: '10/grid',
        q: { en: 'What is the safe way to tune C and gamma for Kernel SVM without peeking at the final test set?', ar: 'شو الطريقة الآمنة لضبط C وgamma في Kernel SVM بدون الغش من بيانات الاختبار؟' },
        options: {
          en: ['Grid search using CV on training data', 'Loop directly over X_test scores', 'Guess C=1000 blindly'],
          ar: ['Grid Search مع CV على بيانات التدريب', 'تجربة الإعدادات على X_test مباشرة', 'تخمين C=1000 عشوائيًا'],
        },
        correct: 0,
        why: {
          en: 'Grid search + CV keeps the final test set completely untouched until the single final report.',
          ar: 'Grid Search مع CV بخلي بيانات الاختبار النهائية نظيفة تمامًا لآخر لحظة.',
        },
      },
      {
        id: 'p10-q4',
        lessonKey: '10/boost',
        q: { en: 'How does XGBoost differ from Random Forest (Part 3)?', ar: 'شو الفرق الجوهري بين XGBoost والغابة العشوائية (الجزء 3)؟' },
        options: {
          en: ['Each new tree fixes prior mistakes', 'It uses zero decision trees', 'It only works without labels'],
          ar: ['كل شجرة جديدة بتصلّح أخطاء السابقة', 'ما بتستعمل أي أشجار قرار', 'بتشتغل بدون تسميات بس'],
        },
        correct: 0,
        why: {
          en: 'Boosting learns sequentially from residuals, whereas Random Forest averages parallel independent trees.',
          ar: 'Boosting بتعلّم بالتتابع من الأخطاء المتبقية، بينما الغابة بتاخد متوسط أشجار متوازية مستقلة.',
        },
      },
    ],
  },
};
