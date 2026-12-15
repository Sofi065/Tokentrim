// MODEL: pure, deterministic cost logic. No DOM, no LLM. Easy to unit test.
// Lever order (each measured on what the previous leaves, so nothing double-counts):
//   1 downgrade -> 2 routing -> 3 caching -> 4 batch -> 5 Meterline discount
import { MODELS, MODEL_BY_ID, TASKS, QUALITY, METERLINE_DISCOUNT, BATCH_DISCOUNT } from "./pricing.js";

/** Cost of `req` requests on model `m`. c = cached share of input, b = batch share of traffic. */
export function cost(m, { req, inT, outT }, c = 0, b = 0) {
  const perReq = (inT * (1 - c) * m.inPrice + inT * c * m.cacheRead + outT * m.outPrice) / 1e6;
  return req * perReq * ((1 - b) + b * (1 - BATCH_DISCOUNT));
}

const UNIT = { req: 1, inT: 1, outT: 1 };
export const SMALL_MODEL = MODELS.filter(m => m.tier === 3)
  .sort((a, b) => cost(a, UNIT) - cost(b, UNIT))[0];

export function neededTier(line) {
  const t = QUALITY[line.q].baseTier + TASKS[line.task].tierShift;
  return Math.min(3, Math.max(1, t));
}

export function analyzeLine(line) {
  const load = { req: line.req, inT: line.inT, outT: line.outT };
  const current = MODEL_BY_ID[line.model];
  const c = line.cache / 100, b = line.batch / 100;
  const tier = neededTier(line);

  const eligible = MODELS.filter(m => m.tier <= tier)
    .sort((a, z) => cost(a, load) - cost(z, load));
  const currentCost = cost(current, load);
  const target = eligible[0] && cost(eligible[0], load) < currentCost ? eligible[0] : current;

  const routable = !["agent", "code"].includes(line.task)
    && target.tier !== 3 && target.id !== SMALL_MODEL.id;
  const routeShare = routable ? QUALITY[line.q].routeShare : 0;

  // total(useTarget, route, cache, batch) -> monthly cost for that lever combination
  const total = (useTarget, route, cache, batch) => {
    const model = useTarget ? target : current;
    const r = route ? routeShare : 0;
    const cc = cache ? c : 0, bb = batch ? b : 0;
    return (1 - r) * cost(model, load, cc, bb) + r * cost(SMALL_MODEL, load, 0, bb);
  };
  const s0 = total(0, 0, 0, 0), s1 = total(1, 0, 0, 0), s2 = total(1, 1, 0, 0),
        s3 = total(1, 1, 1, 0), s4 = total(1, 1, 1, 1), s5 = s4 * (1 - METERLINE_DISCOUNT);

  return {
    line, current, target, tier, routeShare,
    startCost: s0, finalCost: s5,
    levers: { Downgrade: s0 - s1, Routing: s1 - s2, Caching: s2 - s3, Batch: s3 - s4, "Meterline 20%": s4 - s5 },
    topOptions: eligible.slice(0, 3).map(m => ({ model: m, monthly: cost(m, load) })),
  };
}

export function buildReport(lines) {
  const analyses = lines.map(analyzeLine);
  const current = analyses.reduce((s, a) => s + a.startCost, 0);
  const optimised = analyses.reduce((s, a) => s + a.finalCost, 0);
  const levers = {};
  analyses.forEach(a => Object.entries(a.levers).forEach(([k, v]) => { levers[k] = (levers[k] || 0) + v; }));
  const monthlySavings = current - optimised;
  let verdict = "moderate";
  if (current <= 0) verdict = "empty";
  else if (monthlySavings > 1000) verdict = "high";
  else if (monthlySavings < 50 || monthlySavings / current < 0.05) verdict = "efficient";
  return { analyses, current, optimised, monthlySavings, annualSavings: monthlySavings * 12, levers, verdict };
}
