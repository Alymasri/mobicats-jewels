import { shell, el, sheet, facts, paragraphs, chips, footer, credits, BASE, tr, t, lang, pageBanner } from "./shell.js";
import { gemName, month } from "./i18n.js";
import { careFor } from "./content/guides.js";
import gems from "../data/gems.json";
import { gemThumb, gemHero, hasPhoto } from "./gemphoto.js";
import { gemSections, inclusionGuide } from "./gemology-ui.js";
import { finder } from "./finder.js";

shell("gems");
const app = document.getElementById("app");

const wearText = {
  great: [tr("Great for everyday wear", "ممتاز للاستخدام اليومي"), tr("Very hard. Fine for rings worn every day.", "صلب جداً. مناسب لخواتم تُلبس يومياً.")],
  good: [tr("Good for everyday wear", "جيد للاستخدام اليومي"), tr("Hard enough for daily wear with normal care.", "صلب بما يكفي للاستخدام اليومي مع عناية عادية.")],
  care: [tr("Wear with some care", "يُلبس ببعض العناية"), tr("Can scratch or chip. Better in earrings and pendants, or protective settings.", "قد يُخدش أو يتشظّى. الأفضل في الأقراط والقلائد أو في تركيب يحميه.")],
  delicate: [tr("Delicate", "رقيق"), tr("Soft or easily damaged. Best for occasional wear, earrings or pendants.", "طري أو سهل التلف. الأفضل للاستخدام العرضي أو في الأقراط والقلائد.")],
};
const clarityType = {
  aquamarine: 1, morganite: 1, tanzanite: 1,
  ruby: 2, sapphire: 2, peridot: 2, "garnet-almandine": 2, "garnet-pyrope": 2, "garnet-spessartine": 2, "garnet-demantoid": 2, "tsavorite-garnet": 2,
  emerald: 3,
};
const typeText = {
  1: tr("Type I: usually eye-clean", "النوع الأول: نقي للعين عادةً"),
  2: tr("Type II: usually has some inclusions", "النوع الثاني: فيه بعض الشوائب عادةً"),
  3: tr("Type III: almost always included", "النوع الثالث: فيه شوائب دائماً تقريباً"),
};
const plainTreat = (x) =>
  ({ "heat-treatment": tr("heating", "التسخين"), heating: tr("heating", "التسخين"), "cedar-oil-filling": tr("oil filling", "الحشو بالزيت"), irradiation: tr("irradiation", "الإشعاع"), dyeing: tr("dyeing", "الصبغ"), bleaching: tr("bleaching", "التبييض"), waxing: tr("waxing", "التشميع"), "wax-impregnation": tr("wax", "الشمع"), "polymer-impregnation": tr("polymer filling", "الحشو بالبوليمر"), stabilisation: tr("stabilising", "التثبيت"), "surface-coating": tr("coating", "الطلاء"), "high-pressure-high-temperature": "HPHT", "sugar-acid-treatment": tr("sugar-acid treatment", "معالجة بالسكر والحمض") }[x] ?? x.replace(/-/g, " "));

let query = "";
let filter = "all";
const filters = [
  ["all", tr("All", "الكل")],
  ["daily", tr("Everyday wear", "للاستخدام اليومي")],
  ["birth", tr("Birthstones", "أحجار الميلاد")],
  ["untreated", tr("Usually untreated", "غير معالج غالباً")],
  ["red", tr("Red & pink", "أحمر ووردي")],
  ["blue", tr("Blue", "أزرق")],
  ["green", tr("Green", "أخضر")],
  ["yellow", tr("Yellow & orange", "أصفر وبرتقالي")],
  ["purple", tr("Purple", "بنفسجي")],
  ["clear", tr("White & clear", "أبيض وشفاف")],
];
const colorWords = {
  red: /red|pink|rose|crimson|cherry|pigeon|magenta/i,
  blue: /blue|cornflower|royal|teal|navy|violet-blue|cyan/i,
  green: /green|mint|olive|emerald|lime/i,
  yellow: /yellow|orange|gold|honey|amber|champagne|peach|brown/i,
  purple: /purple|violet|lilac|lavender|plum/i,
  clear: /colou?rless|white|clear|silver|transparent/i,
};

const search = el(
  "div",
  { class: "gs-search" },
  el("span", { "aria-hidden": "true", text: "⌕" }),
  el("input", {
    type: "search",
    placeholder: tr("Search a gem, colour or country", "ابحث عن حجر أو لون أو بلد"),
    "aria-label": tr("Search gemstones", "ابحث في الأحجار"),
    oninput: (e) => {
      query = e.target.value.trim().toLowerCase();
      render();
    },
  }),
);
const grid = el("div", { class: "gm-grid" });
const count = el("p", { class: "gs-count", role: "status" });

app.append(
  pageBanner("gems", tr("Coloured gemstones laid out in rows on cream paper", "أحجار كريمة ملوّنة مصفوفة على ورق كريمي"), "50% 45%"),
  el("div", { class: "gm-head" },
    el("h2", { class: "gs-title", text: tr("Gemstones", "الأحجار الكريمة") }),
    el("span", { class: "gm-head-btns" },
      el("button", { class: "gs-btn", type: "button", text: tr("Identify a stone", "تعرّف على حجر"), onclick: () => finder(open) }),
      el("button", { class: "gs-btn ghost", type: "button", text: tr("Inclusion guide", "دليل الشوائب"), onclick: () => inclusionGuide() }),
      el("button", { class: "gs-btn ghost", type: "button", text: tr("Compare two gems", "قارن بين حجرين"), onclick: () => compare() }))),
  el("p", { class: "gs-lead", text: tr("Tap any stone to see how tough it is, its colours, treatments, care and where it comes from.", "اضغط على أي حجر لتعرف مدى صلابته وألوانه ومعالجاته وطريقة العناية به ومن أين يأتي.") }),
  search,
  chips(filters, (f) => {
    filter = f;
    render();
  }),
  count,
  grid,
  footer(tr("Gem facts: GemAtlas and Jewelry Hallmark Reference (MIT). Care tips follow GIA guidance. ", "معلومات الأحجار: GemAtlas وJewelry Hallmark Reference (MIT). ونصائح العناية مستندة إلى إرشادات GIA. ") + credits(), tr("Gem photos: real stones photographed by Wikimedia Commons contributors. Each photo shows one example (resized, a few cropped); the photographer and licence are under it when you open a gem. Quartz cat’s-eye and Paraíba tourmaline have no free photo yet.", "صور الأحجار: أحجار حقيقية صوّرها مساهمون في ويكيميديا كومنز. كل صورة مثال واحد (بحجم مصغّر وبعضها مقصوص)، واسم المصوّر والترخيص تحتها عند فتح الحجر. لا توجد بعد صورة حرّة لعين القط الكوارتزية وتورمالين بارايبا.")),
);

function matches(g) {
  if (query) {
    const hay = [g.name, gemName(g), g.family, ...g.colors, ...g.origin].join(" ").toLowerCase();
    if (!hay.includes(query)) return false;
  }
  if (filter === "daily") return g.wear === "great" || g.wear === "good";
  if (filter === "birth") return g.birthMonths.length > 0;
  if (filter === "untreated") return !g.treatments.length;
  if (colorWords[filter]) return colorWords[filter].test(g.colors.join(" ") + " " + g.name);
  return true;
}

function render() {
  const list = gems.filter(matches).sort((a, b) => gemName(a).localeCompare(gemName(b), lang));
  grid.replaceChildren(
    ...list.map((g) =>
      el(
        "button",
        { class: "gs-card gm-card", type: "button", onclick: () => open(g) },
        gemThumb(g),
        el(
          "span",
          { class: "gm-card-body" },
          el("h3", { text: gemName(g) }),
          el("p", { text: g.colors.slice(0, 3).join(" · ") }),
          el("span", { class: `gs-tag wear-${g.wear}`, text: wearText[g.wear][0] }),
        ),
      ),
    ),
  );
  count.textContent = list.length
    ? tr(`${list.length} of ${gems.length} gemstones`, `${list.length} من ${gems.length} حجراً`)
    : tr("No gemstones match. Try another word.", "لا توجد نتائج. جرّب كلمة أخرى.");
}

export function open(g) {
  history.replaceState(null, "", "#" + g.id);
  const care = careFor(g);
  const close = sheet(
    gemName(g),
    gemHero(g),
    el(
      "div",
      { style: "display:flex;gap:14px;align-items:center;margin:6px 0 4px" },
      hasPhoto(g) ? null : el("span", { class: "gs-gem", style: `--stone:${g.color};width:56px;height:56px` }),
      el(
        "div",
        {},
        el("span", { class: `gs-tag wear-${g.wear}`, style: "margin:0", text: wearText[g.wear][0] }),
        el("p", { class: "gs-small gs-muted", style: "margin:6px 0 0", text: wearText[g.wear][1] }),
      ),
    ),
    el(
      "details",
      { class: "gs-more gm-tech", open: true },
      el("summary", { text: t("technical") }),
      facts([
        [tr("Mineral family", "العائلة المعدنية"), g.family],
        [tr("Chemical formula", "الصيغة الكيميائية"), g.formula],
        [tr("Crystal system", "النظام البلوري"), g.crystal],
        [tr("Specific gravity", "الكثافة النوعية"), g.sg],
        [tr("Refractive index", "معامل الانكسار"), g.ri],
        [tr("Pleochroism", "تعدد الألوان"), g.pleochroism],
        [tr("Cause of colour", "سبب اللون"), g.colorCause],
        [tr("Hardness note", "ملاحظة الصلابة"), g.hardnessNote],
      ]),
    ),
    lang === "ar" ? el("span", { class: "gs-note", text: t("englishOnly") }) : null,
    el("div", { lang: "en", dir: "ltr" }, paragraphs(g.story)),
    facts([
      [tr("Colours", "الألوان"), g.colors],
      [tr("Hardness", "الصلابة"), g.hardness != null ? `${g.hardness} / 10` : null],
      [tr("Clarity", "النقاء"), clarityType[g.id] ? typeText[clarityType[g.id]] : null],
      [tr("Treatments", "المعالجات"), g.treatments.length ? g.treatments.map(plainTreat).join(tr(", ", "، ")) + (g.disclose ? tr(" (should be disclosed)", " (يجب الإفصاح عنها)") : "") : tr("Usually none", "لا شيء غالباً")],
      [tr("Comes from", "المصدر"), g.origin],
      [tr("Birthstone", "حجر ميلاد"), g.birthMonths.map((m) => month(m - 1))],
      [tr("Often imitated by", "يُقلَّد غالباً بـ"), g.simulants],
    ]),
    el("div", { class: `gm-care gm-care-${care.level}` }, el("strong", { text: tr("Care: ", "العناية: ") }), tr(care)),
    ...gemSections(g),
    el(
      "div",
      { class: "gm-actions" },
      el("a", { class: "gs-btn", href: BASE + "ring.html", text: t("designRing") }),
      el("button", { class: "gs-btn ghost", type: "button", text: tr("Compare with…", "قارن مع…"), onclick: () => { close(); compare(g); } }),
    ),
  );
}

function compare(a = gems.find((g) => g.id === "ruby"), b = gems.find((g) => g.id === "sapphire")) {
  if (b === a) b = gems.find((g) => g !== a);
  const sel = (cur, on) =>
    el("select", { class: "ln-select gm-sel", onchange: (e) => on(gems.find((g) => g.id === e.target.value)) }, ...[...gems].sort((x, y) => gemName(x).localeCompare(gemName(y), lang)).map((g) => el("option", { value: g.id, text: gemName(g), selected: g === cur ? true : null })));
  const table = el("div");
  const rows = (x, y) => [
    [tr("Everyday wear", "الاستخدام اليومي"), wearText[x.wear][0], wearText[y.wear][0]],
    [tr("Hardness", "الصلابة"), `${x.hardness ?? "–"} / 10`, `${y.hardness ?? "–"} / 10`],
    [tr("Colours", "الألوان"), x.colors.join(", "), y.colors.join(", ")],
    [tr("Clarity", "النقاء"), clarityType[x.id] ? typeText[clarityType[x.id]] : "–", clarityType[y.id] ? typeText[clarityType[y.id]] : "–"],
    [tr("Treatments", "المعالجات"), x.treatments.map(plainTreat).join(", ") || tr("Usually none", "لا شيء غالباً"), y.treatments.map(plainTreat).join(", ") || tr("Usually none", "لا شيء غالباً")],
    [tr("Care", "العناية"), tr(careFor(x)), tr(careFor(y))],
    [tr("Comes from", "المصدر"), x.origin.join(", "), y.origin.join(", ")],
    [tr("Birthstone", "حجر ميلاد"), x.birthMonths.map((m) => month(m - 1)).join(", ") || "–", y.birthMonths.map((m) => month(m - 1)).join(", ") || "–"],
    [tr("Density", "الكثافة"), x.sg, y.sg],
    [tr("Refractive index", "معامل الانكسار"), x.ri, y.ri],
  ];
  const draw = () =>
    table.replaceChildren(
      el(
        "table",
        { class: "gs-table gm-cmp" },
        el("thead", {}, el("tr", {}, el("th", {}), ...[a, b].map((g) => el("th", {}, gemThumb(g, "gm-cmp-thumb"), gemName(g))))),
        el("tbody", {}, ...rows(a, b).map(([k, x, y]) => el("tr", {}, el("th", { text: k }), el("td", { text: String(x ?? "–") }), el("td", { text: String(y ?? "–") })))),
      ),
    );
  sheet(
    tr("Compare two gems", "قارن بين حجرين"),
    el("div", { class: "gm-pickers" }, sel(a, (g) => { a = g; draw(); }), el("span", { text: tr("vs", "مقابل") }), sel(b, (g) => { b = g; draw(); })),
    table,
  );
  draw();
}

render();
const hash = decodeURIComponent(location.hash.slice(1));
const fromHash = gems.find((g) => g.id === hash);
if (fromHash) open(fromHash);
