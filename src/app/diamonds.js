import { shell, el, sheet, paragraphs, chips, footer, credits, BASE } from "./shell.js";
import f from "../data/diamond-facts.json";
import labs from "../data/labs.json";

shell("diamond");
const app = document.getElementById("app");

const panes = {};
const tabDefs = [
  ["size", "Size by carat"],
  ["report", "Check a report"],
  ["terms", "Diamond A–Z"],
  ["lab", "Lab-grown"],
];
const tabs = el("div", { class: "gs-tabs", role: "tablist" });
function show(id) {
  for (const b of tabs.children) b.setAttribute("aria-selected", String(b.dataset.id === id));
  for (const [k, p] of Object.entries(panes)) p.hidden = k !== id;
  history.replaceState(null, "", "#" + id);
  if (id === "terms") loadTerms();
}
for (const [id, label] of tabDefs) {
  tabs.append(el("button", { type: "button", role: "tab", "data-id": id, text: label, onclick: () => show(id) }));
  panes[id] = el("section", { role: "tabpanel", hidden: true });
}
app.append(
  el("h2", { class: "gs-title", text: "Diamond guide" }),
  el("p", { class: "gs-lead", text: "Plain answers for buyers: how big a carat looks, how to check a certificate, and what the words mean." }),
  tabs,
  ...Object.values(panes),
  footer("Diamond facts and terms: diamond-mcp (MIT), sourced and dated by its authors. Sizes are typical, not exact. " + credits),
);

// ---------- Size by carat ----------
{
  const shapes = { round: "Round", oval: "Oval", emerald: "Emerald" };
  let shape = "round";
  let ct = 1;
  const out = el("div", { class: "dm-size-out" });
  const draw = el("div", { class: "dm-draw gs-card" });
  const slider = el("input", { type: "range", min: "0.25", max: "5", step: "0.05", value: "1", "aria-label": "Carat weight" });
  const label = el("output", { class: "dm-ct" });
  slider.oninput = () => {
    ct = +slider.value;
    update();
  };
  function update() {
    const a = f.faceup.anchors[shape];
    const k = Math.cbrt(ct);
    const L = a.length * k, W = a.width * k;
    label.textContent = ct.toFixed(2) + " ct";
    out.replaceChildren(
      el("p", { class: "dm-mm" }, el("strong", { text: shape === "round" ? `${L.toFixed(1)} mm across` : `${L.toFixed(1)} × ${W.toFixed(1)} mm` })),
      el("p", { class: "gs-small gs-muted", text: `About ${(L / 10).toFixed(2)} cm long. Twice the carats is only about 26% bigger across, because the extra weight goes into depth too.` }),
    );
    // Drawn to scale: 1 mm = 12 px, next to a 1 ct round for comparison.
    const s = 12, ref = f.faceup.anchors.round.length;
    const svgW = 300, svgH = 200, cy = 100;
    const shapeSvg = (cx, l, w, sh) =>
      sh === "round"
        ? `<circle cx="${cx}" cy="${cy}" r="${(l * s) / 2}"/>`
        : sh === "oval"
          ? `<ellipse cx="${cx}" cy="${cy}" rx="${(w * s) / 2}" ry="${(l * s) / 2}"/>`
          : `<path d="M${cx - (w * s) / 2 + 6},${cy - (l * s) / 2} h${w * s - 12} l6,6 v${l * s - 12} l-6,6 h-${w * s - 12} l-6,-6 v-${l * s - 12} z"/>`;
    draw.innerHTML = `<svg viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="${shapes[shape]} ${ct.toFixed(2)} carat drawn next to a 1 carat round">
      <g fill="#dfe8ef" stroke="#3b6e8f" stroke-width="1.5">${shapeSvg(195, L, W, shape)}</g>
      <g fill="none" stroke="#9aa39a" stroke-dasharray="3 3">${shapeSvg(60, ref, ref, "round")}</g>
      <text x="60" y="${svgH - 10}" text-anchor="middle" font-size="11" fill="#6c7064">1 ct round</text>
      <text x="195" y="${svgH - 10}" text-anchor="middle" font-size="11" fill="#23271f">${ct.toFixed(2)} ct ${shapes[shape].toLowerCase()}</text></svg>`;
  }
  panes.size.append(
    chips(Object.entries(shapes), (s) => {
      shape = s;
      update();
    }),
    el("div", { class: "gs-card gs-pad dm-size" }, el("div", { class: "dm-row" }, el("span", { text: "Carat weight" }), label), slider, out),
    draw,
    el("p", { class: "gs-small gs-muted", text: f.faceup.note }),
    el("a", { class: "gs-btn ghost", href: BASE + "ring.html", text: "See it on a ring in 3D →" }),
  );
  update();
}

// ---------- Check a report ----------
{
  const v = f.verify;
  const card = (name, full, url, note) =>
    el(
      "div",
      { class: "gs-card gs-pad dm-lab" },
      el("h3", { text: name }),
      el("p", { class: "gs-small gs-muted", text: full }),
      el("a", { class: "gs-btn", href: url, target: "_blank", rel: "noopener", text: note }),
    );
  const verifyLabs = [
    card(
      "HRD Antwerp",
      "Enter the report number under “Find diamond grading report”. HRD keeps reports online for ten years; for older ones, contact the lab.",
      "https://my.hrdantwerp.com/",
      "Check a report on HRD ↗",
    ),
    ...Object.entries(v.labs).map(([k, l]) => card(k, l.full_name, l.verify_url, "Check a report on " + k + " ↗")),
  ];
  const others = labs
    .filter((l) => !v.labs[l.name] && l.website)
    .map((l) => el("li", {}, el("a", { href: l.website, target: "_blank", rel: "noopener", text: `${l.name}` }), el("span", { class: "gs-muted", text: " · " + l.full_name })));
  panes.report.append(
    el("h2", { class: "gs-h", style: "margin-top:4px", text: "Check on the lab’s own website" }),
    el("div", { class: "gs-grid" }, ...verifyLabs),
    el("div", { class: "gs-card gs-pad", style: "margin-top:16px" }, el("h3", { style: "margin-top:0", text: "Three checks before you trust a certificate" }), el("ol", { class: "dm-steps" }, ...v.checklist.map((c) => el("li", { text: c })))),
    el("h2", { class: "gs-h", text: "Other gem labs" }),
    el("p", { class: "gs-small gs-muted", text: "Use each lab’s own site to look up its reports." }),
    el("ul", { class: "dm-list" }, ...others),
    el("p", { class: "gs-small gs-muted", text: v.never_claim }),
  );
}

// ---------- Lab-grown ----------
{
  const lg = f.labGrown;
  panes.lab.append(
    el("p", { class: "gs-lead", text: "Who grades lab-grown diamonds, and how. This changes often, so each lab’s own site is the final word." }),
    ...lg.items.map((i) =>
      el(
        "div",
        { class: "gs-card gs-pad", style: "margin-bottom:10px" },
        el("h3", { style: "margin:0 0 6px", text: i.organization }),
        el("p", { style: "margin:0 0 8px;line-height:1.5", text: i.claim }),
        el(
          "p",
          { class: "gs-small gs-muted", style: "margin:0" },
          "Source: ",
          i.source_url ? el("a", { href: i.source_url, target: "_blank", rel: "noopener", text: i.source }) : i.source,
          i.source_date ? ` · ${i.source_date}` : "",
        ),
      ),
    ),
    el("p", { class: "gs-small gs-muted", text: `Last checked by the data’s authors: ${lg.as_of}. ${lg.note}` }),
  );
}

// ---------- Diamond A–Z (loaded on demand) ----------
let termsLoaded = false;
async function loadTerms() {
  if (termsLoaded) return;
  termsLoaded = true;
  const terms = (await import("../data/diamond-terms.json")).default;
  const cats = ["All", ...new Set(terms.map((t) => t.category))];
  let q = "", cat = "All";
  const list = el("div", { class: "gs-grid" });
  const count = el("p", { class: "gs-count", role: "status" });
  const render = () => {
    const items = terms.filter(
      (t) => (cat === "All" || t.category === cat) && (!q || (t.term + " " + t.definition).toLowerCase().includes(q)),
    );
    count.textContent = `${items.length} terms`;
    list.replaceChildren(
      ...items.map((t) =>
        el(
          "button",
          { class: "gs-card gs-item", type: "button", onclick: () => openTerm(t, terms) },
          el("span", {}, el("h3", { text: t.term }), el("p", { text: t.definition.length > 120 ? t.definition.slice(0, 117) + "…" : t.definition })),
        ),
      ),
    );
  };
  panes.terms.append(
    el(
      "div",
      { class: "gs-search" },
      el("span", { "aria-hidden": "true", text: "⌕" }),
      el("input", {
        type: "search",
        placeholder: "Search, e.g. fluorescence, VS1, halo",
        "aria-label": "Search diamond terms",
        oninput: (e) => {
          q = e.target.value.trim().toLowerCase();
          render();
        },
      }),
    ),
    chips(cats.map((c) => [c, c]), (c) => {
      cat = c;
      render();
    }),
    count,
    list,
  );
  render();
}
function openTerm(t, terms) {
  const related = t.related
    .map((r) => terms.find((x) => x.term.toLowerCase() === r.toLowerCase()))
    .filter(Boolean);
  const close = sheet(
    t.term,
    el("p", { class: "gs-small gs-muted", style: "margin:0 0 10px", text: t.category }),
    el("p", { style: "font-weight:600;line-height:1.5;margin:0 0 12px", text: t.definition }),
    paragraphs(t.body),
    related.length
      ? el(
          "div",
          { class: "gs-chips" },
          ...related.map((r) =>
            el("button", {
              type: "button",
              text: r.term,
              onclick: () => {
                close();
                openTerm(r, terms);
              },
            }),
          ),
        )
      : null,
    t.sources.length
      ? el(
          "details",
          { class: "gs-more" },
          el("summary", { text: "Sources" }),
          el(
            "ul",
            { class: "gs-small" },
            ...t.sources.map((s) =>
              el("li", {}, s.claim ? s.claim + " — " : "", s.url ? el("a", { href: s.url, target: "_blank", rel: "noopener", text: s.source }) : s.source, s.date ? ` (${s.date})` : ""),
            ),
          ),
        )
      : null,
  );
}

const start = location.hash.slice(1);
show(panes[start] ? start : "size");
