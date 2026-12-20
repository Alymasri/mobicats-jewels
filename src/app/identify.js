import "./shell.css";
import { shell, el, BASE, footer, credits, tr, lang, pageBanner } from "./shell.js";
import { TYPES, GEMS } from "./content/gemology.js";
import { gemName } from "./i18n.js";
import { gemThumb } from "./gemphoto.js";
import gems from "../data/gems.json";

// Colours each gem is commonly seen in.
const C = {
  alexandrite: "green red purple", amazonite: "green blue", amber: "yellow orange brown red", amethyst: "purple",
  apatite: "blue green yellow purple", aquamarine: "blue green", "aventurine-quartz": "green orange brown blue",
  chalcedony: "multi blue black white red orange brown green grey", charoite: "purple", chrysoberyl: "yellow green brown",
  chrysoprase: "green", citrine: "yellow orange brown", coral: "red pink white orange black",
  diamond: "white yellow brown pink blue green black grey orange red", dioptase: "green", emerald: "green",
  fluorite: "purple green yellow blue white pink multi", "garnet-almandine": "red purple brown", "garnet-demantoid": "green yellow",
  "garnet-pyrope": "red purple pink", "garnet-spessartine": "orange yellow red brown", heliodor: "yellow green",
  iolite: "blue purple grey", jadeite: "green purple white red yellow black orange", kunzite: "pink purple",
  kyanite: "blue green orange black", labradorite: "grey blue multi black", "lapis-lazuli": "blue", malachite: "green",
  moonstone: "white grey orange blue", morganite: "pink orange", nephrite: "white green yellow black brown",
  obsidian: "black brown grey multi", opal: "multi white black orange red yellow blue", "paraiba-tourmaline": "blue green purple",
  pearl: "white yellow black pink grey", peridot: "green yellow", prehnite: "green yellow white", pyrite: "yellow",
  "quartz-catseye": "green yellow brown grey", rhodochrosite: "pink red", rhodonite: "pink red black", "rock-crystal": "white",
  "rose-quartz": "pink", ruby: "red pink", sapphire: "blue pink yellow orange green purple white black grey",
  serpentine: "green yellow white black", "smoky-quartz": "brown grey black", sodalite: "blue",
  sphalerite: "yellow orange red brown green", spinel: "red pink blue purple grey black orange", sugilite: "purple pink",
  sunstone: "orange red yellow green", tanzanite: "blue purple", "tigers-eye": "brown yellow blue red",
  topaz: "yellow orange blue pink white brown", tourmaline: "pink red green blue yellow black brown multi purple",
  "tsavorite-garnet": "green", turquoise: "blue green", zircon: "blue yellow white brown orange red green",
};
// Usually cloudy, patterned or solid rather than see-through.
const SOLID = new Set("amazonite aventurine-quartz chalcedony charoite chrysoprase coral jadeite labradorite lapis-lazuli malachite moonstone nephrite obsidian opal pearl pyrite rhodochrosite rhodonite serpentine sodalite sugilite tigers-eye turquoise quartz-catseye prehnite rose-quartz sunstone".split(" "));
const BOTH = new Set("opal rhodochrosite moonstone sunstone prehnite rose-quartz chrysoberyl jadeite amber fluorite labradorite".split(" "));
const FX = {
  star: "ruby sapphire garnet-almandine rose-quartz spinel moonstone",
  catseye: "chrysoberyl alexandrite quartz-catseye tigers-eye apatite tourmaline aquamarine emerald moonstone",
  change: "alexandrite sapphire garnet-pyrope fluorite spinel",
  flash: "opal labradorite",
  glow: "moonstone",
  glitter: "sunstone aventurine-quartz",
};
const range = (s) => {
  if (s == null) return null;
  const m = String(s).match(/[\d.]+/g)?.map(Number);
  return m ? [Math.min(...m), Math.max(...m)] : null;
};
const single = (g) => /cubic|amorphous/i.test(g.crystal || "");


const st = { color: "", look: "", ri: "", sg: "", hard: "", optic: "", fx: "", incl: "" };
shell("gems");
const app = document.getElementById("app");
const results = el("div", { class: "id-results" });
const count = el("strong", { class: "id-count", role: "status" });
const resetters = [];

const pick = (key, opts) => {
  const box = el("div", { class: "gs-chips fd-chips" }, ...opts.map(([v, label]) =>
    el("button", { type: "button", "aria-pressed": "false", "data-v": v, text: label, onclick: () => { st[key] = st[key] === v ? "" : v; sync(); draw(); } })));
  const sync = () => [...box.children].forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.v === st[key])));
  resetters.push(sync);
  return box;
};
const num = (key, ph, step) => {
  const i = el("input", { class: "fd-num", type: "number", inputmode: "decimal", step, placeholder: ph, oninput: (e) => { st[key] = e.target.value; draw(); } });
  resetters.push(() => (i.value = ""));
  return i;
};
const row = (label, hint, control) => el("div", { class: "fd-row" }, el("label", {}, el("strong", { text: label }), hint ? el("small", { text: hint }) : null), control);

const inclSel = el("select", { class: "fd-num", onchange: (e) => { st.incl = e.target.value; draw(); } },
  el("option", { value: "", text: tr("Any", "أي نوع") }),
  ...Object.entries(TYPES).map(([id, t]) => el("option", { value: id, text: lang === "ar" ? t.ar : t.en })));
resetters.push(() => (inclSel.value = ""));

function fits(g) {
  if (st.color && !(C[g.id] || "").split(" ").includes(st.color)) return false;
  if (st.look && !(BOTH.has(g.id) || (st.look === "solid") === SOLID.has(g.id))) return false;
  if (st.ri) { const r = range(g.ri), v = +st.ri; if (!r || v < r[0] - 0.01 || v > r[1] + 0.01) return false; }
  if (st.sg) { const v = +st.sg, s = +g.sg; if (Math.abs(v - s) > Math.max(0.08, s * 0.03)) return false; }
  if (st.hard && !(g.hardness != null && Math.abs(+st.hard - g.hardness) <= 0.75)) return false;
  if (st.optic && (st.optic === "single") !== single(g)) return false;
  if (st.fx && !FX[st.fx].split(" ").includes(g.id)) return false;
  if (st.incl && !GEMS[g.id]?.inclusions.some((i) => i[0] === st.incl)) return false;
  return true;
}

function draw() {
  const list = gems.filter(fits).sort((a, b) => gemName(a).localeCompare(gemName(b), lang));
  const active = Object.values(st).filter(Boolean).length;
  count.textContent = active
    ? tr(`${list.length} of ${gems.length} gems fit`, `${list.length} من ${gems.length} حجراً يطابق`)
    : tr(`All ${gems.length} gems. Add a feature to narrow the list.`, `كل الأحجار (${gems.length}). أضف صفة لتضييق القائمة.`);
  clearBtn.hidden = !active;
  if (!list.length) return results.replaceChildren(el("p", { class: "gs-muted", text: tr("No gem in this app fits all of that. Check your readings, or remove one feature.", "لا يوجد حجر في التطبيق يطابق كل ذلك. راجع قراءاتك أو احذف إحدى الصفات.") }));
  results.replaceChildren(el("div", { class: "gm-grid" }, ...list.map((g) =>
    el("a", { class: "gs-card gm-card", href: `${BASE}gems.html#${g.id}` },
      gemThumb(g),
      el("span", { class: "gm-card-body" },
        el("h3", { text: gemName(g) }),
        el("p", { dir: "ltr", text: `RI ${g.ri ?? "–"} · SG ${g.sg}` }),
        el("p", { text: `${tr("Hardness", "الصلابة")} ${g.hardness} · ${single(g) ? tr("single refraction", "انكسار أحادي") : tr("double refraction", "انكسار ثنائي")}` }))))));
}

const clearBtn = el("button", { class: "gs-btn ghost id-clear", type: "button", hidden: true, text: tr("Clear all", "مسح الكل"), onclick: () => { Object.keys(st).forEach((k) => (st[k] = "")); resetters.forEach((f) => f()); draw(); } });

const filters = el("section", { class: "gs-card id-filters" },
  row(tr("Colour", "اللون"), null, pick("color", [["red", tr("Red", "أحمر")], ["pink", tr("Pink", "وردي")], ["orange", tr("Orange", "برتقالي")], ["yellow", tr("Yellow", "أصفر")], ["green", tr("Green", "أخضر")], ["blue", tr("Blue", "أزرق")], ["purple", tr("Purple", "بنفسجي")], ["brown", tr("Brown", "بني")], ["white", tr("Colourless / white", "عديم اللون / أبيض")], ["grey", tr("Grey", "رمادي")], ["black", tr("Black", "أسود")], ["multi", tr("Many colours", "متعدد الألوان")]])),
  row(tr("How it looks", "المظهر"), null, pick("look", [["clear", tr("See-through", "شفاف")], ["solid", tr("Cloudy or solid", "معتم أو شبه شفاف")]])),
  row(tr("Special effect", "تأثير خاص"), null, pick("fx", [["star", tr("Star", "نجمة")], ["catseye", tr("Cat's-eye", "عين القط")], ["change", tr("Changes colour", "يغيّر لونه")], ["flash", tr("Flashes of colour", "ومضات ألوان")], ["glow", tr("Floating glow", "وهج عائم")], ["glitter", tr("Glitter", "بريق لامع")]])),
  el("div", { class: "fd-nums" },
    row(tr("Refractive index (RI)", "معامل الانكسار (RI)"), tr("From a refractometer", "من مقياس الانكسار"), num("ri", "1.76", "0.001")),
    row(tr("Specific gravity (SG)", "الكثافة النوعية (SG)"), tr("Weight in air ÷ (air − water)", "الوزن في الهواء ÷ (الهواء − الماء)"), num("sg", "4.00", "0.01")),
    row(tr("Hardness (Mohs)", "الصلابة (موس)"), tr("If known", "إن عُرفت"), num("hard", "9", "0.5"))),
  row(tr("Refraction", "الانكسار"), tr("From a polariscope, or doubled facet edges under a loupe", "من البولاريسكوب أو تضاعف حواف الأوجه تحت العدسة"), pick("optic", [["single", tr("Single", "أحادي")], ["double", tr("Double", "ثنائي")]])),
  row(tr("Inclusion you can see", "شائبة تراها"), tr("With a loupe or microscope", "بالعدسة أو المجهر"), inclSel),
);

app.append(
  pageBanner("learn", "", "50% 60%"),
  el("h2", { class: "gs-title", text: tr("Find a gem by its features", "ابحث عن حجر من صفاته") }),
  el("p", { class: "gs-lead", text: tr("Start with what you can see or measure. Each feature you add narrows the list.", "ابدأ بما تراه أو تقيسه. كل صفة تضيفها تضيّق القائمة.") }),
  el("div", { class: "id-layout" },
    filters,
    el("section", { class: "id-main" }, el("div", { class: "id-bar" }, count, clearBtn), results)),
  footer(tr(
    "This narrows the gems in this app only. Many gems, synthetics and imitations share the same colour or readings, so treat the result as a starting point, not an identification. For a firm answer, use a gem lab. ",
    "هذه الصفحة تبحث في أحجار التطبيق فقط. كثير من الأحجار والمصنّعات والتقليد تتشابه في اللون أو القراءات، فاعتبر النتيجة نقطة بداية لا تحديداً للهوية. للجواب المؤكد استعن بمختبر أحجار. ") + credits()),
);
draw();
