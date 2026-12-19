import { el, BASE, tr } from "./shell.js";
import photos from "../data/gem-photos.json";

// Real photos from Wikimedia Commons, each with its own credit and licence.
export const hasPhoto = (g) => Boolean(photos[g.id]);

export function gemThumb(g, cls = "gm-thumb") {
  const p = photos[g.id];
  if (!p) return el("span", { class: cls + " gm-thumb-none" }, el("span", { class: "gs-gem", style: `--stone:${g.color}` }));
  const img = el("img", {
    src: `${BASE}gems/${g.id}-480.webp`, alt: "", width: 480, height: 480, loading: "lazy", decoding: "async",
  });
  if (p.pos) img.style.objectPosition = p.pos;
  return el("span", { class: cls }, img);
}

export function gemHero(g) {
  const p = photos[g.id];
  if (!p) return null;
  return el(
    "figure",
    { class: "gm-hero" },
    el("img", {
      src: `${BASE}gems/${g.id}-1200.webp`, alt: p.alt || g.name, width: p.w, height: p.h, decoding: "async",
    }),
    el(
      "figcaption",
      {},
      tr("Photo: ", "الصورة: "),
      el("bdi", { dir: "ltr", text: p.author }),
      " · ",
      el("a", { href: p.licenseUrl, target: "_blank", rel: "noopener", text: p.license }),
      " · ",
      el("a", { href: p.source, target: "_blank", rel: "noopener", text: "Wikimedia Commons" }),
    ),
  );
}
