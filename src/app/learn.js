import { shell, el, sheet, chips, footer, credits, BASE, tr, t, lang, pageBanner } from "./shell.js";
import { cuts, styles, nonFaceted, bowtie } from "./content/cuts.js";
import { reportFields, groups } from "./content/report.js";
import { colourGuide, realGuide, careRules } from "./content/guides.js";
import { makeQuiz } from "./quiz.js";
import "./learn.css";

shell("learn");
const app = document.getElementById("app");

const sections = [
  ["cuts", { en: "Cuts & shapes", ar: "القَطعات والأشكال" }],
  ["report", { en: "Read a report", ar: "اقرأ تقريراً" }],
  ["colour", { en: "Colour & clarity", ar: "اللون والنقاء" }],
  ["real", { en: "Real or not?", ar: "حقيقي أم لا؟" }],
  ["care", { en: "Care", ar: "العناية" }],
  ["quiz", { en: "Quiz", ar: "اختبر نفسك" }],
];
const panes = {};
const tabs = el("div", { class: "gs-tabs", role: "tablist" });
const built = {};
function show(id) {
  for (const b of tabs.children) b.setAttribute("aria-selected", String(b.dataset.id === id));
  for (const [k, p] of Object.entries(panes)) p.hidden = k !== id;
  history.replaceState(null, "", "#" + id);
  if (!built[id]) {
    built[id] = true;
    builders[id]();
  }
}
for (const [id, label] of sections) {
  tabs.append(el("button", { type: "button", role: "tab", "data-id": id, text: tr(label), onclick: () => show(id) }));
  panes[id] = el("section", { role: "tabpanel", hidden: true });
}
app.append(
  pageBanner("learn", tr("An open notebook, a loupe and a tray of small gemstones", "دفتر مفتوح وعدسة مكبّرة وصينية أحجار صغيرة"), "50% 60%"),
  el("h2", { class: "gs-title", text: tr("Learn", "تعلّم") }),
  el("p", { class: "gs-lead", text: tr("Short, plain guides to gems: how they are cut, how they are graded, how to tell real from fake and how to look after them.", "أدلة قصيرة وواضحة عن الأحجار: كيف تُقطع، وكيف تُصنَّف، وكيف تميّز الحقيقي من المزيّف، وكيف تعتني بها.") }),
  tabs,
  ...Object.values(panes),
  el(
    "a",
    { class: "gs-card gs-item ln-ref", href: BASE + "reference.html" },
    el("span", { class: "rf-stamp", text: "750" }),
    el("span", {}, el("h3", { text: tr("Quick reference", "مرجع سريع") }), el("p", { text: tr("Hallmarks like 750 or 925, gold karats, birthstones and gem labs.", "دمغات مثل 750 و925، وعيارات الذهب، وأحجار الميلاد، ومختبرات الأحجار.") })),
  ),
  footer(tr("Cut, report, colour, clarity and care facts follow GIA guides (4cs.gia.edu, gia.edu) and HRD Antwerp’s published report details. ", "معلومات القَطع والتقارير واللون والنقاء والعناية مستندة إلى أدلة GIA وتفاصيل تقارير HRD Antwerp المنشورة. ") + credits()),
);

const builders = {
  // ---------- Cuts & shapes, with a 3D stone ----------
  async cuts() {
    const p = panes.cuts;
    const lib = await fetch(BASE + "assets/library.json").then((r) => r.json());
    const gemsLib = lib.gems.filter((g) => !/glass|acrylic|polycarbonate|ggg|yag|strontium|rutile|flux|verneuil|hydrothermal/i.test(g.id));
    let cur = cuts[0];
    let gem = gemsLib.find((g) => g.id === "natural-diamond");
    let carat = 1;

    const canvas = el("canvas", { class: "ln-canvas", "aria-label": tr("A loose stone in 3D. Drag to turn it.", "حجر مجسّم. اسحب لتديره.") });
    const stage = el("div", { class: "ln-stage gs-card" }, canvas, el("span", { class: "ln-hint", text: tr("Drag to turn", "اسحب للتدوير") }));
    const info = el("div", { class: "ln-info gs-card gs-pad" });
    const picker = el("div", { class: "ln-cuts" });
    const gemSel = el("select", { class: "ln-select", "aria-label": tr("Gemstone", "الحجر") }, ...gemsLib.map((g) => el("option", { value: g.id, text: g.name, selected: g.id === gem.id ? true : null })));
    const ctIn = el("input", { type: "range", min: "0.25", max: "5", step: "0.05", value: "1", "aria-label": tr("Carat weight", "الوزن بالقيراط") });
    const sizeOut = el("p", { class: "ln-size" });
    const tools = el(
      "div",
      { class: "gs-card gs-pad ln-tools" },
      el("label", {}, el("span", { class: "caption", text: tr("Stone", "الحجر") }), gemSel),
      el("label", {}, el("span", { class: "caption", text: tr("Weight", "الوزن") }), ctIn),
      sizeOut,
      el("p", { class: "gs-small gs-muted", text: tr("Same carat, different size: carat is weight, so a heavier gem (like ruby) is smaller than a diamond of the same weight, and a lighter one (like emerald) is bigger.", "نفس القيراط وحجم مختلف: القيراط وزن، لذا الحجر الأثقل (كالياقوت) أصغر من ألماسة بنفس الوزن، والأخف (كالزمرد) أكبر.") }),
    );

    let viewer = null;
    const cache = {};
    const load = async (id) => (cache[id] ??= await fetch(BASE + "cuts3d/" + id + ".json").then((r) => r.json()));
    function sizeText() {
      const d = cache[cur.id];
      if (!d) return;
      // the model is a 1.5 ct diamond; scale by weight and by density relative to diamond
      const k = Math.cbrt((carat / d.carats) * (3.52 / gem.density));
      const xs = d.pos.filter((_, i) => i % 3 === 0), zs = d.pos.filter((_, i) => i % 3 === 2);
      const L = (Math.max(...zs) - Math.min(...zs)) * d.mmPerUnit * k;
      const W = (Math.max(...xs) - Math.min(...xs)) * d.mmPerUnit * k;
      const big = Math.max(L, W), small = Math.min(L, W);
      const mm = Math.abs(L - W) < 0.15 ? `${big.toFixed(1)} mm` : `${big.toFixed(1)} × ${small.toFixed(1)} mm`;
      sizeOut.replaceChildren(
        tr(`${carat.toFixed(2)} ct `, `${carat.toFixed(2)} قيراط من `),
        el("bdi", { text: gem.name }),
        tr(" measures about ", " يقيس نحو "),
        el("bdi", { dir: "ltr", text: mm }),
      );
    }
    function renderInfo() {
      const st = styles[cur.style];
      info.replaceChildren(...[
        el("h3", { class: "ln-cut-name", text: tr(cur) }),
        el("span", { class: "gs-tag ln-style", text: tr("Style: ", "الأسلوب: ") + tr(st) }),
        el("p", { text: tr(cur.about) }),
        el("p", { class: "gs-small gs-muted", text: tr(st.what) }),
        cur.ratio ? el("p", { class: "ln-ratio" }, el("strong", { text: tr("Best length-to-width: ", "أفضل نسبة طول إلى عرض: ") }), `${cur.ratio} : 1`, el("span", { class: "gs-small gs-muted", text: " (GIA)" })) : null,
        el("p", {}, el("strong", { text: tr("What to check: ", "ما يجب فحصه: ") }), tr(cur.check)),
        el("p", {}, el("strong", { text: tr("Often used for: ", "يُستخدم غالباً لـ: ") }), tr(cur.gems)),
        ["oval", "pear", "marquise"].includes(cur.id) ? el("p", { class: "gs-note", text: tr(bowtie) }) : null,
      ].filter(Boolean));
    }
    async function pick(c) {
      cur = c;
      for (const b of picker.children) b.setAttribute("aria-pressed", String(b.dataset.id === c.id));
      renderInfo();
      const d = await load(c.id);
      viewer?.setCut(d);
      sizeText();
    }
    for (const c of cuts)
      picker.append(
        el(
          "button",
          { type: "button", "data-id": c.id, "aria-pressed": "false", onclick: () => pick(c) },
          el("img", { src: BASE + "assets/cuts/" + c.id + ".webp", alt: "", width: "44", height: "44", loading: "lazy" }),
          el("span", { text: tr(c) }),
        ),
      );
    gemSel.onchange = () => {
      gem = gemsLib.find((g) => g.id === gemSel.value);
      viewer?.setLook({ ior: gem.ior, dispersion: gem.dispersion ?? 0.015, tint: gem.color });
      sizeText();
    };
    ctIn.oninput = () => {
      carat = +ctIn.value;
      sizeText();
    };

    p.append(
      el("div", { class: "ln-cut-layout" }, el("div", {}, stage, tools), info),
      el("h2", { class: "gs-h", text: tr("Choose a cut", "اختر قَطعاً") }),
      picker,
      el("h2", { class: "gs-h", text: tr("Without facets", "بلا أوجه") }),
      el("div", { class: "gs-grid" }, ...nonFaceted.map((n) => el("div", { class: "gs-card gs-pad" }, el("h3", { style: "margin:0 0 6px", text: tr(n) }), el("p", { style: "margin:0;line-height:1.5;font-size:14px", text: tr(n.about) })))),
    );

    try {
      const { createStoneViewer } = await import("../sparkle/stoneViewer.ts");
      viewer = createStoneViewer(canvas, () => stage.classList.add("ready"), () => stage.classList.add("no-3d"));
      viewer?.setLook({ ior: gem.ior, dispersion: gem.dispersion, tint: gem.color });
    } catch {
      stage.classList.add("no-3d");
    }
    const start = cuts.find((c) => c.id === new URLSearchParams(location.search).get("cut")) || cuts[0];
    pick(start);
  },

  // ---------- How to read a grading report ----------
  report() {
    const p = panes.report;
    const detail = el("div", { class: "ln-field gs-card gs-pad", "aria-live": "polite" });
    const doc = el("div", { class: "ln-report gs-card" });
    let active = null;
    const choose = (f, row) => {
      active?.classList.remove("on");
      row.classList.add("on");
      active = row;
      detail.replaceChildren(el("h3", { text: tr(f) }), el("p", { text: tr(f.explain) }));
      if (matchMedia("(max-width: 760px)").matches) detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    doc.append(
      el("div", { class: "ln-report-head" }, el("strong", { text: tr("Diamond grading report", "تقرير تصنيف الألماس") }), el("span", { class: "ln-example", text: tr("EXAMPLE · not a real report", "مثال · ليس تقريراً حقيقياً") })),
    );
    let firstRow;
    for (const [gid, g] of Object.entries(groups)) {
      doc.append(el("div", { class: "ln-group", text: tr(g) }));
      for (const f of reportFields.filter((x) => x.group === gid)) {
        const row = el(
          "button",
          { type: "button", class: "ln-row" },
          el("span", { text: tr(f) }),
          typeof f.value === "string" ? el("strong", {}, el("bdi", { dir: "ltr", text: f.value })) : el("strong", { text: tr(f.value) }),
        );
        row.onclick = () => choose(f, row);
        doc.append(row);
        firstRow ??= [f, row];
      }
    }
    p.append(
      el("p", { class: "gs-lead", text: tr("Tap any line of this example report to see what it means. Real reports from GIA, HRD Antwerp and IGI look different but contain the same information.", "اضغط على أي سطر في هذا التقرير المثالي لترى معناه. تقارير GIA وHRD Antwerp وIGI الحقيقية تختلف في الشكل لكنها تحتوي المعلومات نفسها.") }),
      el("div", { class: "ln-report-layout" }, doc, detail),
      el("div", { class: "gs-card gs-pad", style: "margin-top:14px" },
        el("h3", { style: "margin-top:0", text: tr("Before you trust a report", "قبل أن تثق بأي تقرير") }),
        el("p", { style: "margin:0 0 12px", text: tr("Check the report number on the lab’s own website, and match the girdle inscription and measurements to the stone.", "تحقّق من رقم التقرير في موقع المختبر نفسه، وطابِق نقش الحزام والقياسات مع الحجر.") }),
        el("a", { class: "gs-btn", href: BASE + "diamonds.html#report", text: tr("Check a report: HRD, GIA, IGI", "تحقّق من تقرير: HRD وGIA وIGI") }),
      ),
    );
    choose(...firstRow);
  },

  // ---------- Colour & clarity ----------
  colour() {
    const p = panes.colour;
    const g = colourGuide;
    p.append(
      el("p", { class: "gs-lead", text: tr(g.intro) }),
      el("div", { class: "gs-grid" }, ...g.parts.map((x, i) =>
        el("div", { class: "gs-card gs-pad" },
          el("div", { class: "ln-swatches", "data-kind": i }),
          el("h3", { style: "margin:8px 0 4px", text: tr(x) }),
          el("p", { style: "margin:0;line-height:1.5;font-size:14px", text: tr(x.text) })))),
      el("p", { class: "gs-note", text: tr(g.example) }),
      el("h2", { class: "gs-h", text: tr("Clarity is judged by gem type", "يُقيَّم النقاء حسب نوع الحجر") }),
      el("p", { class: "gs-muted", style: "line-height:1.5", text: tr(g.clarityIntro) }),
      el("div", { class: "gs-grid" }, ...g.types.map((x) =>
        el("div", { class: "gs-card gs-pad" },
          el("h3", { style: "margin:0 0 4px", text: tr(x) }),
          el("p", { class: "gs-small", style: "margin:0 0 8px;font-weight:600", text: tr(x.gems) }),
          el("p", { style: "margin:0;line-height:1.5;font-size:14px", text: tr(x.text) })))),
    );
  },

  // ---------- Real or not ----------
  real() {
    const p = panes.real;
    p.append(
      el("p", { class: "gs-lead", text: tr(realGuide.intro) }),
      el("div", { class: "gs-grid" }, ...realGuide.terms.map((x) =>
        el("div", { class: "gs-card gs-pad" }, el("h3", { style: "margin:0 0 6px", text: tr(x) }), el("p", { style: "margin:0;line-height:1.5;font-size:14px", text: tr(x.text) })))),
      el("div", { class: "gs-card gs-pad", style: "margin-top:14px" },
        el("h3", { style: "margin-top:0", text: tr("How to protect yourself", "كيف تحمي نفسك") }),
        el("ul", { class: "dm-steps" }, ...realGuide.tips.map((x) => el("li", { text: tr(x) })))),
      el("p", { class: "gs-small gs-muted", style: "margin-top:12px" }, tr("Each gem’s page lists its common imitations. ", "صفحة كل حجر تذكر تقليداته الشائعة. "), el("a", { href: BASE + "gems.html", text: tr("Open Gemstones", "افتح الأحجار") })),
    );
  },

  // ---------- Care ----------
  care() {
    const p = panes.care;
    p.append(
      el("div", { class: "gs-card gs-pad ln-safe" }, el("h3", { style: "margin:0 0 6px", text: tr("The safe way", "الطريقة الآمنة") }), el("p", { style: "margin:0;line-height:1.5", text: tr(careRules.safe) })),
      el("h2", { class: "gs-h", text: tr("Rules from GIA", "قواعد من GIA") }),
      el("div", { class: "gs-card gs-pad" }, el("ul", { class: "dm-steps" }, ...careRules.rules.map((r) => el("li", { text: tr(r) })))),
      el("p", { class: "gs-muted", style: "line-height:1.5" }, tr("Gems that need extra care include tanzanite, moonstone and sunstone, fluorite, iolite, kunzite, lapis lazuli, malachite, opal, topaz, turquoise and zircon. Each gem’s page shows its own care tip.", "من الأحجار التي تحتاج عناية إضافية: التنزانيت، وحجر القمر وحجر الشمس، والفلوريت، والأيوليت، والكونزيت، واللازورد، والملكيت، والأوبال، والتوباز، والفيروز، والزركون. وتعرض صفحة كل حجر نصيحة العناية الخاصة به.")),
      el("a", { class: "gs-btn ghost", href: BASE + "gems.html", text: tr("See care for each gem", "العناية بكل حجر") }),
    );
  },

  // ---------- Quiz ----------
  quiz() {
    makeQuiz(panes.quiz);
  },
};

const start = location.hash.slice(1);
show(panes[start] ? start : "cuts");
