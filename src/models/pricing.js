// MODEL: static reference data. Prices are USD per 1M tokens.
// WARNING: verify every price against the provider's official pricing page
// and record the URL + date in PRICING_SOURCES.md before submitting.
// tier: 1 = frontier, 2 = strong, 3 = light (judgment calls: see MODEL_TIERS.md)

export const METERLINE_DISCOUNT = 0.2; // flat 20% off list price (assumption)
export const BATCH_DISCOUNT = 0.5;     // 50% off batchable traffic (assumption)

const m = (id, provider, name, tier, inPrice, outPrice, cacheRead) =>
  ({ id, provider, name, tier, inPrice, outPrice, cacheRead });

export const MODELS = [
  m("gpt5",  "OpenAI",    "GPT-5",                 1, 1.25, 10,   0.125),
  m("gpt5m", "OpenAI",    "GPT-5 mini",            2, 0.25, 2,    0.025),
  m("gpt5n", "OpenAI",    "GPT-5 nano",            3, 0.05, 0.4,  0.005),
  m("opus",  "Anthropic", "Claude Opus 4.5",       1, 5,    25,   0.5),
  m("son",   "Anthropic", "Claude Sonnet 4.5",     1, 3,    15,   0.3),
  m("hai",   "Anthropic", "Claude Haiku 4.5",      3, 1,    5,    0.1),
  m("g25p",  "Google",    "Gemini 2.5 Pro",        1, 1.25, 10,   0.125),
  m("g25f",  "Google",    "Gemini 2.5 Flash",      2, 0.3,  2.5,  0.03),
  m("g25l",  "Google",    "Gemini 2.5 Flash-Lite", 3, 0.1,  0.4,  0.01),
  m("mlg",   "Mistral",   "Mistral Large",         2, 2,    6,    2),    // no cache discount
  m("mmd",   "Mistral",   "Mistral Medium 3",      2, 0.4,  2,    0.4),
  m("msm",   "Mistral",   "Mistral Small",         3, 0.1,  0.3,  0.1),
  m("dsk",   "DeepSeek",  "DeepSeek V3.2",         2, 0.28, 0.42, 0.028),
  m("l70",   "Groq (open weight)", "Llama 3.3 70B", 2, 0.59, 0.79, 0.59),
  m("l8",    "Groq (open weight)", "Llama 3.1 8B",  3, 0.05, 0.08, 0.05),
];

export const MODEL_BY_ID = Object.fromEntries(MODELS.map(x => [x.id, x]));

// tierShift: +1 loosens the needed tier (easier task), -1 tightens it.
export const TASKS = {
  chat:  { label: "Chat",                        tierShift: 0 },
  cls:   { label: "Classification / extraction", tierShift: 1 },
  sum:   { label: "Summarisation",               tierShift: 0 },
  code:  { label: "Code generation",             tierShift: -1 },
  rag:   { label: "RAG / Q&A",                   tierShift: 0 },
  agent: { label: "Agentic / multi-step",        tierShift: -1 },
};

// baseTier: worst acceptable tier; routeShare: assumed share of easy requests sent to a small model.
export const QUALITY = {
  front: { label: "Must stay frontier",  baseTier: 1, routeShare: 0 },
  good:  { label: "Good enough is fine", baseTier: 2, routeShare: 0.3 },
  cheap: { label: "Cheapest that works", baseTier: 3, routeShare: 0.4 },
};
