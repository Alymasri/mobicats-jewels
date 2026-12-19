// Guided, simplified layout for Ring Studio.
// Runs before main.js: it moves the original controls (same ids, so main.js
// keeps working) into four plain steps and hides expert controls behind
// "More options".
import "./guide.css";
import { tr, lang } from "./app/i18n.js";
// The 3D page keeps a left-to-right layout; only the guide panel turns right-to-left in Arabic.
document.documentElement.dir = "ltr";

const $ = (id) => document.getElementById(id);
const body = document.body;

const steps = [
  { id: "style", label: tr("Style", "التصميم"), title: tr("Choose a style", "اختر التصميم"), hint: tr("Pick the shape of the setting. You can change it any time.", "اختر شكل التركيبة. يمكنك تغييره في أي وقت.") },
  { id: "stone", label: tr("Stone", "الحجر"), title: tr("Choose your stone", "اختر حجرك"), hint: tr("Tap a colour, or search all 86 gemstones.", "اضغط على لون، أو ابحث بين 86 حجراً.") },
  { id: "cut", label: tr("Shape", "الشكل"), title: tr("Shape and size", "الشكل والحجم"), hint: tr("Set the size of the main stone, then pick how it is cut.", "حدّد حجم الحجر الرئيسي، ثم اختر طريقة قَطعه.") },
  { id: "metal", label: tr("Metal", "المعدن"), title: tr("Choose the metal", "اختر المعدن"), hint: tr("Gold, rose gold, platinum and more.", "ذهب أصفر، ذهب وردي، بلاتين والمزيد.") },
  { id: "done", label: tr("Done", "تم"), title: tr("Your ring", "خاتمك"), hint: tr("Turn it, try it on, or share it.", "أدِره، جرّبه على يدك، أو شاركه.") },
];

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else n.setAttribute(k, v);
  }
  n.append(...kids.filter(Boolean));
  return n;
}

// ---------- Header ----------
const brand = document.querySelector(".brand");
brand.replaceChildren(
  el(
    "a",
    { class: "rs-brand", href: import.meta.env.BASE_URL, "aria-label": "Back to Gem Studio home" },
    el("span", { class: "rs-mark brand-mark", "aria-hidden": "true" }),
    el("div", {}, el("h1", { text: "Ring Studio" }), el("small", { text: tr("‹ Gem Studio home", "› الرئيسية") })),
  ),
);

// ---------- Guide card ----------
const tabs = el("ol", { class: "rs-steps", role: "tablist", "aria-label": "Design steps" });
const panes = el("div", { class: "rs-panes" });
const back = el("button", { class: "rs-back", type: "button", text: tr("Back", "رجوع") });
const next = el("button", { class: "rs-next", type: "button", text: tr("Next", "التالي") });
const more = el("button", { class: "rs-more", type: "button", "aria-pressed": "false", text: tr("More options", "خيارات أكثر") });
const sheetToggle = el("button", { class: "rs-grip", type: "button", "aria-label": "Show or hide the design steps", "aria-expanded": "true" });

const guide = el(
  "aside",
  { id: "guide", class: "card rs-guide", "aria-label": "Design your ring" },
  sheetToggle,
  tabs,
  panes,
  el("div", { class: "rs-foot" }, back, next),
  el(
    "div",
    { class: "rs-extra" },
    more,
    el(
      "a",
      {
        class: "rs-credit",
        href: "https://github.com/shaarmander/mobicats-jewels",
        target: "_blank",
        rel: "noopener",
        text: "Built on Mobicat’s Jewels · MIT",
      },
    ),
  ),
);

$("design").after(guide);
const paneById = {};
steps.forEach((s, i) => {
  const tab = el(
    "li",
    {},
    el(
      "button",
      { type: "button", role: "tab", "data-step": s.id, "aria-selected": "false" },
      el("span", { class: "rs-num", text: String(i + 1) }),
      el("span", { class: "rs-label", text: s.label }),
      el("small", { class: "rs-value", "data-value": s.id }),
    ),
  );
  tabs.append(tab);
  const pane = el(
    "section",
    { class: "rs-pane", "data-pane": s.id, role: "tabpanel", hidden: "" },
    el("h2", { text: s.title }),
    el("p", { class: "rs-hint", text: s.hint }),
  );
  panes.append(pane);
  paneById[s.id] = pane;
});

// Move the original controls into the steps.
const move = (id, pane) => {
  const node = typeof id === "string" ? $(id) || document.querySelector(id) : id;
  if (node) paneById[pane].append(node);
  return node;
};

// 1. Style + thickness
move("settings", "style");
const profile = document.querySelector(".profile-row");
if (profile) {
  profile.querySelector(".caption").textContent = tr("Band thickness", "سماكة الحلقة");
  move(profile, "style");
}

// 2. Stone
const target = $("stone-target");
if (target) {
  target.querySelector('[data-target="center"]').textContent = tr("Main stone", "الحجر الرئيسي");
  target.querySelector('[data-target="accent"]').textContent = tr("Side stones", "الأحجار الجانبية");
  target.classList.add("rs-target");
  move(target, "stone");
}
move("quick-gems", "stone");
move(".library .search", "stone");
$("gem-search").placeholder = tr("Search gemstones, e.g. sapphire", "ابحث عن حجر، مثل sapphire");
move("gem-list", "stone");
move("gem-count", "stone");

// 3. Cut + carat
move("cut-grid", "cut");
const caratLabel = document.querySelector('label[for="carat"]');
const sizeBox = el("div", { class: "rs-size" });
if (caratLabel) {
  caratLabel.firstChild.textContent = tr("Main stone size ", "حجم الحجر الرئيسي ");
  sizeBox.append(caratLabel, $("carat"));
}
sizeBox.append(el("p", { class: "rs-hint rs-small", text: tr("Carat is weight. 1 ct is about the size of a 6.5 mm round diamond.", "القيراط وزن. القيراط الواحد يقارب ألماسة مستديرة قطرها 6.5 ملم.") }));
paneById.cut.querySelector(".rs-hint").after(sizeBox);

// 4. Metal
move("metals", "metal");
move("metal-name", "metal");

// 5. Done: summary and actions
const summaryName = el("p", { class: "rs-name" });
const summaryList = el("dl", { class: "rs-summary" });
const actTry = el("button", { type: "button", class: "rs-primary", text: tr("Try it on with your camera", "جرّبه على يدك بالكاميرا") });
const actShare = el("button", { type: "button", text: tr("Copy link to this ring", "انسخ رابط هذا الخاتم") });
const actSave = el("button", { type: "button", text: tr("Save a picture", "احفظ صورة") });
const actStatus = el("small", { class: "rs-status", role: "status" });
paneById.done.append(summaryName, summaryList, el("div", { class: "rs-actions" }, actTry, actShare, actSave), actStatus);
actTry.onclick = () => $("try-on").click();
actShare.onclick = () => {
  $("share-toggle").click();
  actStatus.textContent = tr("Link copied. Paste it anywhere to share this exact ring.", "تم نسخ الرابط. الصقه في أي مكان لمشاركة هذا الخاتم.");
};
actSave.onclick = () => {
  $("save-image").click();
  actStatus.textContent = tr("Preparing your picture…", "جارٍ تجهيز الصورة…");
};
new MutationObserver(() => {
  const t = $("save-feedback").textContent;
  if (t) actStatus.textContent = t === "Image ready." ? tr("Picture saved to your downloads.", "حُفظت الصورة في التنزيلات.") : t;
}).observe($("save-feedback"), { childList: true, characterData: true, subtree: true });

// "More options": expert tools
const proBox = el("div", { class: "rs-pro" });
const bandBtn = el("button", { type: "button", text: tr("Shape the band", "شكّل الحلقة") });
const lightBtn = el("button", { type: "button", text: tr("Lighting", "الإضاءة") });
const lensBtn = el("button", { type: "button", text: tr("Camera & sparkle", "الكاميرا والبريق") });
bandBtn.onclick = () => $("band-open").click();
lightBtn.onclick = () => $("light-toggle").click();
lensBtn.onclick = () => $("lens-toggle").click();
proBox.append(el("span", { class: "caption", text: tr("More options", "خيارات أكثر") }), el("div", { class: "rs-pro-btns" }, bandBtn, lightBtn, lensBtn));
guide.querySelector(".rs-extra").before(proBox);
more.onclick = () => {
  const on = !body.classList.contains("rs-pro-on");
  body.classList.toggle("rs-pro-on", on);
  more.setAttribute("aria-pressed", String(on));
  more.textContent = on ? tr("Fewer options", "خيارات أقل") : tr("More options", "خيارات أكثر");
};

body.classList.add("rs-guided");
if (lang === "ar") {
  guide.dir = "rtl";
  guide.lang = "ar";
}

// ---------- Step navigation ----------
let current = 0;
function go(i) {
  current = Math.max(0, Math.min(steps.length - 1, i));
  const id = steps[current].id;
  for (const b of tabs.querySelectorAll("[data-step]")) {
    const on = b.dataset.step === id;
    b.setAttribute("aria-selected", String(on));
    b.closest("li").classList.toggle("rs-past", steps.findIndex((s) => s.id === b.dataset.step) < current);
  }
  for (const p of panes.children) p.hidden = p.dataset.pane !== id;
  back.disabled = current === 0;
  next.textContent = current === steps.length - 2 ? tr("Finish", "إنهاء") : current === steps.length - 1 ? tr("Start again", "ابدأ من جديد") : tr("Next", "التالي");
  if (id === "stone") {
    try {
      $("gem-search").dispatchEvent(new Event("input"));
    } catch {}
  }
  panes.scrollTop = 0;
  openSheet(true);
}
tabs.addEventListener("click", (e) => {
  const b = e.target.closest("[data-step]");
  if (b) go(steps.findIndex((s) => s.id === b.dataset.step));
});
back.onclick = () => go(current - 1);
next.onclick = () => go(current === steps.length - 1 ? 0 : current + 1);

// Mobile bottom sheet open/closed
function openSheet(open) {
  guide.classList.toggle("rs-collapsed", !open);
  sheetToggle.setAttribute("aria-expanded", String(open));
}
sheetToggle.onclick = () => openSheet(guide.classList.contains("rs-collapsed"));

// ---------- Tapping the ring: jump to the matching step ----------
const redirect = { styles: "style", cuts: "cut", library: "stone", "setting-picker": "metal" };
for (const [panelId, step] of Object.entries(redirect)) {
  const p = $(panelId);
  new MutationObserver(() => {
    if (p.hidden) return;
    go(steps.findIndex((s) => s.id === step));
    p.querySelector("[data-close]")?.click();
  }).observe(p, { attributes: true, attributeFilter: ["hidden"] });
}
// The band editor is an expert tool: in simple mode, tapping the band picks the metal.
const bandPanel = $("band-panel");
new MutationObserver(() => {
  if (bandPanel.hidden || body.classList.contains("rs-pro-on")) return;
  bandPanel.querySelector("[data-close]")?.click();
  go(steps.findIndex((s) => s.id === "metal"));
}).observe(bandPanel, { attributes: true, attributeFilter: ["hidden"] });

// ---------- Live values under each step ----------
function refresh() {
  // Keep the gem list's selected state in step with the ring.
  if (!paneById.stone.hidden) {
    try {
      $("gem-search").dispatchEvent(new Event("input"));
    } catch {}
  }
  const v = (id) => ($(id)?.textContent || $(id)?.value || "").trim();
  const centerGem = (v("design-detail").split(" · ")[0] || v("stone-name")).trim();
  const values = {
    style: v("style-name"),
    stone: centerGem,
    cut: v("cut-name") + " · " + ($("carat-v")?.value || ""),
    metal: v("metal-name"),
    done: "",
  };
  for (const [k, val] of Object.entries(values)) {
    const n = tabs.querySelector(`[data-value="${k}"]`);
    if (n) n.textContent = val;
  }
  summaryName.textContent = v("design-title");
  summaryList.replaceChildren(
    ...[
      [tr("Style", "التصميم"), values.style],
      [tr("Stone", "الحجر"), centerGem],
      [tr("Shape", "الشكل"), v("cut-name")],
      [tr("Size", "الحجم"), $("carat-v")?.value || ""],
      [tr("Metal", "المعدن"), values.metal],
    ].flatMap(([a, b]) => [el("dt", { text: a }), el("dd", { text: b })]),
  );
}
const watch = new MutationObserver(refresh);
for (const id of ["design-title", "design-detail", "style-name", "stone-name", "cut-name", "carat-v", "metal-name"])
  if ($(id)) watch.observe($(id), { childList: true, characterData: true, subtree: true });
$("carat").addEventListener("input", refresh);

go(0);
openSheet(true);
