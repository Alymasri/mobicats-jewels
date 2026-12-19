// Shared top bar, bottom navigation, helpers and detail sheet for Gem Studio pages.
import "./shell.css";
import { t, tr, lang, setLang } from "./i18n.js";
export { t, tr, lang };

export const BASE = import.meta.env.BASE_URL;

const icons = {
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  ring: '<circle cx="12" cy="15" r="6"/><path d="M9 6l3-3 3 3-3 3z"/>',
  gems: '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16 3-16"/>',
  diamond: '<path d="M12 3l8 6-8 12-8-12z"/><path d="M4 9h16"/>',
  book: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h11"/>',
  learn: '<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11.5V16c3 2 7 2 10 0v-4.5"/>',
  dealer: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h4v-3"/>',
};
export const navItems = [
  ["home", "home", ""],
  ["ring", "ring", "ring.html"],
  ["gems", "gems", "gems.html"],
  ["diamond", "diamonds", "diamonds.html"],
  ["learn", "learn", "learn.html"],
  ["dealer", "dealer", "dealer.html"],
];

export function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (k === "html") n.innerHTML = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? "" : v);
  }
  n.append(...kids.flat().filter((k) => k != null && k !== false));
  return n;
}

export function shell(current) {
  const top = el(
    "header",
    { class: "gs-top" },
    el("a", { href: BASE, "aria-label": t("appName") }, el("span", { class: "gs-mark" }), el("h1", { text: t("appName") })),
    el("button", { class: "gs-lang", type: "button", lang: lang === "ar" ? "en" : "ar", text: t("langBtn"), onclick: () => setLang(lang === "ar" ? "en" : "ar") }),
  );
  const nav = el("nav", { class: "gs-nav", "aria-label": "Sections" });
  for (const [icon, label, href] of navItems) {
    nav.append(
      el(
        "a",
        { href: BASE + href, "aria-current": icon === current ? "page" : null },
        el("span", { html: `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[icon]}</svg>` }),
        t(label),
      ),
    );
  }
  document.body.prepend(top);
  document.body.append(nav);
}

// A bottom sheet (phones) / centred dialog (desktop) for details.
export function sheet(title, ...content) {
  const close = () => {
    wrap.remove();
    document.removeEventListener("keydown", onKey);
    last?.focus?.();
  };
  const onKey = (e) => e.key === "Escape" && close();
  const last = document.activeElement;
  const closeBtn = el("button", { class: "gs-close", "aria-label": t("close"), text: "×", onclick: close });
  const wrap = el(
    "div",
    { class: "gs-sheet", role: "dialog", "aria-modal": "true", "aria-label": title, onclick: (e) => e.target === wrap && close() },
    el("div", { class: "gs-sheet-body" }, el("div", { class: "gs-sheet-head" }, el("h2", { text: title }), closeBtn), ...content),
  );
  document.body.append(wrap);
  document.addEventListener("keydown", onKey);
  closeBtn.focus();
  return close;
}

export function facts(rows) {
  return el(
    "dl",
    { class: "gs-facts" },
    rows.filter(([, v]) => v != null && v !== "" && !(Array.isArray(v) && !v.length)).flatMap(([k, v]) => [
      el("dt", { text: k }),
      el("dd", { text: Array.isArray(v) ? v.join(", ") : String(v) }),
    ]),
  );
}

export function paragraphs(text) {
  return el("div", { class: "gs-body" }, ...String(text || "").split(/\n\s*\n/).map((p) => el("p", { text: p.trim() })));
}

export function chips(options, onChange, start = options[0][0]) {
  let value = start;
  const box = el("div", { class: "gs-chips", role: "group" });
  for (const [id, label] of options) {
    box.append(
      el("button", {
        type: "button",
        "aria-pressed": String(id === value),
        text: label,
        onclick: () => {
          value = id;
          for (const b of box.children) b.setAttribute("aria-pressed", String(b.textContent === label));
          onChange(id);
        },
      }),
    );
  }
  return box;
}

export function footer(...lines) {
  return el("footer", { class: "gs-foot" }, ...lines.map((l) => el("p", { html: l })));
}

export const credits = () => lang === "ar"
  ? 'مبني على مشاريع مفتوحة المصدر (MIT): <a href="https://github.com/shaarmander/mobicats-jewels">Mobicat’s Jewels</a> و<a href="https://github.com/cang-ge/gematlas">GemAtlas</a> و<a href="https://github.com/JacobiusMakes/diamond-mcp">diamond-mcp</a> و<a href="https://github.com/Gradient-Flow-Lab/jewelry-hallmark-reference">Jewelry Hallmark Reference</a> و<a href="https://github.com/ehsanwwe/diamond-shader-lab">Diamond Shader Lab</a>. للتثقيف العام فقط وليس تقييماً. افحص أي حجر حقيقي دائماً في مختبر أحجار.'
  : 'Built on open-source (MIT) projects: <a href="https://github.com/shaarmander/mobicats-jewels">Mobicat’s Jewels</a>, <a href="https://github.com/cang-ge/gematlas">GemAtlas</a>, <a href="https://github.com/JacobiusMakes/diamond-mcp">diamond-mcp</a>, <a href="https://github.com/Gradient-Flow-Lab/jewelry-hallmark-reference">Jewelry Hallmark Reference</a> and <a href="https://github.com/ehsanwwe/diamond-shader-lab">Diamond Shader Lab</a>. General education only, not an appraisal. Always check a real stone with a gem lab.';

// Section photos (Higgsfield, illustrative). sizes: how wide the picture shows.
export function photo(name, alt = "", cls = "", sizes = "(max-width: 700px) 100vw, 720px", eager = false) {
  const u = (w) => `${BASE}ui/${name}-${w}.webp`;
  return el("img", {
    class: cls, src: u(720), srcset: `${u(720)} 720w, ${u(1400)} 1400w`, sizes,
    alt, width: 1400, height: 1050, loading: eager ? "eager" : "lazy", decoding: "async",
  });
}
export function pageBanner(name, alt = "", pos = "50% 50%") {
  const img = photo(name, alt, "", "(max-width: 960px) 100vw, 960px", true);
  img.style.objectPosition = pos;
  return el("div", { class: "gs-banner" }, img);
}
