import { shell, el, sheet, facts, paragraphs, chips, footer, credits, BASE } from "./shell.js";
import gems from "../data/gems.json";

shell("gems");
const app = document.getElementById("app");

const wearText = {
  great: ["Great for everyday wear", "Very hard. Fine for rings worn every day."],
  good: ["Good for everyday wear", "Hard enough for daily wear with normal care."],
  care: ["Wear with some care", "Can scratch or chip. Better in earrings and pendants, or protective settings."],
  delicate: ["Delicate", "Soft or easily damaged. Best for occasional wear, earrings or pendants."],
};
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const plainTreat = (t) =>
  ({ "heat-treatment": "heating", "oil-filling": "oil or resin filling", "irradiation": "irradiation", "dyeing": "dyeing" }[t] ?? t.replace(/-/g, " "));

let query = "";
let filter = "all";
const filters = [
  ["all", "All"],
  ["daily", "Everyday wear"],
  ["birth", "Birthstones"],
  ["untreated", "Usually untreated"],
  ["red", "Red & pink"],
  ["blue", "Blue"],
  ["green", "Green"],
  ["yellow", "Yellow & orange"],
  ["purple", "Purple"],
  ["clear", "White & clear"],
];
const colorWords = {
  red: /red|pink|rose|crimson|cherry|pigeon|magenta/i,
  blue: /blue|cornflower|royal|teal|navy|violet-blue|cyan/i,
  green: /green|mint|olive|emerald|lime/i,
  yellow: /yellow|orange|gold|honey|amber|champagne|peach|brown/i,
  purple: /purple|violet|lilac|lavender|plum/i,
  clear: /colou?rless|white|clear|silver|transparent/i,
};

const search = el(
  "div",
  { class: "gs-search" },
  el("span", { "aria-hidden": "true", text: "⌕" }),
  el("input", {
    type: "search",
    placeholder: "Search a gem, colour or country",
    "aria-label": "Search gemstones",
    oninput: (e) => {
      query = e.target.value.trim().toLowerCase();
      render();
    },
  }),
);
const grid = el("div", { class: "gs-grid" });
const count = el("p", { class: "gs-count", role: "status" });

app.append(
  el("h2", { class: "gs-title", text: "Gemstones" }),
  el("p", { class: "gs-lead", text: "Tap any stone to see how tough it is, its colours, common treatments and where it comes from." }),
  search,
  chips(filters, (f) => {
    filter = f;
    render();
  }),
  count,
  grid,
  footer("Gem facts: GemAtlas and Jewelry Hallmark Reference (MIT). " + credits),
);

function matches(g) {
  if (query) {
    const hay = [g.name, g.family, ...g.colors, ...g.origin].join(" ").toLowerCase();
    if (!hay.includes(query)) return false;
  }
  if (filter === "daily") return g.wear === "great" || g.wear === "good";
  if (filter === "birth") return g.birthMonths.length > 0;
  if (filter === "untreated") return !g.treatments.length;
  if (colorWords[filter]) return colorWords[filter].test(g.colors.join(" ") + " " + g.name);
  return true;
}

function render() {
  const list = gems.filter(matches);
  grid.replaceChildren(
    ...list.map((g) =>
      el(
        "button",
        { class: "gs-card gs-item", type: "button", onclick: () => open(g) },
        el("span", { class: "gs-gem", style: `--stone:${g.color}` }),
        el(
          "span",
          {},
          el("h3", { text: g.name }),
          el("p", { text: g.colors.slice(0, 3).join(" · ") }),
          el("span", { class: `gs-tag wear-${g.wear}`, text: wearText[g.wear][0] }),
        ),
      ),
    ),
  );
  count.textContent = list.length ? `${list.length} of ${gems.length} gemstones` : "No gemstones match. Try another word.";
}

function open(g) {
  const ring = el("a", { class: "gs-btn", href: BASE + "ring.html", text: "Design a ring" });
  sheet(
    g.name,
    el(
      "div",
      { style: "display:flex;gap:14px;align-items:center;margin:6px 0 4px" },
      el("span", { class: "gs-gem", style: `--stone:${g.color};width:56px;height:56px` }),
      el(
        "div",
        {},
        el("span", { class: `gs-tag wear-${g.wear}`, style: "margin:0", text: wearText[g.wear][0] }),
        el("p", { class: "gs-small gs-muted", style: "margin:6px 0 0", text: wearText[g.wear][1] }),
      ),
    ),
    paragraphs(g.story),
    facts([
      ["Colours", g.colors],
      ["Hardness", g.hardness != null ? `${g.hardness} out of 10${g.hardnessNote ? " · " + g.hardnessNote : ""}` : null],
      ["Treatments", g.treatments.length ? g.treatments.map(plainTreat).join(", ") + (g.disclose ? " (should be disclosed)" : "") : "Usually none"],
      ["Comes from", g.origin],
      ["Birthstone", g.birthMonths.map((m) => months[m - 1])],
      ["Often imitated by", g.simulants],
    ]),
    g.treatmentNote ? el("p", { class: "gs-small gs-muted", text: g.treatmentNote }) : null,
    el(
      "details",
      { class: "gs-more" },
      el("summary", { text: "Technical details" }),
      facts([
        ["Mineral family", g.family],
        ["Chemical formula", g.formula],
        ["Crystal system", g.crystal],
        ["Specific gravity", g.sg],
        ["Refractive index", g.ri],
        ["Pleochroism", g.pleochroism],
        ["Cause of colour", g.colorCause],
      ]),
    ),
    el("div", { style: "margin-top:16px" }, ring),
  );
}

render();
