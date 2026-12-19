import { el, sheet, BASE, tr, lang } from "./shell.js";
import { TYPES, TREATS, GEMS } from "./content/gemology.js";
import { SVG } from "./content/incl-svg.js";

const L = () => ({
  gas: tr("Gas bubble", "فقاعة غاز"), liquid: tr("Liquid", "سائل"), crystal: tr("Crystal", "بلورة"),
  chromite: tr("Chromite crystal", "بلورة كروميت"), fibres: tr("Curved fibres", "ألياف منحنية"),
  bubbles: tr("Gas bubbles", "فقاعات غاز"), lines: tr("Curved lines", "خطوط منحنية"),
});
const tname = (t) => (lang === "ar" ? t.ar : t.en);
const EN = (text, tag = "p", cls = "") => el(tag, { class: cls, lang: "en", dir: "ltr", text });

function picture(id, small) {
  const t = TYPES[id];
  if (t.img === "ai") return el("img", { src: `${BASE}incl/${id}${small ? "-s" : ""}.webp`, alt: "", loading: "lazy", decoding: "async", width: small ? 240 : 960, height: small ? 240 : 640 });
  if (t.img === "svg") return el("span", { class: "gy-svg", html: SVG[id](L()) });
  return el("span", { class: "gy-noimg", "aria-hidden": "true", text: "◇" });
}
const badge = (id) =>
  TYPES[id].img === "ai" ? tr("AI illustration, not a microscope photo", "رسم توضيحي بالذكاء الاصطناعي، وليس صورة مجهرية")
  : TYPES[id].img === "svg" ? tr("Diagram", "رسم تخطيطي") : null;

export function typeSheet(id, gemNote) {
  const t = TYPES[id];
  const gemsWith = Object.entries(GEMS).filter(([, v]) => v.inclusions.some((i) => i[0] === id)).map(([k]) => k);
  sheet(
    tname(t),
    t.img ? el("figure", { class: "gy-fig" }, picture(id, false), el("figcaption", { text: badge(id) })) : null,
    EN(t.what),
    gemNote ? el("div", { class: "gy-note" }, el("strong", { text: tr("In this stone: ", "في هذا الحجر: ") }), el("span", { lang: "en", dir: "ltr", text: gemNote })) : null,
    el("p", { class: "gs-small gs-muted", text: tr(`Seen in ${gemsWith.length} of the 60 gems in this app.`, `يظهر في ${gemsWith.length} من 60 حجراً في التطبيق.`) }),
  );
}

export function inclusionGuide() {
  sheet(
    tr("Inclusion guide", "دليل الشوائب"),
    el("p", { class: "gs-lead", text: tr("What you may see inside a gem with a loupe or microscope. Tap one to learn more.", "ما قد تراه داخل الحجر بالعدسة أو المجهر. اضغط على أي نوع لتعرف أكثر.") }),
    el("div", { class: "gy-grid" }, ...Object.keys(TYPES).map((id) => card(id))),
    disclaimer(),
  );
}

function card(id, note) {
  return el("button", { class: "gy-card", type: "button", onclick: () => typeSheet(id, note) },
    el("span", { class: "gy-thumb" }, picture(id, true)),
    el("span", { class: "gy-card-text" }, el("strong", { text: tname(TYPES[id]) }), note ? EN(note, "span") : null));
}

const disclaimer = () =>
  el("p", { class: "gs-small gs-muted gy-disc", text: tr(
    "Typical features from standard gemological references; individual stones vary. Pictures marked AI illustration are generated to show the general look and are awaiting review by a gemologist. Not for identifying a stone: use a gem lab.",
    "سمات نموذجية من المراجع الجمولوجية المعتمدة، وكل حجر يختلف. الصور الموسومة «رسم توضيحي بالذكاء الاصطناعي» مولَّدة لتوضيح الشكل العام وبانتظار مراجعة خبير أحجار. ليست لتحديد هوية الحجر: استعن بمختبر أحجار.") });

export function gemSections(g) {
  const d = GEMS[g.id];
  if (!d) return [];
  const h = (en, ar) => el("h3", { class: "gy-h", text: tr(en, ar) });
  const out = [];
  if (d.varieties?.length) out.push(h("Varieties and types", "الأنواع والأصناف"), el("ul", { class: "gy-list", lang: "en", dir: "ltr" }, ...d.varieties.map((v) => el("li", { text: v }))));
  if (d.origins?.length) out.push(h("What each origin is known for", "بماذا يُعرف كل مصدر"), el("ul", { class: "gy-list", lang: "en", dir: "ltr" }, ...d.origins.map((v) => el("li", { text: v }))));
  out.push(h("Inside the stone: typical inclusions", "داخل الحجر: الشوائب المعتادة"), el("div", { class: "gy-grid" }, ...d.inclusions.map(([id, note]) => card(id, note))));
  out.push(h("Treatments explained", "شرح المعالجات"),
    el("div", { class: "gy-treats" }, ...d.treatments.map(([id, note, common]) => {
      if (!id) return el("div", { class: "gy-treat none" }, el("strong", { text: tr("No routine treatment", "لا معالجة معتادة") }), EN(note));
      const t = TREATS[id];
      return el("details", { class: "gy-treat" },
        el("summary", {}, el("strong", { text: tname(t) }), common ? el("span", { class: "gy-common", lang: "en", text: common }) : null),
        EN(note), EN(t.what, "p", "gs-muted"), EN(t.accept, "p", "gy-accept"));
    })));
  if (d.note) out.push(el("div", { class: "gy-note", lang: "en", dir: "ltr" }, el("strong", { text: "Good to know: " }), d.note));
  out.push(disclaimer());
  return out;
}
