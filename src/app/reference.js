import { shell, el, sheet, facts, footer, credits, tr } from "./shell.js";
import { gemName, month as monthName } from "./i18n.js";
import hallmarks from "../data/hallmarks.json";
import karats from "../data/karats.json";
import labs from "../data/labs.json";
import birth from "../data/birthstones.json";
import gems from "../data/gems.json";

shell("learn");
const app = document.getElementById("app");

const panes = {};
const tabDefs = [
  ["marks", tr("What’s this stamp?", "ماذا تعني الدمغة؟")],
  ["gold", tr("Gold karats", "عيارات الذهب")],
  ["birth", tr("Birthstones", "أحجار الميلاد")],
  ["labs", tr("Gem labs", "مختبرات الأحجار")],
];
const tabs = el("div", { class: "gs-tabs", role: "tablist" });
function show(id) {
  for (const b of tabs.children) b.setAttribute("aria-selected", String(b.dataset.id === id));
  for (const [k, p] of Object.entries(panes)) p.hidden = k !== id;
  history.replaceState(null, "", "#" + id);
}
for (const [id, label] of tabDefs) {
  tabs.append(el("button", { type: "button", role: "tab", "data-id": id, text: label, onclick: () => show(id) }));
  panes[id] = el("section", { role: "tabpanel", hidden: true });
}
app.append(
  el("h2", { class: "gs-title", text: tr("Quick reference", "مرجع سريع") }),
  el("p", { class: "gs-lead", text: tr("Look up the marks inside jewellery, gold purity, birthstones and the main gem labs.", "اعرف معنى الدمغات داخل المجوهرات، ونقاء الذهب، وأحجار الميلاد، وأهم مختبرات الأحجار.") }),
  tabs,
  ...Object.values(panes),
  footer(tr("Hallmark, karat, lab and birthstone data: Jewelry Hallmark Reference (MIT), with sources listed in that project. ", "بيانات الدمغات والعيارات والمختبرات وأحجار الميلاد: Jewelry Hallmark Reference (MIT) مع مصادرها في ذلك المشروع. ") + credits()),
);

const pct = (p) => (p * 100).toFixed(p >= 0.99 ? 1 : 1).replace(/\.0$/, "") + "%";
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

// ---------- Stamps ----------
{
  let q = "";
  const list = el("div", { class: "gs-grid" });
  const count = el("p", { class: "gs-count", role: "status" });
  const render = () => {
    const items = hallmarks.filter((h) => !q || [h.stamp, ...(h.aliases || []), h.metal].join(" ").toLowerCase().includes(q));
    count.textContent = q ? tr(`${items.length} matching marks`, `${items.length} نتيجة`) : tr(`${items.length} marks. Type what’s stamped inside the piece.`, `${items.length} دمغة. اكتب ما هو مدموغ داخل القطعة.`);
    list.replaceChildren(
      ...items.slice(0, 60).map((h) =>
        el(
          "button",
          { class: "gs-card gs-item", type: "button", onclick: () => openMark(h) },
          el("span", { class: "rf-stamp", text: h.stamp }),
          el(
            "span",
            {},
            el("h3", { text: [cap(h.metal), h.purity != null ? pct(h.purity) + " pure" : null].filter(Boolean).join(" · ") }),
            el("p", { text: (h.notes || "").split(". ")[0].replace(/\.$/, "") + "." }),
          ),
        ),
      ),
    );
  };
  panes.marks.append(
    el(
      "div",
      { class: "gs-search" },
      el("span", { "aria-hidden": "true", text: "⌕" }),
      el("input", {
        type: "search",
        placeholder: tr("e.g. 750, 925, 18K, PT950, GF", "مثل 750 أو 925 أو 18K"),
        "aria-label": "Search hallmarks",
        oninput: (e) => {
          q = e.target.value.trim().toLowerCase();
          render();
        },
      }),
    ),
    count,
    list,
  );
  render();
}
function openMark(h) {
  sheet(
    h.stamp,
    facts([
      ["Metal", cap(h.metal)],
      ["Purity", h.purity != null ? pct(h.purity) : null],
      ["Karat", h.karat],
      ["Also written as", h.aliases],
      ["Where it’s used", h.region],
      ["Mixed with", h.alloy_components],
    ]),
    el("p", { style: "line-height:1.55", text: h.notes }),
    h.sources?.length ? el("p", { class: "gs-small gs-muted", text: "Sources: " + h.sources.join("; ") }) : null,
  );
}

// ---------- Gold karats ----------
panes.gold.append(
  el("p", { class: "gs-lead", text: tr("Karat tells you how much of the metal is pure gold. 24K is pure; 18K is 75%; 14K is about 58%.", "العيار يبيّن نسبة الذهب الخالص في المعدن. عيار 24 خالص، وعيار 18 يعني 75%، وعيار 14 نحو 58%.") }),
  el(
    "div",
    { class: "gs-card", style: "overflow:auto" },
    el(
      "table",
      { class: "gs-table" },
      el("thead", {}, el("tr", {}, el("th", { text: tr("Gold", "الذهب") }), el("th", { text: tr("Pure gold", "الذهب الخالص") }), el("th", { text: tr("Stamp", "الدمغة") }), el("th", { text: tr("Good to know", "معلومة مفيدة") }))),
      el(
        "tbody",
        {},
        ...karats.map((k) =>
          el(
            "tr",
            {},
            el("td", {}, el("strong", { text: k.name })),
            el("td", { text: (k.fineness / 10).toFixed(1).replace(/\.0$/, "") + "%" }),
            el("td", { text: String(k.fineness) }),
            el("td", { class: "gs-muted", text: k.notes }),
          ),
        ),
      ),
    ),
  ),
);

// ---------- Birthstones ----------
{
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const now = new Date().getMonth() + 1;
  const colorOf = (name) => gems.find((g) => g.name.toLowerCase() === name.toLowerCase())?.color ?? "#9aa39a";
  panes.birth.append(
    el("p", { class: "gs-lead", text: tr("Modern birthstones by month. Some months have more than one.", "أحجار الميلاد الحديثة حسب الشهر. لبعض الأشهر أكثر من حجر.") }),
    el(
      "div",
      { class: "gs-grid" },
      ...months.map((m, i) =>
        el(
          "div",
          { class: "gs-card gs-item" + (i + 1 === now ? " rf-now" : "") },
          el("span", { class: "gs-gem", style: `--stone:${colorOf((birth[i + 1] || [""])[0])}` }),
          el("span", {}, el("h3", { text: monthName(i) + (i + 1 === now ? tr(" · this month", " · هذا الشهر") : "") }), el("p", { text: (birth[i + 1] || []).join(", ") })),
        ),
      ),
    ),
  );
}

// ---------- Gem labs ----------
panes.labs.append(
  el("p", { class: "gs-lead", text: tr("The main independent labs that grade diamonds and coloured stones.", "أهم المختبرات المستقلة التي تصنّف الألماس والأحجار الملوّنة.") }),
  el(
    "div",
    { class: "gs-grid" },
    ...labs.map((l) =>
      el(
        "div",
        { class: "gs-card gs-pad" },
        el("h3", { style: "margin:0 0 2px", text: l.name }),
        el("p", { class: "gs-small gs-muted", style: "margin:0 0 8px", text: [l.full_name, l.headquarters, l.founded ? "since " + l.founded : null].filter(Boolean).join(" · ") }),
        el("p", { style: "margin:0 0 10px;font-size:13.5px;line-height:1.45", text: l.notable_for }),
        l.website ? el("a", { href: l.website, target: "_blank", rel: "noopener", text: tr("Website ↗", "الموقع ↗") }) : null,
      ),
    ),
  ),
);

const start = location.hash.slice(1);
show(panes[start] ? start : "marks");
