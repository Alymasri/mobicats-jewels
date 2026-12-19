import { shell, el, BASE, footer, credits, tr } from "./shell.js";
import { gemName } from "./i18n.js";
import gems from "../data/gems.json";
import "./home.css";

shell("home");
const app = document.getElementById("app");

const canvas = el("canvas", { class: "home-canvas", "aria-label": tr("A sparkling diamond ring. Drag to turn it.", "خاتم ألماس متلألئ. اسحب لتديره.") });
const hero = el(
  "section",
  { class: "home-hero gs-card" },
  canvas,
  el(
    "div",
    { class: "home-hero-text" },
    el("h2", { class: "gs-title", text: tr("Everything gems, in one place", "كل ما يخص الأحجار الكريمة في مكان واحد") }),
    el("p", { class: "gs-lead", text: tr("Design a ring in 3D, explore 60 gemstones, see every cut in 3D and learn how diamonds are graded.", "صمّم خاتماً مجسّماً، واكتشف 60 حجراً كريماً، وشاهد كل القَطعات مجسّمة، وتعلّم كيف يُصنَّف الألماس.") }),
    el("a", { class: "gs-btn", href: BASE + "ring.html", text: tr("Design a ring", "صمّم خاتماً") }),
  ),
);

const tiles = [
  ["ring.html", tr("Design a ring", "صمّم خاتماً"), tr("Pick a style, stone, shape and metal in four easy steps, then try it on.", "اختر التصميم والحجر والشكل والمعدن في أربع خطوات سهلة، ثم جرّبه على يدك."), "#273e32"],
  ["gems.html", tr("Gemstones", "الأحجار الكريمة"), tr("60 stones: colours, toughness, treatments, care and where they come from.", "60 حجراً: الألوان والصلابة والمعالجات والعناية والمصدر."), "#8e1b25"],
  ["learn.html#cuts", tr("Cuts in 3D", "القَطعات مجسّمة"), tr("18 cuts you can turn in 3D, what each is good at and what to check.", "18 قَطعاً يمكنك تدويرها، ومزايا كل منها وما يجب فحصه."), "#5b4a8f"],
  ["diamonds.html", tr("Diamond guide", "دليل الألماس"), tr("Size by carat, check a report on HRD, GIA or IGI, and 88 terms.", "الحجم حسب القيراط، والتحقق من تقرير HRD أو GIA أو IGI، و88 مصطلحاً."), "#3b6e8f"],
  ["learn.html#report", tr("Read a report", "اقرأ تقريراً"), tr("Tap each line of a grading report to see what it means.", "اضغط على كل سطر في تقرير التصنيف لتعرف معناه."), "#2f6b5a"],
  ["learn.html#quiz", tr("Quiz & more", "اختبار والمزيد"), tr("Colour, clarity, real vs fake, care, and a quick quiz.", "اللون والنقاء والحقيقي والمزيّف والعناية، واختبار سريع."), "#a8701f"],
];
const grid = el("div", { class: "home-tiles" });
for (const [href, title, text, color] of tiles)
  grid.append(
    el(
      "a",
      { class: "home-tile gs-card", href: BASE + href, style: `--tile:${color}` },
      el("span", { class: "home-tile-mark" }),
      el("h3", { text: title }),
      el("p", { text: text }),
      el("span", { class: "home-go", text: tr("Open →", "افتح ←") }),
    ),
  );

// Gem of the day: same gem for everyone on a given date
const day = Math.floor(Date.now() / 86400000);
const gd = gems[day % gems.length];
const gotd = el(
  "a",
  { class: "home-gotd gs-card", href: BASE + "gems.html#" + gd.id },
  el("span", { class: "gs-gem", style: `--stone:${gd.color};width:54px;height:54px` }),
  el("span", {}, el("small", { text: tr("Gem of the day", "حجر اليوم") }), el("h3", { text: gemName(gd) }), el("p", { dir: "auto", lang: "en", text: gd.summary })),
);
app.append(hero, gotd, grid, footer(credits(), tr("Studio lighting: Poly Haven (CC0).", "إضاءة الاستوديو: Poly Haven (CC0).")));

// The sparkling ring loads after the page is usable.
if (window.WebGL2RenderingContext) {
  const settings = {
    ior: 2.42, dispersion: 0.65, brightness: 1.66, contrast: 1.11, highlight: 3.36,
    glow: 0.07, flare: 0.01, flareSize: 0.75, rotation: 1.6, autoRotate: true,
    azimuth: 119.16, polar: 60.13, zoom: 0.9,
  };
  import("../sparkle/ringScene.ts")
    .then(({ createRingScene }) =>
      createRingScene(canvas, () => settings, () => hero.classList.add("ready"), () => hero.classList.add("no-3d")),
    )
    .catch(() => hero.classList.add("no-3d"));
} else hero.classList.add("no-3d");
