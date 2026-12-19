import { el, sheet, tr, lang } from "./shell.js";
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

export function finder(openGem) {
  const st = { color: "", look: "", ri: "", sg: "", hard: "", optic: "", fx: "" };
  const results = el("div", { class: "fd-results", role: "status" });
  const pick = (key, opts) =>
    el("div", { class: "gs-chips fd-chips" }, ...opts.map(([v, label]) => {
      const b = el("button", { type: "button", "aria-pressed": "false", text: label, onclick: () => {
        st[key] = st[key] === v ? "" : v;
        [...b.parentNode.children].forEach((c) => c.setAttribute("aria-pressed", String(c === b && st[key] === v)));
        draw();
      } });
      return b;
    }));
  const num = (key, ph, step) => el("input", { class: "fd-num", type: "number", inputmode: "decimal", step, placeholder: ph, oninput: (e) => { st[key] = e.target.value; draw(); } });
  const row = (label, hint, control) => el("div", { class: "fd-row" }, el("label", {}, el("strong", { text: label }), hint ? el("small", { text: hint }) : null), control);

  function score(g) {
    const checks = [];
    if (st.color) checks.push([tr("colour", "اللون"), (C[g.id] || "").split(" ").includes(st.color)]);
    if (st.look) checks.push([tr("look", "المظهر"), BOTH.has(g.id) || (st.look === "solid") === SOLID.has(g.id)]);
    if (st.ri) { const r = range(g.ri), v = +st.ri; checks.push(["RI", r ? v >= r[0] - 0.01 && v <= r[1] + 0.01 : false]); }
    if (st.sg) { const v = +st.sg, s = +g.sg; checks.push(["SG", Math.abs(v - s) <= Math.max(0.08, s * 0.03)]); }
    if (st.hard) checks.push([tr("hardness", "الصلابة"), g.hardness != null && Math.abs(+st.hard - g.hardness) <= 0.75]);
    if (st.optic) checks.push([tr("refraction", "الانكسار"), (st.optic === "single") === single(g)]);
    if (st.fx) checks.push([tr("effect", "التأثير"), FX[st.fx].split(" ").includes(g.id)]);
    return checks;
  }
  function draw() {
    const active = Object.values(st).filter(Boolean).length;
    if (!active) return results.replaceChildren(el("p", { class: "gs-muted", text: tr("Choose what you know. One or two things are enough to start.", "اختر ما تعرفه. معلومة أو معلومتان تكفيان للبدء.") }));
    const ranked = gems.map((g) => { const c = score(g); return { g, c, hit: c.filter((x) => x[1]).length }; })
      .filter((x) => x.hit > 0 && x.hit >= active - 1)
      .sort((a, b) => b.hit - a.hit || gemName(a.g).localeCompare(gemName(b.g), lang));
    if (!ranked.length) return results.replaceChildren(el("p", { class: "gs-muted", text: tr("Nothing in this app matches all of that. Check your readings, or remove one clue.", "لا يوجد في التطبيق ما يطابق كل ذلك. راجع قراءاتك أو احذف إحدى المعلومات.") }));
    results.replaceChildren(
      el("p", { class: "gs-small gs-muted", text: tr(`${ranked.length} possible match${ranked.length > 1 ? "es" : ""}, best first`, `${ranked.length} تطابق محتمل، الأفضل أولاً`) }),
      ...ranked.slice(0, 20).map(({ g, c, hit }) => {
        const miss = c.filter((x) => !x[1]).map((x) => x[0]);
        return el("button", { class: "fd-hit", type: "button", onclick: () => openGem(g) },
          gemThumb(g, "fd-thumb"),
          el("span", { class: "fd-hit-text" },
            el("strong", { text: gemName(g) }),
            el("span", { dir: "ltr", text: `RI ${g.ri ?? "–"} · SG ${g.sg} · ${tr("hardness", "الصلابة")} ${g.hardness}` }),
            el("span", { class: miss.length ? "fd-miss" : "fd-ok", text: miss.length ? tr(`Matches ${hit} of ${active}; differs on ${miss.join(", ")}`, `يطابق ${hit} من ${active}، يختلف في: ${miss.join("، ")}`) : tr(`Matches all ${active}`, `يطابق الكل (${active})`) })));
      }),
    );
  }

  sheet(
    tr("Identify a stone", "تعرّف على حجر"),
    el("p", { class: "gs-lead", text: tr("Have a stone and not sure what it is? Enter what you can see or measure and the app lists the gems that fit.", "لديك حجر ولا تعرف ما هو؟ أدخل ما تراه أو تقيسه وسيعرض التطبيق الأحجار المطابقة.") }),
    row(tr("Colour", "اللون"), null, pick("color", [["red", tr("Red", "أحمر")], ["pink", tr("Pink", "وردي")], ["orange", tr("Orange", "برتقالي")], ["yellow", tr("Yellow", "أصفر")], ["green", tr("Green", "أخضر")], ["blue", tr("Blue", "أزرق")], ["purple", tr("Purple", "بنفسجي")], ["brown", tr("Brown", "بني")], ["white", tr("Colourless / white", "عديم اللون / أبيض")], ["grey", tr("Grey", "رمادي")], ["black", tr("Black", "أسود")], ["multi", tr("Many colours", "متعدد الألوان")]])),
    row(tr("How it looks", "المظهر"), null, pick("look", [["clear", tr("See-through", "شفاف")], ["solid", tr("Cloudy or solid", "معتم أو شبه شفاف")]])),
    row(tr("Special effect", "تأثير خاص"), null, pick("fx", [["star", tr("Star", "نجمة")], ["catseye", tr("Cat's-eye", "عين القط")], ["change", tr("Changes colour", "يغيّر لونه")], ["flash", tr("Flashes of colour", "ومضات ألوان")], ["glow", tr("Floating glow", "وهج عائم")], ["glitter", tr("Glitter", "بريق لامع")]])),
    el("div", { class: "fd-nums" },
      row(tr("Refractive index (RI)", "معامل الانكسار (RI)"), tr("From a refractometer", "من مقياس الانكسار"), num("ri", "1.76", "0.001")),
      row(tr("Specific gravity (SG)", "الكثافة النوعية (SG)"), tr("Weight in air ÷ (air − water)", "الوزن في الهواء ÷ (الهواء − الماء)"), num("sg", "4.00", "0.01")),
      row(tr("Hardness (Mohs)", "الصلابة (موس)"), tr("If known", "إن عُرفت"), num("hard", "9", "0.5"))),
    row(tr("Refraction", "الانكسار"), tr("From a polariscope or doubled facet edges", "من البولاريسكوب أو تضاعف حواف الأوجه"), pick("optic", [["single", tr("Single", "أحادي")], ["double", tr("Double", "ثنائي")]])),
    results,
    el("p", { class: "gs-small gs-muted", style: "margin-top:12px", text: tr(
      "This narrows the 60 gems in this app only. Many gems, synthetics and imitations share the same colour or readings, so this is a starting point, not an identification. For a firm answer, use a gem lab.",
      "هذه الأداة تبحث في 60 حجراً في التطبيق فقط. كثير من الأحجار والمصنّعات والتقليد تتشابه في اللون أو القراءات، فهذه نقطة بداية وليست تحديداً للهوية. للجواب المؤكد استعن بمختبر أحجار.") }),
  );
  draw();
}
