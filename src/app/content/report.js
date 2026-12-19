// An example diamond grading report, field by field. Field meanings follow GIA's
// "How to read a GIA Diamond Grading Report" and HRD Antwerp's 4Cs and report pages.
// The values are an EXAMPLE, not a real report.
export const reportFields = [
  {
    key: "number", group: "id", value: "1234567890",
    en: "Report number", ar: "رقم التقرير",
    explain: {
      en: "The report’s unique ID in the lab’s database. Type it into the lab’s own website to check the report is real. Many diamonds also have this number laser-inscribed on the girdle (the thin edge).",
      ar: "المعرّف الفريد للتقرير في قاعدة بيانات المختبر. أدخله في موقع المختبر نفسه للتأكد من صحة التقرير. وكثير من الألماسات يُنقش عليها هذا الرقم بالليزر على الحزام (الحافة الرفيعة).",
    },
  },
  {
    key: "date", group: "id", value: { en: "12 March 2026", ar: "12 مارس 2026" },
    en: "Date", ar: "التاريخ",
    explain: { en: "When the lab examined the stone.", ar: "تاريخ فحص المختبر للحجر." },
  },
  {
    key: "shape", group: "id", value: { en: "Round brilliant", ar: "مستدير بريليانت" },
    en: "Shape and cutting style", ar: "الشكل وأسلوب القَطع",
    explain: {
      en: "Shape is the outline seen from above (round, oval, pear…). Cutting style is how the facets are arranged (brilliant, step, mixed).",
      ar: "الشكل هو المحيط عند النظر من الأعلى (مستدير، بيضاوي، كمثري…). وأسلوب القَطع هو طريقة ترتيب الأوجه (بريليانت، مدرَّج، مختلط).",
    },
  },
  {
    key: "measure", group: "id", value: "6.43 – 6.46 × 3.98 mm",
    en: "Measurements", ar: "القياسات",
    explain: {
      en: "For a round: smallest and largest diameter × depth. For other shapes: length × width × depth. Use these to make sure the stone in front of you is the one on the report.",
      ar: "للمستدير: أصغر قطر وأكبر قطر × العمق. وللأشكال الأخرى: الطول × العرض × العمق. استخدمها للتأكد من أن الحجر أمامك هو نفسه الموجود في التقرير.",
    },
  },
  {
    key: "carat", group: "4c", value: "1.01 ct",
    en: "Carat weight", ar: "الوزن بالقيراط",
    explain: { en: "The weight. One carat is 0.2 grams. It is not the size: two stones of the same weight can look different sizes depending on how they are cut.", ar: "الوزن. القيراط الواحد يساوي 0.2 غرام. وليس هو الحجم: فحجران بنفس الوزن قد يبدوان بحجمين مختلفين حسب القَطع." },
  },
  {
    key: "colour", group: "4c", value: "G",
    en: "Colour grade", ar: "درجة اللون",
    explain: {
      en: "From D (colourless) to Z (light yellow or brown). D–F are colourless; G–J look near-colourless. HRD also writes a name, for example G is “rare white”.",
      ar: "من D (عديم اللون) إلى Z (أصفر أو بني فاتح). من D إلى F عديم اللون، ومن G إلى J شبه عديم اللون. ويكتب HRD اسماً أيضاً، فمثلاً G تعني «rare white» أي أبيض نادر.",
    },
  },
  {
    key: "clarity", group: "4c", value: "VS1",
    en: "Clarity grade", ar: "درجة النقاء",
    explain: {
      en: "How many inclusions and blemishes the stone has, seen at 10× magnification. GIA’s scale runs from Flawless to Included (I1–I3). HRD’s runs from Loupe-clean (LC) through VVS1, VVS2, VS1, VS2, SI1, SI2 to P1–P3. VS stones usually look clean to the eye.",
      ar: "مقدار الشوائب والعيوب في الحجر عند تكبير 10 مرات. يبدأ سلّم GIA من «خالٍ من العيوب» إلى «مشوب» (I1–I3). ويبدأ سلّم HRD من LC (نقي تحت العدسة) مروراً بـ VVS1 وVVS2 وVS1 وVS2 وSI1 وSI2 حتى P1–P3. أحجار VS تبدو نقية للعين المجردة عادةً.",
    },
  },
  {
    key: "cut", group: "4c", value: { en: "Excellent", ar: "ممتاز" },
    en: "Cut grade", ar: "درجة القَطع",
    explain: {
      en: "How well the stone was cut to return light. GIA gives an overall cut grade for standard round brilliants (D–Z colour). HRD splits cut into proportions (round brilliants only), polish and symmetry, each graded Excellent, Very Good, Good or Fair.",
      ar: "مدى إتقان القَطع لإعادة الضوء. يمنح GIA درجة قَطع شاملة للمستدير بريليانت القياسي (ألوان D–Z). ويقسّم HRD القَطع إلى النِسَب (للمستدير بريليانت فقط) والصقل والتناظر، وكل منها يُقيَّم: ممتاز، جيد جداً، جيد، مقبول.",
    },
  },
  {
    key: "polish", group: "finish", value: { en: "Excellent", ar: "ممتاز" },
    en: "Polish", ar: "الصقل",
    explain: { en: "The quality of the finish on the facets: how smooth they are.", ar: "جودة تشطيب الأوجه: مدى نعومتها." },
  },
  {
    key: "symmetry", group: "finish", value: { en: "Very Good", ar: "جيد جداً" },
    en: "Symmetry", ar: "التناظر",
    explain: { en: "How evenly the facets are shaped and lined up. Poor symmetry can make light leak out.", ar: "مدى انتظام شكل الأوجه واصطفافها. ضعف التناظر قد يُسرّب الضوء." },
  },
  {
    key: "fluor", group: "finish", value: { en: "None", ar: "لا يوجد" },
    en: "Fluorescence", ar: "التألّق (الفلورة)",
    explain: {
      en: "Whether the stone glows under ultraviolet light, usually blue. HRD grades it nil, slight, medium or strong. It rarely changes how a diamond looks in daylight, but it can affect price.",
      ar: "هل يتوهّج الحجر تحت الأشعة فوق البنفسجية، وغالباً باللون الأزرق. يُقيّمه HRD: لا شيء، خفيف، متوسط، قوي. نادراً ما يغيّر مظهر الألماس في ضوء النهار، لكنه قد يؤثّر في السعر.",
    },
  },
  {
    key: "proportions", group: "tech", value: { en: "Depth 61.9% · Table 57%", ar: "العمق ‎61.9%‎ · السطح ‎57%‎" },
    en: "Proportions", ar: "النِسَب",
    explain: {
      en: "The angles and sizes of the main parts: table width, total depth, crown height and angle, pavilion depth and angle, girdle thickness and culet. HRD also lists the crown (β) and pavilion (α) angles. Together they decide brightness and fire.",
      ar: "زوايا وأحجام الأجزاء الرئيسية: عرض السطح، والعمق الكلي، وارتفاع التاج وزاويته، وعمق الجناح وزاويته، وسماكة الحزام، والكوليت. ويذكر HRD أيضاً زاويتي التاج (β) والجناح (α). ومعاً تحدّد اللمعان والنار.",
    },
  },
  {
    key: "plot", group: "tech", value: { en: "Diagram", ar: "رسم بياني" },
    en: "Clarity plot and key to symbols", ar: "مخطط النقاء ودليل الرموز",
    explain: {
      en: "A drawing of the stone from the top and bottom, marking the type, position and rough size of its inclusions. The key lists what each symbol means. This is the stone’s “fingerprint”.",
      ar: "رسم للحجر من الأعلى والأسفل يحدّد نوع الشوائب ومكانها وحجمها التقريبي، ويشرح الدليل معنى كل رمز. إنها «بصمة» الحجر.",
    },
  },
  {
    key: "inscription", group: "tech", value: { en: "Report number on girdle", ar: "رقم التقرير على الحزام" },
    en: "Inscription", ar: "النقش",
    explain: {
      en: "Any text or number laser-inscribed on the girdle. HRD inscribes “HRD Antwerp” and the report number. Ask the jeweller to show it to you under a loupe.",
      ar: "أي نص أو رقم منقوش بالليزر على الحزام. ينقش HRD عبارة «HRD Antwerp» ورقم التقرير. اطلب من الجوهري أن يريك إياه تحت العدسة المكبّرة.",
    },
  },
  {
    key: "comments", group: "tech", value: { en: "None", ar: "لا يوجد" },
    en: "Comments", ar: "ملاحظات",
    explain: {
      en: "Anything not shown elsewhere, such as “minor graining”, “clouds not shown” or a treatment. Always read this line.",
      ar: "أي شيء غير مذكور في مكان آخر، مثل «تحبّب طفيف» أو «سُحب غير مرسومة» أو معالجة. اقرأ هذا السطر دائماً.",
    },
  },
];

export const groups = {
  id: { en: "Identity", ar: "الهوية" },
  "4c": { en: "Grading results (the 4Cs)", ar: "نتائج التصنيف (المعايير الأربعة)" },
  finish: { en: "Finish", ar: "التشطيب" },
  tech: { en: "Technical details", ar: "تفاصيل تقنية" },
};
