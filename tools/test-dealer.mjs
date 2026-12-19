// node tools/test-dealer.mjs — checks the dealer formulas against hand-worked examples
import assert from "node:assert/strict";
import * as c from "../src/app/dealer-calc.js";
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, want ${b}±${tol}`);
// Round 6.43–6.46 × 3.98 mm: 6.445² × 3.98 × 0.0061 = 1.0085 ct
near(c.diamondWeight("round", 6.43, 6.46, 3.98), 1.0085, 0.001, "round");
// Oval 8 × 5.5 × 3.4: avg 6.75² × 3.4 × 0.0062 = 0.9605
near(c.diamondWeight("oval", 8, 5.5, 3.4), 0.9605, 0.001, "oval");
// Pear ratio exactly 1.5: 9 × 6 × 3.6 × 0.006 = 1.1664
near(c.diamondWeight("pear", 9, 6, 3.6), 1.1664, 0.0005, "pear 1.5");
// Emerald ratio 1.5: 7.5 × 5 × 3.4 × 0.0092 = 1.173
near(c.diamondWeight("emerald", 7.5, 5, 3.4), 1.173, 0.0005, "emerald 1.5");
// Emerald ratio 1.25 → factor halfway 0.0086
near(c.diamondWeight("emerald", 6.25, 5, 3.5), 6.25 * 5 * 3.5 * 0.0086, 0.0005, "emerald interp");
// Princess 5.5 × 5.5 × 4: 5.5*5.5*4*0.0083 = 1.0043
near(c.diamondWeight("princess", 5.5, 5.5, 4), 1.0043, 0.0005, "princess");
// Coloured round ruby SG 4.0, 6.5 × 6.5 × 4: 6.5²×4×4.0×0.0018 = 1.2168
near(c.colouredWeight("round", 6.5, 6.5, 4, 4.0), 1.2168, 0.0005, "coloured round");
// Melee 2.0 mm ≈ 0.03 ct, 1.3 mm ≈ 0.008-0.01, 6.5 mm ≈ 1 ct
near(c.meleeCt(2.0), 0.0298, 0.001, "melee 2.0");
near(c.meleeCt(6.5), 1.02, 0.02, "melee 6.5");
near(c.meleeDia(c.meleeCt(3.1)), 3.1, 1e-9, "melee inverse");
// Price: 1.01 ct, list $10,000/ct, -30% → $7,000/ct net, cost $7,070; +20% → $8,484; VAT 5% → $424.20
const p = c.price({ carat: 1.01, listPerCt: 10000, discountPct: -30, markupPct: 20, vatPct: 5 });
near(p.netPerCt, 7000, 1e-9, "net/ct"); near(p.cost, 7070, 1e-9, "cost"); near(p.sell, 8484, 1e-9, "sell");
near(p.vat, 424.2, 1e-9, "vat"); near(p.total, 8908.2, 1e-9, "total"); near(p.profit, 1414, 1e-9, "profit");
near(c.toAED(1000), 3672.5, 1e-9, "aed");
console.log("dealer formulas OK");
