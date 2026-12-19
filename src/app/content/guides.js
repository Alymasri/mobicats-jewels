// Plain-language guides. Sources: GIA (4cs.gia.edu, gia.edu care tips and ultrasonic guidance),
// GIA coloured-stone clarity types as summarised by the International Gem Society, JCK.
export const colourGuide = {
  intro: {
    en: "For coloured stones, colour matters most. Gemologists describe it with three words.",
    ar: "في الأحجار الملوّنة، اللون هو الأهم. ويصفه خبراء الأحجار بثلاث كلمات.",
  },
  parts: [
    { en: "Hue", ar: "الصبغة", text: { en: "The colour itself: red, blue, green, and any second colour mixed in, like “slightly purplish red”.", ar: "اللون نفسه: أحمر أو أزرق أو أخضر، مع أي لون ثانٍ ممزوج، مثل «أحمر مائل قليلاً إلى البنفسجي»." } },
    { en: "Tone", ar: "الدرجة", text: { en: "How light or dark the colour is, from very light to very dark.", ar: "مدى فتح اللون أو قتامته، من فاتح جداً إلى داكن جداً." } },
    { en: "Saturation", ar: "التشبّع", text: { en: "How strong or pure the colour is. Vivid is best; greyish or brownish is weaker.", ar: "مدى قوة اللون ونقائه. الأفضل هو الزاهي، والمائل إلى الرمادي أو البني أضعف." } },
  ],
  example: {
    en: "Most dealers agree the finest ruby is a pure red with a medium-dark tone and vivid saturation.",
    ar: "يتفق معظم التجار على أن أفضل ياقوت أحمر هو الأحمر الصافي بدرجة متوسطة القتامة وتشبّع زاهٍ.",
  },
  clarityIntro: {
    en: "Clarity is judged differently for each gem. GIA groups coloured stones into three types, so an inclusion that is normal in one gem would be a flaw in another.",
    ar: "يُقيَّم النقاء بشكل مختلف لكل حجر. يقسّم GIA الأحجار الملوّنة إلى ثلاثة أنواع، فالشائبة الطبيعية في حجر قد تكون عيباً في آخر.",
  },
  types: [
    { en: "Type I · usually eye-clean", ar: "النوع الأول · نقي للعين عادةً", gems: { en: "Aquamarine, morganite, tanzanite", ar: "الأكوامارين والمورغانيت والتنزانيت" }, text: { en: "Expect a clean stone. Visible inclusions lower the value a lot.", ar: "توقّع حجراً نقياً. الشوائب الظاهرة تخفض القيمة كثيراً." } },
    { en: "Type II · usually included", ar: "النوع الثاني · فيه شوائب عادةً", gems: { en: "Ruby, sapphire, peridot, garnet", ar: "الياقوت الأحمر والأزرق والزبرجد والغارنيت" }, text: { en: "Small inclusions are normal. Look for stones that still look clean to the eye.", ar: "الشوائب الصغيرة طبيعية. ابحث عن أحجار تبدو نقية للعين." } },
    { en: "Type III · almost always included", ar: "النوع الثالث · فيه شوائب دائماً تقريباً", gems: { en: "Emerald, red and watermelon tourmaline", ar: "الزمرد والتورمالين الأحمر والبطيخي" }, text: { en: "Inclusions are expected. In emerald they are called “jardin”, French for garden.", ar: "الشوائب متوقعة. وتُسمّى في الزمرد «جاردان» أي الحديقة بالفرنسية." } },
  ],
};

export const realGuide = {
  intro: {
    en: "Four words that sound alike but mean very different things. Only a gem lab can tell some of them apart for certain.",
    ar: "أربع كلمات متشابهة لكن معانيها مختلفة جداً. ولا يمكن التمييز بين بعضها بيقين إلا في مختبر الأحجار.",
  },
  terms: [
    { en: "Natural", ar: "طبيعي", text: { en: "Formed in the earth. May or may not be treated.", ar: "تكوّن في باطن الأرض. قد يكون معالجاً أو غير معالج." } },
    { en: "Lab-grown (synthetic)", ar: "مُصنّع في المختبر", text: { en: "Made by people, with the same chemistry, crystal and look as the natural gem. A lab-grown diamond is a real diamond, but it must be disclosed as lab-grown.", ar: "صنعه الإنسان بنفس التركيب الكيميائي والبلوري والمظهر للحجر الطبيعي. الألماس المصنّع ألماس حقيقي، لكن يجب الإفصاح عن أنه مصنّع." } },
    { en: "Imitation (simulant)", ar: "تقليد (محاكي)", text: { en: "A different material made to look like the gem, such as cubic zirconia or moissanite instead of diamond, or glass instead of emerald.", ar: "مادة مختلفة تشبه الحجر، مثل الزركونيا المكعّبة أو المويسانيت بدل الألماس، أو الزجاج بدل الزمرد." } },
    { en: "Treated", ar: "معالج", text: { en: "A natural gem improved by heat, oil, filling, irradiation or coating. Common and often accepted, but it should be disclosed and it can change how you clean the stone.", ar: "حجر طبيعي حُسِّن بالحرارة أو الزيت أو الحشو أو الإشعاع أو الطلاء. شائع ومقبول غالباً، لكن يجب الإفصاح عنه، وقد يغيّر طريقة تنظيف الحجر." } },
    { en: "Composite (doublet / triplet)", ar: "مركّب (مزدوج / ثلاثي)", text: { en: "Two or three pieces glued together to look like one stone, such as an opal doublet. Look at the side for a join line.", ar: "قطعتان أو ثلاث ملصوقة لتبدو حجراً واحداً، مثل الأوبال المزدوج. انظر إلى الجانب بحثاً عن خط اللصق." } },
  ],
  tips: [
    { en: "Ask for a report from an independent lab for any important stone.", ar: "اطلب تقريراً من مختبر مستقل لأي حجر مهم." },
    { en: "Check the report number on the lab’s own website, not on a screenshot.", ar: "تحقّق من رقم التقرير في موقع المختبر نفسه، لا من صورة شاشة." },
    { en: "A price that is too good is the most common warning sign.", ar: "السعر المغري أكثر من اللازم هو أكثر علامات التحذير شيوعاً." },
    { en: "Home “diamond testers” can confuse diamond with moissanite. Use a tester that detects both, or a lab.", ar: "أجهزة فحص الألماس المنزلية قد تخلط بين الألماس والمويسانيت. استخدم جهازاً يكشف الاثنين، أو مختبراً." },
  ],
};

// GIA: no ultrasonic for filled, impregnated/coated, or organic gems; these gems need extra care.
export const careRules = {
  safe: { en: "Safest for every gem: warm water, a little mild soap and a soft brush. Rinse and dry with a soft cloth.", ar: "الأكثر أماناً لكل الأحجار: ماء دافئ وقليل من الصابون اللطيف وفرشاة ناعمة، ثم اشطفه وجفّفه بقطعة قماش ناعمة." },
  rules: [
    { en: "No ultrasonic cleaner for stones with filled fractures: fracture-filled diamonds, and emeralds filled with oil, resin or wax.", ar: "لا تستخدم المنظّف بالموجات فوق الصوتية للأحجار ذات الشقوق المحشوة: الألماس المحشو، والزمرد المحشو بالزيت أو الراتنج أو الشمع." },
    { en: "No ultrasonic for impregnated or coated gems, such as many emeralds, lapis lazuli, malachite and opal.", ar: "لا موجات فوق صوتية للأحجار المشرّبة أو المطلية، مثل كثير من الزمرد واللازورد والملكيت والأوبال." },
    { en: "No ultrasonic for organic gems: pearl, coral, amber.", ar: "لا موجات فوق صوتية للأحجار العضوية: اللؤلؤ والمرجان والكهرمان." },
    { en: "Treatments can be harmed by heat, solvents, steam and ultrasonic cleaners. Know whether your stone is treated.", ar: "قد تتضرّر المعالجات بالحرارة والمذيبات والبخار والموجات فوق الصوتية. اعرف إن كان حجرك معالجاً." },
    { en: "Pearls and opals need some moisture in the air; a very dry safe can harm them.", ar: "يحتاج اللؤلؤ والأوبال إلى بعض الرطوبة؛ والخزنة الجافة جداً قد تضرّهما." },
    { en: "Keep chlorine bleach away from jewellery: it can damage gold alloys.", ar: "أبعِد مُبيّض الكلور عن المجوهرات، فقد يُتلف سبائك الذهب." },
  ],
  sensitiveIds: ["tanzanite", "sunstone", "moonstone", "labradorite", "fluorite", "iolite", "kunzite", "lapis-lazuli", "malachite", "opal", "topaz", "turquoise", "zircon", "pearl", "coral", "amber", "emerald"],
};

const riskyTreat = /fill|oil|impregnat|coat|wax|stabil|dye/i;
export function careFor(g) {
  const organic = ["pearl", "coral", "amber"].includes(g.id);
  const filled = g.treatments.some((t) => riskyTreat.test(t));
  const sensitive = careRules.sensitiveIds.includes(g.id);
  if (organic) return { level: "avoid", en: "Organic gem: wipe gently, no ultrasonic, steam or chemicals.", ar: "حجر عضوي: امسحه برفق، بلا موجات فوق صوتية أو بخار أو مواد كيميائية." };
  if (filled || sensitive) return { level: "care", en: "Warm soapy water only. Avoid ultrasonic cleaners, steam, heat and chemicals.", ar: "ماء دافئ وصابون فقط. تجنّب المنظّف بالموجات فوق الصوتية والبخار والحرارة والمواد الكيميائية." };
  if (g.wear === "great") return { level: "ok", en: "Hard-wearing. Warm soapy water is best; a jeweller can clean it professionally if untreated.", ar: "متين. الماء الدافئ والصابون هو الأفضل، ويمكن للجوهري تنظيفه احترافياً إن لم يكن معالجاً." };
  return { level: "care", en: "Warm soapy water is safest. Ask a jeweller before using ultrasonic or steam.", ar: "الماء الدافئ والصابون هو الأكثر أماناً. اسأل الجوهري قبل استخدام الموجات فوق الصوتية أو البخار." };
}
