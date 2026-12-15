// VIEW: pure function producing an accessible inline-SVG bar chart.
import { usd } from "./format.js";

const COLORS = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)", "var(--c5)"];

export function leverChart(levers) {
  const items = Object.entries(levers);
  const max = Math.max(1, ...items.map(([, v]) => v));
  const rows = items.map(([name, v], k) => {
    const w = Math.round((v / max) * 300), y = k * 34;
    return `<text x="0" y="${y + 18}" fill="currentColor" font-size="13">${name}</text>
      <rect x="130" y="${y + 4}" width="${Math.max(2, w)}" height="20" rx="4" fill="${COLORS[k % 5]}"/>
      <text x="${136 + w}" y="${y + 19}" fill="currentColor" font-size="13">${usd(v)}/mo</text>`;
  }).join("");
  return `<svg role="img" aria-label="Savings by lever" viewBox="0 0 560 ${items.length * 34}" width="100%" style="max-width:560px">${rows}</svg>`;
}
