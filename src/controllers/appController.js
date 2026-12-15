// CONTROLLER: wires Model <-> Views. Translates user events into model calls, model changes into renders.
import { buildReport } from "../models/costEngine.js";
import { usd } from "../views/format.js";

export class AppController {
  constructor({ store, formView, resultsView }) {
    this.store = store;
    this.formView = formView;
    this.resultsView = resultsView;
    this.report = null;
  }

  start() {
    // Typing in a field updates results only (keeps input focus). Structural changes redraw the form too.
    this.formView.bind({
      onField: (i, f, v) => this.store.update(i, f, v),
      onAdd: () => { this.store.add(); this.#renderForm(); },
      onRemove: i => { this.store.remove(i); this.#renderForm(); },
      onReset: () => { this.store.reset(); this.#renderForm(); },
    });
    this.resultsView.onCopy(() => this.#copySummary());
    this.store.subscribe(() => this.#renderResults());
    this.#renderForm();
    this.#renderResults();
  }

  #renderForm() { this.formView.render(this.store.lines); }

  #renderResults() {
    this.report = buildReport(this.store.lines);
    this.resultsView.render(this.report);
  }

  async #copySummary() {
    const r = this.report;
    const text = `My LLM bill: ${usd(r.current)}/mo → ${usd(r.optimised)}/mo. Potential savings: ${usd(r.annualSavings)}/yr. Checked with TokenTrim.`;
    try { await navigator.clipboard.writeText(text); this.resultsView.showCopyMessage("Copied."); }
    catch { this.resultsView.showCopyMessage(text); }
  }
}
