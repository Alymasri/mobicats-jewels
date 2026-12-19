import { shell, el, sheet, footer, credits, BASE, tr, lang, pageBanner } from "./shell.js";
import * as C from "./dealer-calc.js";
import gems from "../data/gems.json";
import facts from "../data/diamond-facts.json";
import "./dealer.css";

shell("dealer");
const app = document.getElementById("app");

// ---------- helpers ----------
const fmt = (n, d = 2) => (Number.isFinite(n) ? n.toLocaleString(lang === "ar" ? "ar-AE-u-nu-latn" : "en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "–");
const money = (n, cur) => (Number.isFinite(n) ? `${cur === "AED" ? "AED " : "$"}${fmt(n)}` : "–");
const num = (v) => {
  const x = parseFloat(String(v).replace(/,/g, ""));
  return Number.isFinite(x) ? x : NaN;
};
function field(label, attrs = {}, hint) {
  const input = el("input", { inputmode: "decimal", autocomplete: "off", ...attrs });
  const wrap = el("label", { class: "dl-field" }, el("span", { text: label }), input, hint ? el("small", { text: hint }) : null);
  return [wrap, input];
}
function select(label, options, value) {
  const s = el("select", {}, ...options.map(([v, t]) => el("option", { value: v, text: t, selected: v === value ? true : null })));
  return [el("label", { class: "dl-field" }, el("span", { text: label }), s), s];
}
const out = (rows) =>
  el("dl", { class: "dl-out" }, ...rows.filter(Boolean).flatMap(([k, v, big]) => [el("dt", { text: k }), el("dd", { class: big ? "big" : null }, el("bdi", { dir: "ltr", text: v }))]));
const store = {
  get(k, d) {
    try {
      return JSON.parse(localStorage.getItem("gs-dealer-" + k)) ?? d;
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem("gs-dealer-" + k, JSON.stringify(v));
    } catch {}
  },
};
const vatModes = [
  ["retail", tr("Retail sale in the UAE: VAT 5%", "بيع بالتجزئة في الإمارات: ضريبة 5%")],
  ["rcm", tr("To a VAT-registered dealer: reverse charge, no VAT", "لتاجر مسجّل ضريبياً: احتساب عكسي، بدون ضريبة")],
  ["none", tr("No VAT (export or outside the UAE)", "بدون ضريبة (تصدير أو خارج الإمارات)")],
];
const vatPct = (m) => (m === "retail" ? 5 : 0);
const vatNote = tr(
  "UAE: since 25 February 2025, Cabinet Decision No. 127 of 2024 applies the reverse charge to diamonds, gold and other precious stones and metals traded between VAT-registered businesses. Retail sales carry 5% VAT. Check your case with your tax adviser.",
  "الإمارات: منذ 25 فبراير 2025 يطبّق قرار مجلس الوزراء رقم 127 لسنة 2024 آلية الاحتساب العكسي على الألماس والذهب والأحجار والمعادن الثمينة الأخرى بين الأعمال المسجّلة ضريبياً، وتخضع مبيعات التجزئة لضريبة 5%. راجع حالتك مع مستشارك الضريبي.",
);

// ---------- page ----------
const sections = [
  ["price", tr("Price", "السعر")],
  ["weight", tr("Weight from mm", "الوزن من القياس")],
  ["melee", tr("Melee & parcels", "الميلي والطرود")],
  ["stones", tr("My stones", "أحجاري")],
  ["quote", tr("Quote", "عرض سعر")],
  ["convert", tr("Convert", "تحويل")],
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
  tabs.append(el("button", { type: "button", role: "tab", "data-id": id, text: label, onclick: () => show(id) }));
  panes[id] = el("section", { role: "tabpanel", hidden: true });
}
app.append(
  pageBanner("dealer", tr("A diamond parcel paper, loupe, tweezers and carat scale on a desk", "ورقة طرد ألماس وعدسة وملقط وميزان قيراط على مكتب"), "50% 55%"),
  el("h2", { class: "gs-title", text: tr("Dealer tools", "أدوات التاجر") }),
  el("p", { class: "gs-lead", text: tr("Quick calculators for the trade: prices in USD and AED with VAT, weight from measurements, melee parcels, your stone list and client quotes. Everything stays on this device.", "حاسبات سريعة للتجارة: الأسعار بالدولار والدرهم مع الضريبة، والوزن من القياسات، وطرود الميلي، وقائمة أحجارك، وعروض أسعار للعملاء. كل شيء يبقى على هذا الجهاز.") }),
  tabs,
  ...Object.values(panes),
  footer(
    tr("Weight estimates use the standard trade formulas (diameter² × depth × factor, factors by shape and length-to-width ratio). They are estimates, typically within a few percent; only a scale gives the true weight. AED at the Central Bank of the UAE peg of 3.6725 per USD. ", "تقديرات الوزن تعتمد على المعادلات التجارية المعتادة (القطر² × العمق × معامل حسب الشكل ونسبة الطول إلى العرض). وهي تقديرية بفارق بضعة بالمئة عادةً، والميزان وحده يعطي الوزن الحقيقي. الدرهم بسعر الربط لدى مصرف الإمارات المركزي: 3.6725 لكل دولار. ") + credits(),
  ),
);

const builders = {
  // ---------- Price calculator ----------
  price() {
    const p = panes.price;
    const [fCt, ct] = field(tr("Carat weight", "الوزن بالقيراط"), { value: "1.01" });
    const [fCur, cur] = select(tr("Currency", "العملة"), [["USD", "USD $"], ["AED", "AED"]], store.get("cur", "USD"));
    const [fMode, mode] = select(tr("How you price it", "طريقة التسعير"), [["ppc", tr("Price per carat", "سعر القيراط")], ["list", tr("List price and discount", "سعر القائمة مع خصم")], ["total", tr("Total price", "السعر الإجمالي")]], "ppc");
    const [fPpc, ppc] = field(tr("Price per carat", "سعر القيراط"), { value: "7000" });
    const [fList, list] = field(tr("List price per carat", "سعر القائمة للقيراط"), { value: "10000" });
    const [fDisc, disc] = field(tr("Discount % (use minus for below list, e.g. -30)", "الخصم % (بالسالب تحت القائمة، مثل -30)"), { value: "-30", inputmode: "text" });
    const [fTot, tot] = field(tr("Total price", "السعر الإجمالي"), { value: "7070" });
    const [fMark, mark] = field(tr("Your markup %", "هامش ربحك %"), { value: "0" });
    const [fVat, vat] = select(tr("VAT", "الضريبة"), vatModes, "retail");
    const res = el("div", { class: "dl-result gs-card gs-pad" });
    const calc = () => {
      store.set("cur", cur.value);
      const carat = num(ct.value);
      const m = mode.value;
      fPpc.hidden = m !== "ppc";
      fList.hidden = fDisc.hidden = m !== "list";
      fTot.hidden = m !== "total";
      const r = C.price({
        carat,
        perCt: m === "ppc" ? num(ppc.value) : m === "total" ? num(tot.value) / carat : NaN,
        listPerCt: m === "list" ? num(list.value) : 0,
        discountPct: num(disc.value) || 0,
        markupPct: num(mark.value) || 0,
        vatPct: vatPct(vat.value),
      });
      const c = cur.value, other = c === "USD" ? "AED" : "USD", conv = (x) => (c === "USD" ? C.toAED(x) : C.toUSD(x));
      res.replaceChildren(
        out([
          [tr("Net price per carat", "صافي سعر القيراط"), money(r.netPerCt, c)],
          [tr("Cost", "التكلفة"), money(r.cost, c)],
          num(mark.value) ? [tr("Selling price", "سعر البيع"), money(r.sell, c)] : null,
          num(mark.value) ? [tr("Selling price per carat", "سعر بيع القيراط"), money(r.sellPerCt, c)] : null,
          num(mark.value) ? [tr("Profit", "الربح"), money(r.profit, c)] : null,
          [tr("VAT", "الضريبة"), vat.value === "rcm" ? tr("Reverse charge", "احتساب عكسي") : money(r.vat, c)],
          [tr("Total", "الإجمالي"), money(r.total, c), true],
          [tr(`Total in ${other}`, `الإجمالي بـ ${other}`), money(conv(r.total), other)],
        ]),
      );
    };
    for (const i of [ct, cur, mode, ppc, list, disc, tot, mark, vat]) i.addEventListener("input", calc);
    p.append(
      el("div", { class: "dl-grid" }, el("div", { class: "gs-card gs-pad dl-form" }, fCt, fCur, fMode, fPpc, fList, fDisc, fTot, fMark, fVat), res),
      el("p", { class: "gs-small gs-muted dl-note", text: vatNote }),
    );
    calc();
  },

  // ---------- Weight from measurements ----------
  weight() {
    const p = panes.weight;
    const [fShape, shape] = select(tr("Shape", "الشكل"), Object.entries(C.shapes).map(([k, s]) => [k, tr(s)]), "round");
    const gemOpts = [["diamond", tr("Diamond", "ألماس")], ...gems.filter((g) => g.sg && g.id !== "diamond").sort((a, b) => a.name.localeCompare(b.name)).map((g) => [g.id, g.name])];
    const [fGem, gem] = select(tr("Stone", "الحجر"), gemOpts, "diamond");
    const [fL, L] = field(tr("Length / min diameter (mm)", "الطول / أصغر قطر (ملم)"), { value: "6.43" });
    const [fW, W] = field(tr("Width / max diameter (mm)", "العرض / أكبر قطر (ملم)"), { value: "6.46" });
    const [fD, D] = field(tr("Depth (mm)", "العمق (ملم)"), { value: "3.98" });
    const res = el("div", { class: "dl-result gs-card gs-pad" });
    const calc = () => {
      const l = num(L.value), w = num(W.value), d = num(D.value);
      const g = gems.find((x) => x.id === gem.value);
      const sg = g ? parseFloat(String(g.sg).split(/[–-]/)[0]) : 3.52;
      const ct = gem.value === "diamond" ? C.diamondWeight(shape.value, l, w, d) : C.colouredWeight(shape.value, l, w, d, sg);
      const ratio = Math.max(l, w) / Math.min(l, w);
      const depthPct = (d / ((l + w) / 2)) * 100;
      res.replaceChildren(
        out([
          [tr("Estimated weight", "الوزن التقديري"), `${fmt(ct, 2)} ct`, true],
          [tr("Range (±5%)", "المدى (±5%)"), `${fmt(ct * 0.95, 2)} – ${fmt(ct * 1.05, 2)} ct`],
          [tr("Length-to-width", "الطول إلى العرض"), `${fmt(ratio, 2)} : 1`],
          [tr("Depth %", "نسبة العمق"), `${fmt(depthPct, 1)}%`],
          gem.value !== "diamond" ? [tr("Specific gravity used", "الكثافة النوعية المستخدمة"), String(sg)] : null,
        ]),
        el("p", { class: "gs-small gs-muted", text: tr("A thick girdle or bulging pavilion adds weight; a thin, shallow stone weighs less. Use this to check mounted stones or a seller’s claim.", "الحزام السميك أو الجناح المنتفخ يزيد الوزن، والحجر الرفيع الضحل يزن أقل. استخدمه للتحقق من الأحجار المركّبة أو من ادعاء البائع.") }),
      );
    };
    for (const i of [shape, gem, L, W, D]) i.addEventListener("input", calc);
    p.append(el("div", { class: "dl-grid" }, el("div", { class: "gs-card gs-pad dl-form" }, fShape, fGem, fL, fW, fD), res));
    calc();
  },

  // ---------- Melee & parcels ----------
  melee() {
    const p = panes.melee;
    const [fDia, dia] = field(tr("Stone diameter (mm)", "قطر الحجر (ملم)"), { value: "1.3" });
    const [fTot, tot] = field(tr("Parcel weight (ct)", "وزن الطرد (قيراط)"), { value: "5" });
    const [fPpc, ppc] = field(tr("Price per carat (USD)", "سعر القيراط (دولار)"), { value: "600" });
    const [fNeed, need] = field(tr("Stones needed for a design", "عدد الأحجار للتصميم"), { value: "40", inputmode: "numeric" });
    const res = el("div", { class: "dl-result gs-card gs-pad" });
    const calc = () => {
      const each = C.meleeCt(num(dia.value));
      const parcel = num(tot.value), price = num(ppc.value), n = num(need.value);
      res.replaceChildren(
        out([
          [tr("Each stone, about", "كل حجر تقريباً"), `${fmt(each, 4)} ct`],
          [tr("Stones per carat", "أحجار في القيراط"), fmt(1 / each, 0)],
          [tr("Stones in the parcel", "أحجار في الطرد"), `≈ ${fmt(parcel / each, 0)}`, true],
          [tr("Parcel value", "قيمة الطرد"), `$${fmt(parcel * price)} · AED ${fmt(C.toAED(parcel * price))}`],
          [tr(`Weight for ${n || 0} stones`, `وزن ${n || 0} حجراً`), `${fmt(n * each, 3)} ct`],
          [tr(`Cost for ${n || 0} stones`, `تكلفة ${n || 0} حجراً`), `$${fmt(n * each * price)}`],
        ]),
      );
    };
    for (const i of [dia, tot, ppc, need]) i.addEventListener("input", calc);
    // quick reference table of common sizes
    const sizes = [1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.7, 2.0, 2.2, 2.5, 2.7, 3.0, 3.3, 3.5, 4.0];
    const table = el(
      "table",
      { class: "gs-table" },
      el("thead", {}, el("tr", {}, el("th", { text: tr("Diameter", "القطر") }), el("th", { text: tr("ct each", "قيراط لكل حجر") }), el("th", { text: tr("Stones per ct", "أحجار/قيراط") }))),
      el("tbody", {}, ...sizes.map((s) => el("tr", {}, el("td", { text: s.toFixed(1) + " mm" }), el("td", { text: fmt(C.meleeCt(s), 4) }), el("td", { text: fmt(1 / C.meleeCt(s), 0) })))),
    );
    p.append(
      el("div", { class: "dl-grid" }, el("div", { class: "gs-card gs-pad dl-form" }, fDia, fTot, fPpc, fNeed), res),
      el("h2", { class: "gs-h", text: tr("Round melee sizes", "مقاسات الميلي المستدير") }),
      el("div", { class: "gs-card", style: "overflow:auto" }, table),
      el("p", { class: "gs-small gs-muted dl-note", text: tr("Assumes well-cut round brilliants about 61% deep. Real sieve parcels vary; weigh the parcel and count a sample.", "يفترض حجارة مستديرة جيدة القطع بعمق نحو 61%. الطرود الحقيقية تختلف؛ زن الطرد واحسب عيّنة.") }),
    );
    calc();
  },

  // ---------- My stones (stored on this device) ----------
  stones() {
    const p = panes.stones;
    let list = store.get("stones", []);
    const save = () => store.set("stones", list);
    const labUrl = (lab, no) => {
      if (lab === "HRD") return "https://my.hrdantwerp.com/";
      const v = facts.verify.labs[lab];
      return v ? v.verify_url : null;
    };
    const wrap = el("div");
    const summary = el("p", { class: "gs-count" });
    let q = "";
    const render = () => {
      const items = list.filter((s) => !q || JSON.stringify(s).toLowerCase().includes(q));
      const inStock = list.filter((s) => s.status !== "sold");
      summary.textContent = tr(
        `${list.length} stones · ${fmt(inStock.reduce((a, s) => a + (num(s.ct) || 0), 0), 2)} ct in stock · cost $${fmt(inStock.reduce((a, s) => a + (num(s.ct) || 0) * (num(s.cost) || 0), 0), 0)}`,
        `${list.length} حجراً · ${fmt(inStock.reduce((a, s) => a + (num(s.ct) || 0), 0), 2)} قيراط متوفر · التكلفة $${fmt(inStock.reduce((a, s) => a + (num(s.ct) || 0) * (num(s.cost) || 0), 0), 0)}`,
      );
      wrap.replaceChildren(
        ...(items.length
          ? items.map((s) =>
              el(
                "div",
                { class: "gs-card dl-stone" },
                el(
                  "div",
                  { class: "dl-stone-main" },
                  el("strong", { text: `${s.stock || "—"} · ${s.ct || "?"} ct ${s.shape || ""}` }),
                  el("span", { class: "gs-muted", text: [s.colour, s.clarity, s.cut, s.lab && `${s.lab} ${s.report || ""}`].filter(Boolean).join(" · ") }),
                  el("span", { class: "gs-small", text: [s.cost && tr(`cost $${s.cost}/ct`, `التكلفة $${s.cost}/قيراط`), s.ask && tr(`ask $${s.ask}/ct`, `الطلب $${s.ask}/قيراط`)].filter(Boolean).join(" · ") }),
                ),
                el("span", { class: `dl-status dl-${s.status || "stock"}`, text: { stock: tr("In stock", "متوفر"), memo: tr("On memo", "أمانة"), sold: tr("Sold", "مباع") }[s.status || "stock"] }),
                el(
                  "div",
                  { class: "dl-stone-actions" },
                  labUrl(s.lab) ? el("a", { href: labUrl(s.lab), target: "_blank", rel: "noopener", text: tr("Verify ↗", "تحقّق ↗") }) : null,
                  el("button", { type: "button", text: tr("Quote", "عرض سعر"), onclick: () => { store.set("quoteStone", s); built.quote = false; panes.quote.replaceChildren(); show("quote"); } }),
                  el("button", { type: "button", text: tr("Edit", "تعديل"), onclick: () => edit(s) }),
                ),
              ),
            )
          : [el("p", { class: "gs-muted", text: tr("No stones yet. Add your first one.", "لا أحجار بعد. أضف أول حجر.") })]),
      );
    };
    const edit = (s = { status: "stock", lab: "HRD" }) => {
      const isNew = !list.includes(s);
      const f = {};
      const inp = (k, label, attrs = {}) => {
        const [w, i] = field(label, { value: s[k] ?? "", inputmode: "text", ...attrs });
        f[k] = i;
        return w;
      };
      const sel = (k, label, opts) => {
        const [w, i] = select(label, opts, s[k]);
        f[k] = i;
        return w;
      };
      const close = sheet(
        isNew ? tr("Add a stone", "أضف حجراً") : tr("Edit stone", "عدّل الحجر"),
        el(
          "div",
          { class: "dl-edit" },
          inp("stock", tr("Stock number", "رقم المخزون")),
          sel("shape", tr("Shape", "الشكل"), Object.entries(C.shapes).map(([k, v]) => [v.en, tr(v)])),
          inp("ct", tr("Carat", "القيراط"), { inputmode: "decimal" }),
          inp("colour", tr("Colour", "اللون")),
          inp("clarity", tr("Clarity", "النقاء")),
          inp("cut", tr("Cut / polish / symmetry", "القَطع / الصقل / التناظر")),
          sel("lab", tr("Lab", "المختبر"), [["HRD", "HRD Antwerp"], ["GIA", "GIA"], ["IGI", "IGI"], ["GCAL", "GCAL"], ["", tr("None", "بدون")]]),
          inp("report", tr("Report number", "رقم التقرير")),
          inp("cost", tr("Cost per carat (USD)", "تكلفة القيراط (دولار)"), { inputmode: "decimal" }),
          inp("ask", tr("Asking per carat (USD)", "سعر الطلب للقيراط (دولار)"), { inputmode: "decimal" }),
          sel("status", tr("Status", "الحالة"), [["stock", tr("In stock", "متوفر")], ["memo", tr("On memo", "أمانة")], ["sold", tr("Sold", "مباع")]]),
          inp("notes", tr("Notes (supplier, location…)", "ملاحظات (المورّد، المكان…)")),
        ),
        el(
          "div",
          { class: "gm-actions" },
          el("button", {
            class: "gs-btn", type: "button", text: tr("Save", "حفظ"),
            onclick: () => {
              for (const [k, i] of Object.entries(f)) s[k] = i.value.trim();
              if (isNew) list.unshift(s);
              save(); render(); close();
            },
          }),
          !isNew ? el("button", { class: "gs-btn ghost", type: "button", text: tr("Delete", "حذف"), onclick: () => { if (confirm(tr("Delete this stone from the list?", "حذف هذا الحجر من القائمة؟"))) { list = list.filter((x) => x !== s); save(); render(); close(); } } }) : null,
        ),
      );
    };
    const csv = () => {
      const keys = ["stock", "shape", "ct", "colour", "clarity", "cut", "lab", "report", "cost", "ask", "status", "notes"];
      const rows = [keys.join(","), ...list.map((s) => keys.map((k) => `"${String(s[k] ?? "").replace(/"/g, '""')}"`).join(","))];
      const a = el("a", { href: URL.createObjectURL(new Blob(["\ufeff" + rows.join("\n")], { type: "text/csv" })), download: "my-stones.csv" });
      a.click();
    };
    const importCsv = el("input", { type: "file", accept: ".csv,text/csv", hidden: true });
    importCsv.onchange = async () => {
      const text = (await importCsv.files[0].text()).replace(/^\ufeff/, "");
      const lines = text.split(/\r?\n/).filter(Boolean);
      const keys = lines.shift().split(",").map((k) => k.trim());
      const parse = (line) => [...line.matchAll(/("([^"]|"")*"|[^,]*)(,|$)/g)].map((m) => m[1].replace(/^"|"$/g, "").replace(/""/g, '"')).slice(0, keys.length);
      const added = lines.map((l) => Object.fromEntries(parse(l).map((v, i) => [keys[i], v])));
      list = [...added, ...list];
      save(); render();
    };
    p.append(
      el(
        "div",
        { class: "dl-toolbar" },
        el("button", { class: "gs-btn", type: "button", text: tr("+ Add stone", "+ أضف حجراً"), onclick: () => edit() }),
        el("div", { class: "gs-search dl-search" }, el("input", { type: "search", placeholder: tr("Search stock, report, colour…", "ابحث برقم المخزون أو التقرير أو اللون…"), oninput: (e) => { q = e.target.value.trim().toLowerCase(); render(); } })),
        el("button", { class: "gs-btn ghost", type: "button", text: tr("Export CSV", "تصدير CSV"), onclick: csv }),
        el("button", { class: "gs-btn ghost", type: "button", text: tr("Import CSV", "استيراد CSV"), onclick: () => importCsv.click() }),
        importCsv,
      ),
      summary,
      wrap,
      el("p", { class: "gs-small gs-muted dl-note", text: tr("Your list is saved only in this browser on this device. Export a CSV regularly as a backup, or to open it in Excel or Google Sheets.", "تُحفظ قائمتك في هذا المتصفح على هذا الجهاز فقط. صدّر ملف CSV بانتظام كنسخة احتياطية أو لفتحه في Excel أو Google Sheets.") }),
    );
    render();
  },

  // ---------- Client quote ----------
  quote() {
    const p = panes.quote;
    const s = store.get("quoteStone", null) || {};
    store.set("quoteStone", null);
    const biz = store.get("biz", { name: "", contact: "" });
    const f = {};
    const inp = (k, label, v, attrs = {}) => {
      const [w, i] = field(label, { value: v ?? "", inputmode: "text", ...attrs });
      f[k] = i;
      i.addEventListener("input", draw);
      return w;
    };
    const [fVat, vat] = select(tr("VAT", "الضريبة"), vatModes, "retail");
    const [fCur, cur] = select(tr("Currency", "العملة"), [["USD", "USD $"], ["AED", "AED"]], "AED");
    const paper = el("div", { class: "dl-paper" });
    function draw() {
      if (!f.ppc) return;
      store.set("biz", { name: f.biz.value, contact: f.contact.value });
      const ct = num(f.ct.value), ppcUSD = num(f.ppc.value);
      const r = C.price({ carat: ct, perCt: ppcUSD, vatPct: vatPct(vat.value) });
      const c = cur.value, k = c === "AED" ? C.AED_PER_USD : 1;
      const today = new Date().toLocaleDateString(lang === "ar" ? "ar-AE-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
      paper.replaceChildren(...[
        el("div", { class: "dl-paper-head" }, el("div", {}, el("strong", { text: f.biz.value || tr("Your business name", "اسم نشاطك التجاري") }), el("small", { text: f.contact.value })), el("div", { class: "dl-paper-meta" }, el("strong", { text: tr("QUOTATION", "عرض سعر") }), el("small", { text: today }))),
        f.client.value ? el("p", {}, tr("For: ", "إلى: "), el("strong", { text: f.client.value })) : null,
        el("table", { class: "gs-table" },
          el("tbody", {},
            ...[
              [tr("Stone", "الحجر"), [f.shape.value, f.ct.value && f.ct.value + " ct"].filter(Boolean).join(" · ")],
              [tr("Colour / clarity", "اللون / النقاء"), [f.colour.value, f.clarity.value].filter(Boolean).join(" · ")],
              [tr("Cut", "القَطع"), f.cut.value],
              [tr("Lab report", "تقرير المختبر"), [f.lab.value, f.report.value].filter(Boolean).join(" ")],
              [tr("Price per carat", "سعر القيراط"), money(ppcUSD * k, c)],
              [tr("Price", "السعر"), money(r.sell * k, c)],
              [tr("VAT", "الضريبة"), vat.value === "rcm" ? tr("Reverse charge: VAT accounted for by the buyer", "احتساب عكسي: يحتسب المشتري الضريبة") : vat.value === "none" ? tr("Not applicable", "لا تنطبق") : money(r.vat * k, c) + " (5%)"],
            ].filter(([, v]) => v).map(([a, b]) => el("tr", {}, el("th", { text: a }), el("td", {}, el("bdi", { text: b }))))),
          el("tfoot", {}, el("tr", {}, el("th", { text: tr("Total", "الإجمالي") }), el("td", {}, el("strong", {}, el("bdi", { dir: "ltr", text: money(r.total * k, c) })))))),
        c === "AED" ? el("p", { class: "gs-small gs-muted", text: tr("Converted at AED 3.6725 per USD.", "حُوّل بسعر 3.6725 درهم للدولار.") }) : null,
        f.terms.value ? el("p", { class: "gs-small", text: f.terms.value }) : null,
      ].filter(Boolean));
    }
    p.append(
      el("div", { class: "dl-grid" },
        el("div", { class: "gs-card gs-pad dl-form dl-noprint" },
          inp("biz", tr("Your business name", "اسم نشاطك التجاري"), biz.name),
          inp("contact", tr("Your contact line (phone, email)", "بيانات التواصل (هاتف، بريد)"), biz.contact),
          inp("client", tr("Client name", "اسم العميل"), ""),
          inp("shape", tr("Shape", "الشكل"), s.shape || "Round"),
          inp("ct", tr("Carat", "القيراط"), s.ct || "1.01", { inputmode: "decimal" }),
          inp("colour", tr("Colour", "اللون"), s.colour || "G"),
          inp("clarity", tr("Clarity", "النقاء"), s.clarity || "VS1"),
          inp("cut", tr("Cut / polish / symmetry", "القَطع / الصقل / التناظر"), s.cut || "EX / EX / VG"),
          inp("lab", tr("Lab", "المختبر"), s.lab || "HRD"),
          inp("report", tr("Report number", "رقم التقرير"), s.report || ""),
          inp("ppc", tr("Price per carat (USD)", "سعر القيراط (دولار)"), s.ask || "8500", { inputmode: "decimal" }),
          fCur,
          fVat,
          inp("terms", tr("Terms (validity, payment…)", "الشروط (الصلاحية، الدفع…)"), tr("Valid for 7 days. Subject to availability.", "صالح لمدة 7 أيام. حسب التوفر.")),
        ),
        el("div", {},
          paper,
          el("div", { class: "gm-actions dl-noprint" },
            el("button", { class: "gs-btn", type: "button", text: tr("Print or save as PDF", "اطبع أو احفظ PDF"), onclick: () => window.print() }),
          ),
        ),
      ),
    );
    vat.addEventListener("input", draw);
    cur.addEventListener("input", draw);
    draw();
  },

  // ---------- Converter ----------
  convert() {
    const p = panes.convert;
    const rows = [
      ["ct", tr("Carats", "قيراط"), 1],
      ["g", tr("Grams", "غرام"), C.CT_GRAMS],
      ["pt", tr("Points", "نقطة"), C.CT_POINTS],
      ["gr", tr("Grains", "حبة (grain)"), C.CT_GRAINS],
    ];
    const ins = {};
    const box = el("div", { class: "gs-card gs-pad dl-form" });
    for (const [k, label, per] of rows) {
      const [w, i] = field(label, { value: fmt(per, k === "ct" ? 2 : 2).replace(/,/g, "") });
      ins[k] = [i, per];
      i.addEventListener("input", () => {
        const ct = num(i.value) / per;
        for (const [k2, [i2, per2]] of Object.entries(ins)) if (k2 !== k) i2.value = Number.isFinite(ct) ? +(ct * per2).toFixed(4) : "";
      });
      box.append(w);
    }
    const [fU, usd] = field("USD $", { value: "1000" });
    const [fA, aed] = field("AED", { value: String(C.toAED(1000)) });
    usd.addEventListener("input", () => (aed.value = +C.toAED(num(usd.value)).toFixed(2)));
    aed.addEventListener("input", () => (usd.value = +C.toUSD(num(aed.value)).toFixed(2)));
    const [fMm, mm] = field(tr("Millimetres", "ملليمتر"), { value: "6.5" });
    const [fIn, inch] = field(tr("Inches", "إنش"), { value: String(+(6.5 / 25.4).toFixed(4)) });
    mm.addEventListener("input", () => (inch.value = +(num(mm.value) / 25.4).toFixed(4)));
    inch.addEventListener("input", () => (mm.value = +(num(inch.value) * 25.4).toFixed(2)));
    p.append(
      el("div", { class: "dl-grid dl-grid-3" },
        el("div", {}, el("h3", { class: "dl-h3", text: tr("Weight", "الوزن") }), box),
        el("div", {}, el("h3", { class: "dl-h3", text: tr("Money (UAE peg)", "العملة (سعر الربط)") }), el("div", { class: "gs-card gs-pad dl-form" }, fU, fA)),
        el("div", {}, el("h3", { class: "dl-h3", text: tr("Length", "الطول") }), el("div", { class: "gs-card gs-pad dl-form" }, fMm, fIn)),
      ),
      el("p", { class: "gs-small gs-muted dl-note", text: tr("1 carat = 0.2 g = 100 points = 4 grains. 1 USD = 3.6725 AED.", "1 قيراط = 0.2 غرام = 100 نقطة = 4 حبات. 1 دولار = 3.6725 درهم.") }),
    );
  },
};

const start = location.hash.slice(1);
show(panes[start] ? start : "price");
