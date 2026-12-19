// English / Arabic. The choice is remembered on this device.
const KEY = "gs-lang";
let saved = null;
try {
  saved = localStorage.getItem(KEY);
} catch {}
if (!saved) saved = (navigator.language || "").toLowerCase().startsWith("ar") ? "ar" : "en";
export let lang = saved === "ar" ? "ar" : "en";

export function setLang(l) {
  try {
    localStorage.setItem(KEY, l);
  } catch {}
  location.reload();
}
export function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
}
// tr({en, ar}) or tr("en", "ar")
export function tr(en, ar) {
  if (en && typeof en === "object") return lang === "ar" && en.ar ? en.ar : en.en;
  return lang === "ar" && ar ? ar : en;
}

const ui = {
  home: ["Home", "الرئيسية"],
  ring: ["Ring", "الخاتم"],
  gems: ["Gems", "الأحجار"],
  diamonds: ["Diamonds", "الألماس"],
  learn: ["Learn", "تعلّم"],
  dealer: ["Dealer", "التاجر"],
  reference: ["Reference", "مرجع"],
  appName: ["Gem Studio", "جِم ستوديو"],
  langBtn: ["العربية", "English"],
  close: ["Close", "إغلاق"],
  search: ["Search", "بحث"],
  open: ["Open →", "افتح ←"],
  designRing: ["Design a ring", "صمّم خاتماً"],
  technical: ["Technical details", "تفاصيل تقنية"],
  sources: ["Sources", "المصادر"],
  englishOnly: ["This text is in English for now.", "هذا النص متوفر بالإنجليزية حالياً."],
};
export const t = (k) => tr(...(ui[k] || [k]));

// Gemstone names in Arabic (gem id -> name)
export const gemAr = {
  alexandrite: "ألكسندريت", amazonite: "أمازونيت", amber: "كهرمان", amethyst: "جمشت (أميثيست)", apatite: "أباتيت",
  aquamarine: "زبرجد بحري (أكوامارين)", "aventurine-quartz": "كوارتز أفنتورين", chalcedony: "عقيق (كالسيدوني)", charoite: "شارويت",
  chrysoberyl: "كريسوبيريل", chrysoprase: "كريسوبريز", citrine: "سترين", coral: "مرجان", diamond: "ألماس", dioptase: "ديوبتاز",
  emerald: "زمرد", fluorite: "فلوريت", "garnet-almandine": "عقيق أحمر ألماندين", "garnet-demantoid": "غارنيت ديمانتويد",
  "garnet-pyrope": "عقيق أحمر بيروب", "garnet-spessartine": "غارنيت سبيسارتين", heliodor: "هيليودور (بيريل ذهبي)", iolite: "أيوليت",
  jadeite: "يشم جاديت", kunzite: "كونزيت", kyanite: "كيانيت", labradorite: "لابرادوريت", "lapis-lazuli": "لازورد", malachite: "ملكيت",
  moonstone: "حجر القمر", morganite: "مورغانيت", nephrite: "يشم نفريت", obsidian: "أوبسيديان (زجاج بركاني)", opal: "أوبال",
  "paraiba-tourmaline": "تورمالين بارايبا", pearl: "لؤلؤ", peridot: "زبرجد (بيريدوت)", prehnite: "بريهنيت", pyrite: "بيريت",
  "quartz-catseye": "كوارتز عين القط", rhodochrosite: "رودوكروزيت", rhodonite: "رودونيت", "rock-crystal": "بلّور صخري",
  "rose-quartz": "كوارتز وردي", ruby: "ياقوت أحمر", sapphire: "ياقوت أزرق (سافير)", serpentine: "سربنتين", "smoky-quartz": "كوارتز مدخّن",
  sodalite: "سوداليت", sphalerite: "سفاليريت", spinel: "سبينل", sugilite: "سوجيليت", sunstone: "حجر الشمس", tanzanite: "تنزانيت",
  "tigers-eye": "عين النمر", topaz: "توباز", tourmaline: "تورمالين", "tsavorite-garnet": "غارنيت تسافوريت", turquoise: "فيروز", zircon: "زركون",
};
export const gemName = (g) => (lang === "ar" && gemAr[g.id] ? gemAr[g.id] : g.name);

export const monthsEn = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const monthsAr = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
export const month = (i) => (lang === "ar" ? monthsAr : monthsEn)[i];

applyLang();
