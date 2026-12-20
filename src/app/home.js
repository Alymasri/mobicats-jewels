import { shell, el, BASE, footer, credits, tr, photo } from "./shell.js";
import { gemName } from "./i18n.js";
import gems from "../data/gems.json";
import { gemThumb } from "./gemphoto.js";
import "./home.css";

shell("home");
const app = document.getElementById("app");

const hero = el(
  "section",
  { class: "home-hero" },
  el(
    "picture",
    {},
    el("source", { media: "(max-width: 700px)", srcset: BASE + "ui/hero-tall-900.webp", width: 900, height: 1125 }),
    el("img", {
      class: "home-hero-img",
      src: BASE + "ui/hero-wide-1600.webp",
      srcset: `${BASE}ui/hero-wide-900.webp 900w, ${BASE}ui/hero-wide-1600.webp 1600w`,
      sizes: "(max-width: 960px) 100vw, 920px",
      width: 1600, height: 900, alt: tr("Diamonds, an emerald, a sapphire and a ruby on travertine stone with sage linen", "ألماس وزمرد وياقوت أزرق وياقوت أحمر على حجر الترافرتين مع قماش كتان أخضر"),
      fetchpriority: "high", decoding: "async",
    }),
  ),
  el(
    "div",
    { class: "home-hero-text" },
    el("h2", { class: "gs-title", text: tr("Everything gems, in one place", "كل ما يخص الأحجار الكريمة في مكان واحد") }),
    el("p", { class: "gs-lead", text: tr("Design a ring in 3D, explore 60 gemstones, see every cut in 3D and learn how diamonds are graded.", "صمّم خاتماً مجسّماً، واكتشف 60 حجراً كريماً، وشاهد كل القَطعات مجسّمة، وتعلّم كيف يُصنَّف الألماس.") }),
    el("div", { class: "home-hero-cta" },
      el("a", { class: "gs-btn", href: BASE + "ring.html", text: tr("Design a ring", "صمّم خاتماً") }),
      el("a", { class: "gs-btn ghost", href: BASE + "gems.html", text: tr("Explore gems", "اكتشف الأحجار") })),
  ),
);

const tiles = [
  ["ring.html", "ring", tr("Design a ring", "صمّم خاتماً"), tr("Pick a style, stone, shape and metal in four easy steps, then try it on.", "اختر التصميم والحجر والشكل والمعدن في أربع خطوات سهلة، ثم جرّبه على يدك."), "50% 50%"],
  ["gems.html", "gems", tr("Gemstones", "الأحجار الكريمة"), tr("60 stones: colours, toughness, treatments, care and where they come from.", "60 حجراً: الألوان والصلابة والمعالجات والعناية والمصدر."), "50% 50%"],
  ["identify.html", "learn", tr("Find a gem by its features", "ابحث عن حجر من صفاته"), tr("Not sure what a stone is? Pick its colour, effect, RI or SG and narrow the list.", "لا تعرف ما هو الحجر؟ اختر لونه أو تأثيره أو معامل انكساره أو كثافته وضيّق القائمة."), "50% 60%"],
  ["learn.html#cuts", "cuts", tr("Cuts in 3D", "القَطعات مجسّمة"), tr("18 cuts you can turn in 3D, what each is good at and what to check.", "18 قَطعاً يمكنك تدويرها، ومزايا كل منها وما يجب فحصه."), "50% 55%"],
  ["diamonds.html", "diamonds", tr("Diamond guide", "دليل الألماس"), tr("Size by carat, check a report on HRD, GIA or IGI, and 88 terms.", "الحجم حسب القيراط، والتحقق من تقرير HRD أو GIA أو IGI، و88 مصطلحاً."), "50% 45%"],
  ["learn.html#report", "report", tr("Read a report", "اقرأ تقريراً"), tr("Tap each line of a grading report to see what it means.", "اضغط على كل سطر في تقرير التصنيف لتعرف معناه."), "40% 55%"],
  ["dealer.html", "dealer", tr("Dealer tools", "أدوات التاجر"), tr("Price in USD and AED with VAT, weight from mm, parcels, stock list and quotes.", "السعر بالدولار والدرهم مع الضريبة، والوزن من القياسات، والطرود، وقائمة المخزون، وعروض الأسعار."), "50% 55%"],
  ["learn.html#quiz", "learn", tr("Quiz & more", "اختبار والمزيد"), tr("Colour, clarity, real vs fake, care, and a quick quiz.", "اللون والنقاء والحقيقي والمزيّف والعناية، واختبار سريع."), "50% 55%"],
];
const grid = el("div", { class: "home-tiles" });
tiles.forEach(([href, img, title, text, pos], i) => {
  const wide = i === 0 || i === tiles.length - 1;
  const pic = photo(img, "", "home-tile-img", wide ? "(max-width: 760px) 100vw, 920px" : "(max-width: 760px) 50vw, 300px");
  pic.style.objectPosition = pos;
  grid.append(
    el(
      "a",
      { class: "home-tile gs-card" + (wide ? " wide" : ""), href: BASE + href },
      el("span", { class: "home-tile-pic" }, pic),
      el("span", { class: "home-tile-body" },
        el("h3", { text: title }),
        el("p", { text: text }),
        el("span", { class: "home-go", text: tr("Open →", "افتح ←") })),
    ),
  );
});

// Gem of the day: same gem for everyone on a given date
const day = Math.floor(Date.now() / 86400000);
const gd = gems[day % gems.length];
const gotd = el(
  "a",
  { class: "home-gotd gs-card", href: BASE + "gems.html#" + gd.id },
  gemThumb(gd, "home-gotd-thumb"),
  el("span", {}, el("small", { text: tr("Gem of the day", "حجر اليوم") }), el("h3", { text: gemName(gd) }), el("p", { dir: "auto", lang: "en", text: gd.summary })),
);
app.append(hero, grid, gotd, footer(credits(), tr("Photos are illustrations made with Higgsfield AI, not real products.", "الصور توضيحية مصنوعة بالذكاء الاصطناعي Higgsfield، وليست منتجات حقيقية.")));
