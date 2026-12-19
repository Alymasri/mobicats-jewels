// Drawn diagrams for inclusions where exact detail matters.
const wrap = (bg, inner) => `<svg viewBox="0 0 480 320" xmlns="http://www.w3.org/2000/svg" role="img">${`<rect width="480" height="320" fill="${bg}"/>`}${inner}</svg>`;
const label = (x, y, t, x2, y2) => `<line x1="${x}" y1="${y - 5}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-width="1.2" opacity=".85"/><text x="${x}" y="${y + 8}" fill="#fff" font-family="Inter,system-ui,sans-serif" font-size="14" text-anchor="middle">${t}</text>`;
export const SVG = {
  twophase: (L) => wrap("#5fa8b8", `<path d="M120 150 C150 95 250 85 330 110 C380 125 385 185 340 210 C270 245 160 235 125 200 Z" fill="#bfe6ee" stroke="#eafafd" stroke-width="3"/><circle cx="205" cy="160" r="34" fill="#f4fdff" stroke="#3d7f8f" stroke-width="3"/>${label(205, 290, L.gas, 205, 196)}${label(380, 60, L.liquid, 310, 135)}`),
  threephase: (L) => wrap("#1f8a55", `<path d="M95 140 L150 95 L215 110 L290 85 L370 120 L395 175 L340 225 L265 215 L200 240 L130 215 Z" fill="#a8e6c4" stroke="#e6fff2" stroke-width="3"/><circle cx="190" cy="160" r="30" fill="#f2fff8" stroke="#176b42" stroke-width="3"/><rect x="275" y="135" width="46" height="46" fill="#fff" stroke="#176b42" stroke-width="3" transform="rotate(8 298 158)"/>${label(190, 290, L.gas, 190, 192)}${label(310, 290, L.crystal, 300, 186)}${label(400, 55, L.liquid, 350, 130)}`),
  horsetail: (L) => {
    let f = "";
    for (let i = 0; i < 26; i++) {
      const a = -1.25 + (i / 25) * 2.5, len = 150 + (i % 5) * 22, bend = (i % 2 ? 1 : -1) * (20 + (i % 4) * 9);
      const x = 240 + Math.sin(a) * len, y = 235 - Math.cos(a) * len * 0.95;
      const cx = 240 + Math.sin(a) * len * 0.5 + bend, cy = 235 - Math.cos(a) * len * 0.5;
      f += `<path d="M240 235 Q${cx.toFixed(0)} ${cy.toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)}" fill="none" stroke="#f3ffd9" stroke-width="1.3" opacity=".9"/>`;
    }
    return wrap("#4f9a2b", `${f}<path d="M240 222 L253 235 L240 248 L227 235 Z" fill="#161616"/>${label(240, 295, L.chromite, 240, 252)}${label(395, 40, L.fibres, 340, 110)}`);
  },
  curved: (L) => {
    let c = "";
    for (let i = 0; i < 9; i++) c += `<path d="M-20 ${60 + i * 34} Q240 ${-10 + i * 34} 500 ${60 + i * 34}" fill="none" stroke="#ffd0dc" stroke-width="${i % 2 ? 2 : 5}" opacity=".55"/>`;
    return wrap("#c22a4c", `${c}<circle cx="170" cy="150" r="11" fill="none" stroke="#fff" stroke-width="2.5"/><circle cx="300" cy="205" r="7" fill="none" stroke="#fff" stroke-width="2.5"/><ellipse cx="335" cy="120" rx="6" ry="15" fill="none" stroke="#fff" stroke-width="2.5"/>${label(120, 295, L.bubbles, 165, 164)}${label(390, 295, L.lines, 400, 215)}`);
  },
};
