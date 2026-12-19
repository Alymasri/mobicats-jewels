// Trade formulas for the dealer tools. Pure functions, unit-tested in tools/test-dealer.mjs.
// Weight factors: standard trade estimation formulas (Esslinger gemstone weight estimation chart; Omni Calculator).
export const AED_PER_USD = 3.6725; // Central Bank of the UAE peg
export const CT_GRAMS = 0.2;
export const CT_POINTS = 100;
export const CT_GRAINS = 4;

const interp = (table, x) => {
  // table: [[ratio, factor], ...] sorted; clamp at the ends, linear between points
  if (x <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    if (x <= table[i][0]) {
      const [x0, y0] = table[i - 1], [x1, y1] = table[i];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return table[table.length - 1][1];
};

export const shapes = {
  round: { en: "Round", ar: "مستدير", inputs: "dia" },
  oval: { en: "Oval", ar: "بيضاوي", inputs: "lw" },
  pear: { en: "Pear", ar: "كمثري", inputs: "lw" },
  marquise: { en: "Marquise", ar: "ماركيز", inputs: "lw" },
  emerald: { en: "Emerald / radiant", ar: "زمرد / راديانت", inputs: "lw" },
  princess: { en: "Princess / square", ar: "برنسس / مربع", inputs: "lw" },
  cushion: { en: "Cushion", ar: "وسادي", inputs: "lw" },
  asscher: { en: "Asscher", ar: "آشر", inputs: "lw" },
  heart: { en: "Heart", ar: "قلب", inputs: "lw" },
  triangle: { en: "Triangle / trillion", ar: "مثلث", inputs: "lw" },
  baguette: { en: "Baguette", ar: "باغيت", inputs: "lw" },
};

const pearAF = [[1.25, 0.00615], [1.5, 0.006], [1.66, 0.0059], [2.0, 0.00575]];
const marqAF = [[1.5, 0.00565], [2.0, 0.0058], [2.5, 0.00585], [3.0, 0.00595]];
const emerAF = [[1.0, 0.008], [1.5, 0.0092], [2.0, 0.01], [2.5, 0.0106]];

// Estimated diamond weight in carats from millimetre measurements.
// For round: L and W are the min and max diameter.
export function diamondWeight(shape, L, W, D) {
  if (!(L > 0 && W > 0 && D > 0)) return NaN;
  const avg = (L + W) / 2;
  const ratio = Math.max(L, W) / Math.min(L, W);
  switch (shape) {
    case "round": return avg * avg * D * 0.0061;
    case "oval": return avg * avg * D * 0.0062;
    case "pear": return L * W * D * interp(pearAF, ratio);
    case "marquise": return L * W * D * interp(marqAF, ratio);
    case "emerald": return L * W * D * interp(emerAF, ratio);
    case "princess": return L * W * D * 0.0083;
    case "cushion": return L * W * D * 0.00815;
    case "asscher": return L * W * D * 0.008;
    case "heart": return L * W * D * 0.0059;
    case "triangle": return L * W * D * 0.0057;
    case "baguette": return L * W * D * 0.00915;
    default: return NaN;
  }
}

// Coloured stones: the trade formula uses the gem's specific gravity (SG).
export function colouredWeight(shape, L, W, D, sg) {
  if (!(L > 0 && W > 0 && D > 0 && sg > 0)) return NaN;
  const avg = (L + W) / 2;
  if (shape === "round") return avg * avg * D * sg * 0.0018;
  if (shape === "oval") return avg * avg * D * sg * 0.002;
  return L * W * D * sg * 0.0018; // pear formula, used as an approximation for other fancy shapes
}

// Round melee: weight of one stone from its diameter, assuming a typical 61% total depth.
export const meleeCt = (d) => (d > 0 ? 0.0061 * d * d * (0.61 * d) : NaN);
// Inverse: diameter for a given weight per stone
export const meleeDia = (ct) => (ct > 0 ? Math.cbrt(ct / (0.0061 * 0.61)) : NaN);

// Prices. listPerCt and discountPct are optional ("back" from a list price, e.g. -30%).
export function price({ carat, perCt, listPerCt, discountPct, markupPct = 0, vatPct = 0 }) {
  const net = listPerCt > 0 ? listPerCt * (1 + (discountPct || 0) / 100) : perCt;
  const cost = carat * net;
  const sell = cost * (1 + markupPct / 100);
  const vat = sell * (vatPct / 100);
  return { netPerCt: net, cost, sell, sellPerCt: carat > 0 ? sell / carat : NaN, vat, total: sell + vat, profit: sell - cost };
}

export const toAED = (usd) => usd * AED_PER_USD;
export const toUSD = (aed) => aed / AED_PER_USD;
