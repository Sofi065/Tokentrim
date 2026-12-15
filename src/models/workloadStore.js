// MODEL: application state + persistence + validation. Notifies subscribers on change.
const KEY = "tokentrim.v1";
const NUMERIC = ["req", "inT", "outT", "cache", "batch"];

export const blankLine = () =>
  ({ model: "gpt5", req: 40000, inT: 3000, outT: 400, task: "chat", q: "good", cache: 60, batch: 0 });

const DEFAULTS = () => [
  blankLine(),
  { model: "gpt5", req: 200000, inT: 600, outT: 30, task: "cls", q: "cheap", cache: 40, batch: 100 },
];

export class WorkloadStore {
  constructor() {
    this.listeners = [];
    this.lines = this.#load();
  }
  subscribe(fn) { this.listeners.push(fn); }
  #emit() { this.#save(); this.listeners.forEach(fn => fn(this.lines)); }

  #load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(data) && data.length) return data;
    } catch { /* storage unavailable or corrupt: use defaults */ }
    return DEFAULTS();
  }
  #save() { try { localStorage.setItem(KEY, JSON.stringify(this.lines)); } catch { /* ignore */ } }

  update(i, field, raw) {
    if (!this.lines[i]) return;
    if (NUMERIC.includes(field)) {
      const max = field === "cache" || field === "batch" ? 100 : 1e12;
      this.lines[i][field] = Math.min(max, Math.max(0, Number(raw) || 0));
    } else {
      this.lines[i][field] = raw;
    }
    this.#emit();
  }
  add() { this.lines.push(blankLine()); this.#emit(); }
  remove(i) { if (this.lines.length > 1) { this.lines.splice(i, 1); this.#emit(); } }
  reset() { this.lines = [blankLine()]; this.#emit(); }
}
