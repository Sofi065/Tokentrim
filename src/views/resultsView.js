// VIEW: renders a finished report object. Receives data, returns/updates DOM only.
import { TASKS, QUALITY } from "../models/pricing.js";
import { SMALL_MODEL } from "../models/costEngine.js";
import { leverChart } from "./chartView.js";
import { usd } from "./format.js";

const VERDICTS = {
  empty: () => `<p>Enter some volume to see results.</p>`,
  high: r => `<div class="card cta"><h3>You could keep about ${usd(r.annualSavings)} a year.</h3>
    <p>Meterline's committed capacity and routing gateway can capture more of this. (Demo: no booking backend yet.)</p></div>`,
  efficient: () => `<div class="card"><h3>Your setup already looks efficient.</h3>
    <p>Under $50/month (or under 5%) of real savings, and we won't invent any. Get a "tell me when prices drop" alert. (Demo: nothing is stored.)</p></div>`,
  moderate: () => `<div class="card"><p>Moderate savings. Apply the free levers first, then consider committed capacity.</p></div>`,
};

export class ResultsView {
  constructor(root) { this.root = root; }

  #lineCard(a, i) {
    const changed = a.target !== a.current;
    const headline = changed ? `${a.current.name} → <b>${a.target.name}</b>` : `Stay on <b>${a.current.name}</b>`;
    const reason = changed
      ? `Tier ${a.tier} quality is enough for ${TASKS[a.line.task].label.toLowerCase()} at "${QUALITY[a.line.q].label.toLowerCase()}".`
      : `No cheaper model meets the tier ${a.tier} requirement.`;
    const routing = a.routeShare ? ` Routing assumes ${Math.round(a.routeShare * 100)}% of requests are easy enough for ${SMALL_MODEL.name}.` : "";
    const rows = a.topOptions.map(t => `<tr><td>${t.model.name}</td><td>${t.model.provider}</td>
      <td>Tier ${t.model.tier}</td><td>${usd(t.monthly)}/mo</td><td>$${t.model.inPrice} in / $${t.model.outPrice} out</td></tr>`).join("")
      || `<tr><td colspan="5">No models meet this tier.</td></tr>`;
    return `<div class="card"><b>Line ${i + 1}:</b> ${headline}
      <span class="tag">${usd(a.startCost)} → ${usd(a.finalCost)}/mo</span>
      <span class="ok"><b>saves ${usd(a.startCost - a.finalCost)}</b></span>
      <p class="note">${reason}${routing}</p>
      <div class="scroll"><table><caption class="note">Top 3 cheapest options meeting your tier (list price, before levers)</caption>
      <thead><tr><th>Model</th><th>Provider</th><th>Tier</th><th>Base cost</th><th>$ / 1M tokens</th></tr></thead>
      <tbody>${rows}</tbody></table></div></div>`;
  }

  render(r) {
    this.root.innerHTML = `<h2>Your report</h2>
      <div class="hero">
        <div class="card"><div class="k">Current monthly</div><div class="big">${usd(r.current)}</div></div>
        <div class="card"><div class="k">Optimised monthly</div><div class="big">${usd(r.optimised)}</div></div>
        <div class="card"><div class="k">Annual savings</div><div class="big ok">${usd(r.annualSavings)}</div></div>
      </div>
      ${VERDICTS[r.verdict](r)}
      <div class="card"><h3>Where savings come from</h3>${leverChart(r.levers)}
        <p class="note">Levers apply in sequence, so they sum exactly to ${usd(r.monthlySavings)}/month.</p></div>
      <h3>Per-line breakdown</h3>${r.analyses.map((a, i) => this.#lineCard(a, i)).join("")}
      <div class="card"><button class="p" id="copy">Copy shareable summary</button> <span class="note" id="copy-msg"></span></div>`;
  }

  onCopy(handler) {
    this.root.addEventListener("click", e => { if (e.target.id === "copy") handler(); });
  }
  showCopyMessage(text) {
    const el = this.root.querySelector("#copy-msg");
    if (el) el.textContent = text;
  }
}
