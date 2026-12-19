// Cuts and shapes. Facts follow GIA's guides (4cs.gia.edu) unless noted; ratios only where GIA gives them.
export const styles = {
  brilliant: {
    en: "Brilliant",
    ar: "بريليانت",
    what: {
      en: "Many small kite- and triangle-shaped facets that gather and reflect light for brightness and fire.",
      ar: "أوجه صغيرة كثيرة على شكل طائرة ورقية ومثلثات، تجمع الضوء وتعكسه فتمنح لمعاناً وناراً.",
    },
  },
  step: {
    en: "Step",
    ar: "مُدرَّج",
    what: {
      en: "Long, narrow, four-sided facets in rows parallel to the edge, like steps. A calm “hall of mirrors” look that shows clarity.",
      ar: "أوجه طويلة ضيقة رباعية مصفوفة بموازاة الحافة كالدرج. مظهر هادئ كقاعة مرايا يُبرز النقاء.",
    },
  },
  mixed: {
    en: "Mixed",
    ar: "مختلط",
    what: {
      en: "Combines step-cut and brilliant facets, often a step-style top with a brilliant-style bottom or the reverse.",
      ar: "يجمع بين أوجه القَطع المدرَّج وأوجه البريليانت، كأن يكون الجزء العلوي مدرَّجاً والسفلي بريليانت أو العكس.",
    },
  },
  antique: {
    en: "Antique",
    ar: "عتيق",
    what: {
      en: "Older hand-cut styles with a softer, chunkier sparkle, mostly found in vintage jewellery.",
      ar: "قَطعات يدوية قديمة ببريق أنعم وأوجه أكبر، تُرى غالباً في المجوهرات العتيقة.",
    },
  },
};

// id matches the 3D stone files in public/cuts3d
export const cuts = [
  {
    id: "round", style: "brilliant",
    en: "Round brilliant", ar: "مستدير بريليانت",
    about: { en: "The classic. Usually 57 or 58 facets designed for maximum sparkle. It is the only shape that gets an overall cut grade on many reports.", ar: "الأكثر كلاسيكية. عادةً 57 أو 58 وجهاً صُممت لأقصى بريق، وهو الشكل الوحيد الذي يحصل على درجة قَطع شاملة في كثير من التقارير." },
    check: { en: "Ask for the cut grade (Excellent or Very Good), and check polish and symmetry.", ar: "اسأل عن درجة القَطع (ممتاز أو جيد جداً)، وتحقّق من الصقل والتناظر." },
    gems: { en: "Diamond, and many clear coloured stones", ar: "الألماس وكثير من الأحجار الملوّنة الشفافة" },
  },
  {
    id: "oval", style: "brilliant", ratio: "1.33–1.66",
    en: "Oval", ar: "بيضاوي",
    about: { en: "Bright like a round, but looks bigger for its weight and lengthens the finger.", ar: "لامع كالمستدير، لكنه يبدو أكبر لوزنه ويُطيل مظهر الإصبع." },
    check: { en: "Look for a dark “bow-tie” across the middle; the smaller it is, the better. Shoulders should be even and well rounded.", ar: "ابحث عن ظلّ داكن على شكل «ربطة عنق» في المنتصف؛ كلما صغر كان أفضل. ويجب أن تكون الأكتاف متساوية ومستديرة." },
    gems: { en: "Sapphire, ruby, diamond and most coloured stones", ar: "الياقوت الأزرق والأحمر والألماس ومعظم الأحجار الملوّنة" },
  },
  {
    id: "pear", style: "brilliant", ratio: "1.50–1.75",
    en: "Pear", ar: "كمثري",
    about: { en: "A round end and a point, like a drop. Popular for pendants and earrings.", ar: "طرف مستدير وآخر مدبّب كقطرة الماء. محبوب في القلائد والأقراط." },
    check: { en: "Check the point for inclusions and colour, the wings for symmetry, and look for a bow-tie. A V-shaped prong protects the point.", ar: "افحص الطرف المدبّب بحثاً عن شوائب ولون، وتناظر الجانبين، وظلّ ربطة العنق. شوكة على شكل V تحمي الطرف." },
    gems: { en: "Diamond, aquamarine, morganite, tanzanite", ar: "الألماس والأكوامارين والمورغانيت والتنزانيت" },
  },
  {
    id: "marquise", style: "brilliant", ratio: "1.75–2.25",
    en: "Marquise", ar: "ماركيز",
    about: { en: "Long with two points. Gives the most face-up size per carat of the classic shapes.", ar: "طويل بطرفين مدبّبين. يمنح أكبر مساحة ظاهرة لكل قيراط بين الأشكال الكلاسيكية." },
    check: { en: "Both halves should mirror each other and the points should line up. Watch for a bow-tie; protect the points with V-shaped prongs. Too long can affect durability.", ar: "يجب أن يتطابق النصفان وأن يستقيم الطرفان. انتبه لظلّ ربطة العنق، واحمِ الطرفين بشوكتين على شكل V. الطول المبالغ فيه قد يُضعف المتانة." },
    gems: { en: "Diamond, and as side stones", ar: "الألماس، وكأحجار جانبية" },
  },
  {
    id: "cushion", style: "brilliant",
    en: "Cushion", ar: "وسادي",
    about: { en: "A square or rectangle with rounded corners, like a pillow. Soft, romantic sparkle.", ar: "مربّع أو مستطيل بزوايا مستديرة كالوسادة. بريق ناعم ورومانسي." },
    check: { en: "Square or slightly long is a matter of taste. Compare stones side by side for brightness.", ar: "المربّع أو المستطيل قليلاً مسألة ذوق. قارن الأحجار جنباً إلى جنب من حيث اللمعان." },
    gems: { en: "Sapphire, ruby, spinel, diamond", ar: "الياقوت الأزرق والأحمر والسبينل والألماس" },
  },
  {
    id: "princess", style: "brilliant",
    en: "Princess", ar: "برنسس",
    about: { en: "A square with sharp corners and brilliant-style sparkle.", ar: "مربّع بزوايا حادة وبريق على طريقة البريليانت." },
    check: { en: "All sides should be parallel. The sharp corners can chip, so they need protective prongs.", ar: "يجب أن تكون الجوانب كلها متوازية. الزوايا الحادة قد تتشظّى، لذا تحتاج إلى شوكات تحميها." },
    gems: { en: "Diamond", ar: "الألماس" },
  },
  {
    id: "radiant", style: "brilliant",
    en: "Radiant", ar: "راديانت",
    about: { en: "A rectangle or square with cut corners and lively brilliant faceting: the step-cut outline with more sparkle.", ar: "مستطيل أو مربّع بزوايا مشطوفة وأوجه بريليانت حيوية: شكل القَطع المدرَّج مع بريق أكثر." },
    check: { en: "Corners should be even. Hides small inclusions better than an emerald cut.", ar: "يجب أن تكون الزوايا متساوية. يُخفي الشوائب الصغيرة أفضل من قَطع الزمرد." },
    gems: { en: "Diamond, coloured diamonds, sapphire", ar: "الألماس والألماس الملوّن والياقوت الأزرق" },
  },
  {
    id: "emerald", style: "step",
    en: "Emerald cut", ar: "قَطع الزمرد",
    about: { en: "A rectangle with cut corners and long step facets. Elegant flashes rather than glitter.", ar: "مستطيل بزوايا مشطوفة وأوجه مدرّجة طويلة. ومضات أنيقة بدل البريق المتلألئ." },
    check: { en: "Inclusions are easier to see through the large open facets, so choose higher clarity. Avoid uneven, narrow or missing corners and sides that aren’t parallel.", ar: "الشوائب أسهل ظهوراً عبر الأوجه الكبيرة، فاختر نقاءً أعلى. تجنّب الزوايا غير المتساوية أو الضيقة أو المفقودة والجوانب غير المتوازية." },
    gems: { en: "Emerald (it protects the stone’s corners), diamond, aquamarine", ar: "الزمرد (يحمي زوايا الحجر)، والألماس، والأكوامارين" },
  },
  {
    id: "asscher", style: "step",
    en: "Asscher", ar: "آشر",
    about: { en: "A square emerald cut with deep corners, giving a “windmill” pattern.", ar: "قَطع زمرد مربّع بزوايا عميقة يُظهر نقشاً يشبه طاحونة الهواء." },
    check: { en: "Like the emerald cut, it shows clarity, so choose a cleaner stone.", ar: "مثل قَطع الزمرد يُظهر النقاء، فاختر حجراً أنقى." },
    gems: { en: "Diamond", ar: "الألماس" },
  },
  {
    id: "baguette", style: "step",
    en: "Baguette", ar: "باغيت",
    about: { en: "A slim step-cut rectangle. Mostly used as side stones.", ar: "مستطيل نحيف بقَطع مدرَّج. يُستخدم غالباً كأحجار جانبية." },
    check: { en: "Check that a row of baguettes matches in colour and size.", ar: "تأكّد من تطابق صف الباغيت في اللون والحجم." },
    gems: { en: "Diamond, sapphire, emerald side stones", ar: "أحجار جانبية من الألماس والياقوت الأزرق والزمرد" },
  },
  {
    id: "hexagon", style: "step",
    en: "Hexagon", ar: "سداسي",
    about: { en: "A six-sided step cut with a modern, geometric look.", ar: "قَطع مدرَّج سداسي الأضلاع بمظهر هندسي عصري." },
    check: { en: "Sides should be even; shows clarity like other step cuts.", ar: "يجب أن تتساوى الأضلاع؛ ويُظهر النقاء كبقية القَطعات المدرّجة." },
    gems: { en: "Diamond, salt-and-pepper diamonds, coloured stones", ar: "الألماس والألماس الملحي والأحجار الملوّنة" },
  },
  {
    id: "kite", style: "step",
    en: "Kite", ar: "طائرة ورقية",
    about: { en: "A four-sided kite shape. A fashion cut for modern designs.", ar: "شكل رباعي كالطائرة الورقية. قَطع عصري للتصاميم الحديثة." },
    check: { en: "The points are exposed; choose a protective setting.", ar: "الأطراف مكشوفة؛ اختر تركيباً يحميها." },
    gems: { en: "Diamond, coloured stones", ar: "الألماس والأحجار الملوّنة" },
  },
  {
    id: "trillion", style: "brilliant",
    en: "Trillion (triangle)", ar: "ثلاثي (تريليون)",
    about: { en: "A triangle, used alone or as side stones beside a centre stone.", ar: "مثلث يُستخدم منفرداً أو كأحجار جانبية بجانب الحجر الأوسط." },
    check: { en: "It is a shallow shape, so inclusions show more and clarity matters most. A protective setting helps prevent chipping.", ar: "شكل ضحل تظهر فيه الشوائب أكثر، فالنقاء هو الأهم. والتركيب الحامي يمنع التشظّي." },
    gems: { en: "Diamond, tanzanite, tourmaline", ar: "الألماس والتنزانيت والتورمالين" },
  },
  {
    id: "checkerboard", style: "mixed",
    en: "Checkerboard", ar: "رقعة الشطرنج",
    about: { en: "A top covered in small square facets, like a chessboard. Very popular on coloured stones.", ar: "سطح مغطّى بأوجه مربّعة صغيرة كرقعة الشطرنج. محبوب جداً في الأحجار الملوّنة." },
    check: { en: "Best on clean, evenly coloured stones.", ar: "الأجمل على الأحجار النقية ذات اللون المتجانس." },
    gems: { en: "Amethyst, citrine, topaz, smoky quartz", ar: "الجمشت والسترين والتوباز والكوارتز المدخّن" },
  },
  {
    id: "portuguese", style: "brilliant",
    en: "Portuguese", ar: "برتغالي",
    about: { en: "Many rows of small facets for a busy, glittering look. A coloured-stone favourite.", ar: "صفوف عديدة من الأوجه الصغيرة لمظهر متلألئ كثيف. مفضّل في الأحجار الملوّنة." },
    check: { en: "Takes skill and time to cut, so it is less common.", ar: "يتطلب مهارة ووقتاً في القَطع، لذا هو أقل شيوعاً." },
    gems: { en: "Topaz, quartz, tourmaline", ar: "التوباز والكوارتز والتورمالين" },
  },
  {
    id: "old-european", style: "antique",
    en: "Old European", ar: "أوروبي قديم",
    about: { en: "The round brilliant’s ancestor: a small table, tall crown and chunky flashes of colour.", ar: "سلف المستدير بريليانت: سطح صغير وتاج مرتفع وومضات لونية كبيرة." },
    check: { en: "Judged on charm and condition rather than modern cut grades.", ar: "يُقيَّم بجاذبيته وحالته لا بدرجات القَطع الحديثة." },
    gems: { en: "Diamond, in antique jewellery", ar: "الألماس في المجوهرات العتيقة" },
  },
  {
    id: "old-mine", style: "antique",
    en: "Old mine", ar: "منجم قديم",
    about: { en: "An antique cushion-shaped brilliant, cut by hand before modern tools.", ar: "بريليانت عتيق بشكل وسادي، قُطع يدوياً قبل الأدوات الحديثة." },
    check: { en: "Often has a visible culet (a small flat point at the bottom). That is normal for this cut.", ar: "غالباً ما يظهر الكوليت (نقطة مسطّحة صغيرة في الأسفل)، وهذا طبيعي في هذا القَطع." },
    gems: { en: "Diamond, in antique jewellery", ar: "الألماس في المجوهرات العتيقة" },
  },
  {
    id: "rose", style: "antique",
    en: "Rose cut", ar: "قَطع الوردة",
    about: { en: "A dome of triangular facets on a flat base, like a rosebud. Cut for hundreds of years.", ar: "قبّة من الأوجه المثلثة فوق قاعدة مسطّحة كبرعم الوردة. يُقطع منذ مئات السنين." },
    check: { en: "Gives a soft glow rather than sparkle, and looks larger for its weight.", ar: "يمنح توهّجاً ناعماً بدل البريق، ويبدو أكبر من وزنه." },
    gems: { en: "Diamond, garnet, vintage-style designs", ar: "الألماس والغارنيت والتصاميم ذات الطابع العتيق" },
  },
];

export const nonFaceted = [
  {
    en: "Cabochon", ar: "كابوشون",
    about: { en: "A smooth, polished dome with no facets. Used for gems whose beauty is in colour, pattern or a light effect, such as opal, turquoise, moonstone, jade, and star or cat’s-eye stones.", ar: "قبّة ناعمة مصقولة بلا أوجه. تُستخدم للأحجار التي يكمن جمالها في اللون أو النقش أو تأثير الضوء، مثل الأوبال والفيروز وحجر القمر واليشم والأحجار النجمية وعين القط." },
  },
  {
    en: "Carving", ar: "النحت",
    about: { en: "The stone is sculpted into a figure, leaf or cameo. Common for jade, coral, lapis lazuli and agate.", ar: "يُنحت الحجر على شكل تمثال أو ورقة أو حجر منقوش (كاميو). شائع في اليشم والمرجان واللازورد والعقيق." },
  },
  {
    en: "Beads", ar: "الخرز",
    about: { en: "Round or shaped stones drilled for necklaces and bracelets. Pearls, turquoise and lapis lazuli are often used this way.", ar: "أحجار مستديرة أو مشكّلة مثقوبة للقلائد والأساور. يُستخدم اللؤلؤ والفيروز واللازورد بهذه الطريقة غالباً." },
  },
];

export const bowtie = {
  en: "Bow-tie: a dark area across the centre of some ovals, pears, marquises and hearts, shaped like two triangles meeting in the middle. Seen face-up, the smaller it is the better.",
  ar: "ربطة العنق: منطقة داكنة في وسط بعض الأحجار البيضاوية والكمثرية والماركيز والقلب، تشبه مثلثين يلتقيان في الوسط. كلما صغرت عند النظر من الأعلى كان أفضل.",
};
