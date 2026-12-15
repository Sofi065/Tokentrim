// VIEW: renders the workload form and reports user intent via callbacks. No business logic.
import { MODELS, TASKS, QUALITY } from "../models/pricing.js";

const options = (items, selected, labelFn) =>
  items.map(([val, item]) => `<option value="${val}" ${val === selected ? "selected" : ""}>${labelFn(item)}</option>`).join("");

export class FormView {
  constructor(root) { this.root = root; }

  bind({ onField, onAdd, onRemove, onReset }) {
    this.root.addEventListener("input", e => {
      const { i, f } = e.target.dataset;
      if (f !== undefined) onField(Number(i), f, e.target.value);
    });
    this.root.addEventListener("click", e => {
      const t = e.target;
      if (t.dataset.rm !== undefined) onRemove(Number(t.dataset.rm));
      if (t.id === "add-line") onAdd();
      if (t.id === "reset") onReset();
    });
  }

  #num(l, i, f, label, max) {
    return `<div><label>${label}<input type="number" min="0" ${max ? `max="${max}"` : ""}
      data-i="${i}" data-f="${f}" value="${l[f]}" inputmode="numeric"></label></div>`;
  }

  #line(l, i, canRemove) {
    const models = options(MODELS.map(m => [m.id, m]), l.model, m => `${m.provider} · ${m.name}`);
    const tasks = options(Object.entries(TASKS), l.task, t => t.label);
    const quals = options(Object.entries(QUALITY), l.q, q => q.label);
    return `<fieldset class="card"><legend><b>Line ${i + 1}</b></legend><div class="grid">
      <div><label>Current model<select data-i="${i}" data-f="model">${models}</select></label></div>
      ${this.#num(l, i, "req", "Requests / month")}
      ${this.#num(l, i, "inT", "Avg input tokens")}
      ${this.#num(l, i, "outT", "Avg output tokens")}
      <div><label>Task<select data-i="${i}" data-f="task">${tasks}</select></label></div>
      <div><label>Quality need<select data-i="${i}" data-f="q">${quals}</select></label></div>
      ${this.#num(l, i, "cache", "Repeated prefix % of input", 100)}
      ${this.#num(l, i, "batch", "% that can wait 24h", 100)}
    </div>${canRemove ? `<p><button data-rm="${i}">Remove line</button></p>` : ""}</fieldset>`;
  }

  render(lines) {
    this.root.innerHTML = lines.map((l, i) => this.#line(l, i, lines.length > 1)).join("") +
      `<div class="row"><button id="add-line">+ Add workload line</button><button id="reset">Reset</button></div>`;
  }
}
