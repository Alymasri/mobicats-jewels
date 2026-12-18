import { shell, el, BASE, footer, credits } from "./shell.js";
import "./home.css";

shell("home");
const app = document.getElementById("app");

const canvas = el("canvas", { class: "home-canvas", "aria-label": "A sparkling diamond ring. Drag to turn it." });
const hero = el(
  "section",
  { class: "home-hero gs-card" },
  canvas,
  el(
    "div",
    { class: "home-hero-text" },
    el("h2", { class: "gs-title", text: "Everything gems, in one place" }),
    el("p", { class: "gs-lead", text: "Design a ring in 3D, explore 60 gemstones, learn how diamonds are graded and look up gold marks." }),
    el("a", { class: "gs-btn", href: BASE + "ring.html", text: "Design a ring" }),
  ),
);

const tiles = [
  ["ring.html", "Design a ring", "Pick a style, stone, shape and metal in four easy steps, then try it on.", "#273e32"],
  ["gems.html", "Gemstones", "60 stones: colours, how tough they are, treatments and where they come from.", "#8e1b25"],
  ["diamonds.html", "Diamond guide", "Size by carat, check a grading report, and 88 diamond terms explained.", "#3b6e8f"],
  ["reference.html", "Quick reference", "Gold karats, hallmarks like 750 or 925, birthstones and gem labs.", "#a8701f"],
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
      el("span", { class: "home-go", text: "Open →" }),
    ),
  );

app.append(hero, grid, footer(credits, 'Diamond ring render: Diamond Shader Lab (MIT).'));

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
