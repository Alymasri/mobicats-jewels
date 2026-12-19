// A short quiz built from the app's own data, so every answer is checkable in the app.
import { el, tr, BASE } from "./shell.js";
import { gemName, month } from "./i18n.js";
import gems from "../data/gems.json";
import hallmarks from "../data/hallmarks.json";
import { cuts, styles } from "./content/cuts.js";

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const num = (h) => (typeof h === "number" ? h : parseFloat(String(h)));

function harder() {
  const pool = gems.filter((g) => g.hardness != null);
  let a, b;
  do {
    a = pick(pool);
    b = pick(pool);
  } while (a === b || Math.abs(num(a.hardness) - num(b.hardness)) < 1.5);
  const right = num(a.hardness) > num(b.hardness) ? a : b;
  return {
    q: tr(`Which is better for a ring worn every day?`, `أيهما أنسب لخاتم يُلبس كل يوم؟`),
    options: shuffle([a, b]).map((g) => ({ label: gemName(g), ok: g === right })),
    why: tr(`${right.name} is harder (${right.hardness} vs ${(right === a ? b : a).hardness} out of 10), so it resists scratches better.`, `${gemName(right)} أصلب (${right.hardness} مقابل ${(right === a ? b : a).hardness} من 10)، فيقاوم الخدوش أكثر.`),
  };
}
function birthstone() {
  const pool = gems.filter((g) => g.birthMonths.length);
  const right = pick(pool);
  const m = right.birthMonths[0];
  const wrong = shuffle(pool.filter((g) => !g.birthMonths.includes(m))).slice(0, 2);
  return {
    q: tr(`Which is a birthstone for ${month(m - 1)}?`, `أي حجر من أحجار ميلاد شهر ${month(m - 1)}؟`),
    options: shuffle([right, ...wrong]).map((g) => ({ label: gemName(g), ok: g === right })),
    why: tr(`${right.name} is a modern birthstone for ${month(m - 1)}.`, `${gemName(right)} من أحجار الميلاد الحديثة لشهر ${month(m - 1)}.`),
  };
}
function stamp() {
  const pool = hallmarks.filter((h) => h.purity != null && h.metal && /^\d{3}$/.test(h.stamp));
  const right = pick(pool);
  const pct = (p) => Math.round(p * 1000) / 10 + "%";
  const opts = new Set([right.purity]);
  for (const h of shuffle(pool)) if (opts.size < 3 && Math.abs(h.purity - right.purity) > 0.05) opts.add(h.purity);
  return {
    q: tr(`A ring is stamped “${right.stamp}”. What does it mean?`, `خاتم مدموغ بالرقم «${right.stamp}». ماذا يعني؟`),
    options: shuffle([...opts]).map((p) => ({ label: tr(`${pct(p)} pure ${right.metal}`, `${right.metal === "gold" ? "ذهب" : right.metal === "silver" ? "فضة" : right.metal} بنقاء ${pct(p)}`), ok: p === right.purity })),
    why: tr(`${right.stamp} means ${right.stamp / 10}% pure ${right.metal}: ${right.stamp} parts per 1,000.`, `${right.stamp} تعني ${right.stamp / 10}% نقاء، أي ${right.stamp} جزءاً من كل 1000.`),
  };
}
function cutStyle() {
  const step = cuts.filter((c) => c.style === "step");
  const other = cuts.filter((c) => c.style === "brilliant");
  const right = pick(step);
  const wrong = shuffle(other).slice(0, 2);
  return {
    q: tr("Which of these is a step cut, with long parallel facets?", "أيّ من هذه قَطع مدرَّج بأوجه طويلة متوازية؟"),
    options: shuffle([right, ...wrong]).map((c) => ({ label: tr(c), ok: c === right })),
    why: tr(`${right.en} is a step cut. Step cuts show clarity, so choose a cleaner stone.`, `${right.ar} قَطع مدرَّج. القَطعات المدرّجة تُظهر النقاء، فاختر حجراً أنقى.`),
  };
}
function treated() {
  const pool = gems.filter((g) => g.treatments.length);
  const right = pick(pool);
  return {
    q: tr(`Is ${right.name} often treated?`, `هل يُعالج ${gemName(right)} غالباً؟`),
    options: [
      { label: tr("Yes, treatments are common", "نعم، المعالجات شائعة"), ok: true },
      { label: tr("No, it is never treated", "لا، لا يُعالج أبداً"), ok: false },
    ],
    why: tr(`Common treatments include ${right.treatments.join(", ").replace(/-/g, " ")}.`, `من المعالجات الشائعة: ${right.treatments.join("، ").replace(/-/g, " ")}.`),
  };
}

const makers = [harder, birthstone, stamp, cutStyle, treated, harder, birthstone];

export function makeQuiz(root) {
  let score = 0, n = 0;
  const total = 8;
  const box = el("div", { class: "gs-card gs-pad qz" });
  const next = () => {
    if (n === total) {
      box.replaceChildren(
        el("h3", { class: "qz-score", text: tr(`You scored ${score} out of ${total}`, `نتيجتك ${score} من ${total}`) }),
        el("p", { class: "gs-muted", text: score >= 6 ? tr("Great gem knowledge!", "معرفة رائعة بالأحجار!") : tr("Explore Gems and Learn, then try again.", "تصفّح الأحجار وقسم تعلّم ثم حاول مجدداً.") }),
        el("button", { class: "gs-btn", type: "button", text: tr("Play again", "العب مجدداً"), onclick: () => { score = 0; n = 0; next(); } }),
      );
      return;
    }
    const q = makers[Math.floor(Math.random() * makers.length)]();
    n++;
    const why = el("p", { class: "qz-why", hidden: true });
    const go = el("button", { class: "gs-btn", type: "button", hidden: true, text: n === total ? tr("See score", "النتيجة") : tr("Next question", "السؤال التالي"), onclick: next });
    const opts = el("div", { class: "qz-opts" });
    for (const o of q.options)
      opts.append(
        el("button", {
          type: "button",
          class: "qz-opt",
          text: o.label,
          onclick: (e) => {
            if (!why.hidden) return;
            if (o.ok) score++;
            for (const b of opts.children) b.disabled = true;
            e.currentTarget.classList.add(o.ok ? "ok" : "no");
            [...opts.children][q.options.findIndex((x) => x.ok)].classList.add("ok");
            why.textContent = (o.ok ? tr("Correct. ", "صحيح. ") : tr("Not quite. ", "ليس تماماً. ")) + q.why;
            why.hidden = false;
            go.hidden = false;
            go.focus();
          },
        }),
      );
    box.replaceChildren(el("p", { class: "qz-count", text: tr(`Question ${n} of ${total}`, `السؤال ${n} من ${total}`) }), el("h3", { class: "qz-q", text: q.q }), opts, why, go);
  };
  root.append(el("p", { class: "gs-lead", text: tr("Eight quick questions, built from the facts in this app. New questions every time.", "ثمانية أسئلة سريعة من معلومات هذا التطبيق. أسئلة جديدة في كل مرة.") }), box);
  next();
}
